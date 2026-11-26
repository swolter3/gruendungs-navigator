/* Gründungs-Navigator – Rückfragen im Chat: feste Begriffserklärungen und getrennte RAG-Fragen.
   Unter jeder Interview-Frage steht eine Hilfezeile: „Was heißt „Begriff“?“ klappt eine fest hinterlegte
   Erklärung mit Quelle direkt an dieser Frage auf und wieder zu (Texte: begriffe.js); „Eigene Frage stellen“
   wechselt in den Fragemodus. Die Erklärung bleibt an ihrer Frage, auch wenn das Gespräch weitergeht.
   Offene Erklärungen, Rückfragen und Korrekturhinweise liegen in einem EIGENEN Speicher (sessionStorage
   "gn_qa") und werden nie in den Gesprächsstand (gn_stand, stand.nachrichten) geschrieben. Dieses Skript
   LIEST nur stand.nachrichten, stand.gefragtes_feld und stand.fertig; es schreibt nie in `stand` und baut
   keine Anfrage an /gn/interview. Anzeige nur über createElement/textContent, nie über innerHTML (ADR-006).
   Eingabemodus: zwei feste Tabs „Antworten“ / „Frage stellen“; jeder Modus hat seinen eigenen Entwurf.
   Aufruf aus app.js: GN_QA.nachRender(log, stand) nach jedem Rendern, GN_QA.frageSenden(text) im
   Fragemodus, GN_QA.korrekturMelden(text) nach einer Stift-Korrektur und GN_QA.zuruecksetzen() bei „Neu starten“.
   Die reine Abgleichsfunktion findeBegriffe() ist ohne DOM testbar (poc/tests/offline/begriffe_test.js). */
(function (root) {
  'use strict';

  // ---------- Reiner Abgleich (kein DOM) ----------

  const maskiere = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');

  /* Findet Begriffe in einem Text. Wortgrenzen (Buchstaben/Ziffern), Groß-/Kleinschreibung egal.
     Längere Wortformen gewinnen ("verkürzte Anwartschaftszeit" vor "Anwartschaftszeit"); Treffer überlappen nie.
     Je Begriff wird nur das ERSTE Vorkommen markiert (nicht jedes Wort unterstreichen).
     Ergebnis: [{ start, ende, schluessel, text }] in Textreihenfolge. */
  function findeBegriffe(text, begriffe) {
    const alle = [];
    for (const [schluessel, b] of Object.entries(begriffe)) {
      for (const form of b.anzeige) {
        const muster = form.trim().split(/\s+/).map(maskiere).join('\\s+');
        const re = new RegExp('(?<![\\p{L}\\p{N}])' + muster + '(?![\\p{L}\\p{N}])', 'giu');
        for (const m of text.matchAll(re)) alle.push({ start: m.index, ende: m.index + m[0].length, schluessel, text: m[0] });
      }
    }
    alle.sort((a, b) => a.start - b.start || (b.ende - b.start) - (a.ende - a.start));
    const ergebnis = [];
    const gesehen = new Set();
    let frei = 0;
    for (const t of alle) {
      if (t.start < frei || gesehen.has(t.schluessel)) continue;
      ergebnis.push(t);
      gesehen.add(t.schluessel);
      frei = t.ende;
    }
    return ergebnis;
  }

  const datum = (iso) => iso.split('-').reverse().join('.'); // 2026-11-15 -> 15.11.2026

  if (typeof module !== 'undefined' && module.exports) module.exports = { findeBegriffe, datum };
  if (typeof document === 'undefined') return;

  // ---------- Browser ----------

  const BEGRIFFE = root.GN_BEGRIFFE || {};
  const TEXTE = root.GN_QA_TEXTE || {};
  const SPEICHER = 'gn_qa';
  const MAX_FRAGEN = 3;
  let log = null;
  let stand = null;
  let frageModus = false;
  let anfrageLaeuft = false;
  const antwortEntwuerfe = new Map();
  let entwurfFeld = null;
  const entwuerfe = { antwort: '', frage: '' }; // getrennte Entwürfe je Modus (bleiben beim Wechseln erhalten)
  const MAX_HILFE = 3; // höchstens drei Begriffs-Buttons je Frage

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const kurz = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const laden = () => {
    try {
      const d = JSON.parse(sessionStorage.getItem(SPEICHER));
      if (d && Array.isArray(d.eintraege)) {
        d.seq = Number.isInteger(d.seq) ? d.seq : d.eintraege.length;
        if (!d.phase || typeof d.phase !== 'object') d.phase = { nach: 0, feld: '', anzahl: 0 };
        if (!Array.isArray(d.offen)) d.offen = [];
        return d;
      }
    } catch { /* leer */ }
    return { eintraege: [], seq: 0, phase: { nach: 0, feld: '', anzahl: 0 }, offen: [] };
  };
  const speichern = (d) => sessionStorage.setItem(SPEICHER, JSON.stringify(d));

  // Ansage für Screenreader (Region role="status"): erst leeren, damit gleiche Texte erneut vorgelesen werden
  function ansagen(text) {
    const region = document.getElementById('ansage');
    if (!region) return;
    region.textContent = '';
    setTimeout(() => { region.textContent = text; }, 60);
  }

  // Neue Nachrichten so scrollen, dass der Anfang der ersten neuen sichtbar bleibt; passt alles, ans Ende
  function scrolleNeu(logEl, erstes) {
    const oben = erstes.getBoundingClientRect().top - logEl.getBoundingClientRect().top + logEl.scrollTop;
    const max = logEl.scrollHeight - logEl.clientHeight;
    const ziel = logEl.scrollHeight - oben <= logEl.clientHeight ? max : Math.min(max, Math.max(0, oben - 8));
    logEl.scrollTo({ top: ziel, behavior: kurz() ? 'auto' : 'smooth' });
  }

  // Rückfragen: immer ganz nach unten. Erst scrollen, wenn die Höhe feststeht (Layout nach dem Einfügen, Eingabebereich),
  // ohne sanftes Scrollen, weil dessen Ziel sonst veraltet, wenn sich die Höhe noch ändert.
  function amEnde(logEl) {
    const ziel = () => logEl.scrollTo({ top: logEl.scrollHeight, behavior: 'auto' });
    ziel();
    requestAnimationFrame(() => { ziel(); requestAnimationFrame(ziel); });
    setTimeout(ziel, 250);
  }

  // Text einer Interview-Blase ohne Hinweis- und Quellenzeilen
  const blasenText = (li) => Array.from(li.querySelectorAll('.msg__bubble > p:not(.msg__note):not(.msg__quelle)')).map((p) => p.textContent).join('\n');
  const offenSchluessel = (idx, begriff) => idx + ':' + begriff;

  // Interview-Frage gliedern: Vorspann und eigentliche Frage als eigene Absätze, die Begriffe der Hilfezeile
  // farbig markiert. Nur DOM-Knoten über textContent, nie innerHTML mit Nachrichtentext (ADR-006).
  function frageGliedern(li) {
    if (li.dataset.gegliedert || li.classList.contains('msg--error')) return;
    li.dataset.gegliedert = '1';
    const p = li.querySelector(':scope > .msg__bubble > p:not(.msg__note):not(.msg__quelle)');
    if (!p) return;
    const text = p.textContent;
    const treffer = findeBegriffe(text, BEGRIFFE).slice(0, MAX_HILFE);
    const absatz = (cls, von, bis) => {
      const neu = el('p', cls);
      let pos = von;
      for (const t of treffer) {
        if (t.start < von || t.ende > bis) continue;
        if (t.start > pos) neu.append(document.createTextNode(text.slice(pos, t.start)));
        neu.append(el('span', 'begriff', text.slice(t.start, t.ende)));
        pos = t.ende;
      }
      if (bis > pos) neu.append(document.createTextNode(text.slice(pos, bis)));
      return neu;
    };
    p.replaceWith(absatz('', 0, text.length));
  }

  // Keep glossary buttons attached to the original interview message.
  function hilfeZeile(li, idx, aktuell, d) {
    let zeile = li.querySelector(':scope > .hilfe');
    if (!zeile) {
      const treffer = findeBegriffe(blasenText(li), BEGRIFFE).slice(0, MAX_HILFE);
      zeile = el('div', 'hilfe');
      for (const t of treffer) {
        const b = BEGRIFFE[t.schluessel];
        const knopf = el('button', 'erklaeren', 'Was heißt „' + b.titel + '“?');
        knopf.type = 'button';
        knopf.dataset.begriff = t.schluessel;
        knopf.setAttribute('aria-expanded', 'false');
        knopf.setAttribute('aria-controls', 'erkl-' + idx + '-' + t.schluessel);
        zeile.append(knopf);
      }
      li.querySelector(':scope > .msg__bubble').after(zeile);
    }
    li.dataset.idx = String(idx);
    zeile.hidden = !zeile.children.length;
    // gespeicherte offene Erklärungen wiederherstellen (ohne Scrollen)
    zeile.querySelectorAll('button.erklaeren').forEach((k) => {
      const soll = d.offen.includes(offenSchluessel(idx, k.dataset.begriff));
      if (soll !== (k.getAttribute('aria-expanded') === 'true')) erklaerungZeigen(li, k, soll, false);
    });
    frageWiederholen(li, aktuell);
  }

  function sichereUrl(wert) {
    try {
      const url = new URL(String(wert || ''), location.href);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }

  function quellenZeile(b) {
    const p = el('p', 'msg__quelle');
    p.append(b.quellen.length > 1 ? 'Quellen: ' : 'Quelle: ');
    b.quellen.forEach((q, i) => {
      const a = el('a', '', q.titel);
      a.href = sichereUrl(q.url); a.target = '_blank'; a.rel = 'noopener';
      if (i) p.append(', ');
      p.append(a);
    });
    p.append(' · Stand ' + datum(b.abruf) + (b.geprueft ? '' : ' · Entwurf, noch nicht geprüft'));
    return p;
  }

  function antwortQuellen(quellen) {
    const p = el('p', 'msg__quelle');
    p.append(quellen.length > 1 ? 'Quellen: ' : 'Quelle: ');
    quellen.forEach((q, i) => {
      if (i) p.append(', ');
      const a = el('a', '', q.titel || q.id);
      a.href = sichereUrl(q.url); a.target = '_blank'; a.rel = 'noopener';
      p.append(a, ' · Stand ' + datum(q.abruf) + (q.geprueft ? '' : ' · Entwurf, noch nicht geprüft'));
    });
    return p;
  }

  // Eine Q&A-Nachricht als Chat-Blase; Nutzerfragen stehen rechts, Antworten und Status links.
  function bauen(e) {
    const nutzer = e.typ === 'frage';
    const li = el('li', 'msg msg--' + (nutzer ? 'user' : 'bot') + ' msg--qa');
    li.dataset.qaId = e.id;
    const blase = el('div', 'msg__bubble');
    blase.append(el('span', 'visually-hidden', nutzer ? 'Sie: ' : 'Navigator: '));
    if (e.typ === 'korrektur') {
      li.classList.add('msg--korrektur');
      li.append(el('p', 'msg__caption', 'Angabe geändert'));
      blase.append(el('p', '', e.text));
    } else if (e.typ === 'zurueck') {
      li.classList.add('msg--return-to-question');
      li.append(el('p', 'msg__caption', 'Zurück zur Frage'));
      blase.append(el('p', '', e.text));
    } else if (e.typ === 'frage') {
      li.append(el('p', 'msg__caption', 'Ihre Rückfrage'));
      blase.append(el('p', '', e.text));
    } else if (e.typ === 'antwort') {
      const mitQuellen = Array.isArray(e.quellen) && e.quellen.length > 0;
      li.append(el('p', 'msg__caption', mitQuellen ? 'KI-Antwort · mit Quellensuche' : 'Antwort der KI'));
      blase.append(el('p', '', e.text));
      if (mitQuellen) blase.append(antwortQuellen(e.quellen));
      blase.append(el('p', 'msg__note', TEXTE.hinweis));
    } else if (e.typ === 'status') {
      const statusText = TEXTE[e.status] || TEXTE.fehler;
      if (e.status === 'blockiert' || statusText === TEXTE.fehler) li.classList.add('msg--error');
      blase.append(el('p', '', statusText));
      blase.append(el('p', 'msg__note', TEXTE.hinweis));
    }
    li.append(blase);
    return li;
  }

  // Feste Erklärung an der Frage auf- oder zuklappen. Ändert nichts am Gesprächsstand.
  function erklaerungZeigen(li, knopf, auf, sichtbarMachen) {
    const schluessel = knopf.dataset.begriff;
    const id = knopf.getAttribute('aria-controls');
    let box = document.getElementById(id);
    if (auf && !box) {
      const b = BEGRIFFE[schluessel];
      box = el('div', 'erklaerung');
      box.id = id;
      box.dataset.begriff = schluessel;
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Erklärung: ' + b.titel);
      box.append(el('p', 'msg__caption', 'Erklärung · ' + b.titel), el('p', '', b.text), quellenZeile(b));
      // Erklärungen in Reihenfolge der Buttons hinter der Hilfezeile
      const zeile = li.querySelector(':scope > .hilfe');
      const reihenfolge = Array.from(zeile.querySelectorAll('button.erklaeren')).map((k) => k.getAttribute('aria-controls'));
      const danach = reihenfolge.slice(reihenfolge.indexOf(id) + 1).map((x) => document.getElementById(x)).find(Boolean);
      if (danach) danach.before(box); else li.append(box);
    }
    if (box) box.hidden = !auf;
    knopf.setAttribute('aria-expanded', auf ? 'true' : 'false');
    if (auf && sichtbarMachen && box) sichtbar(box);
  }

  // Nur so weit scrollen, dass ein vom Nutzer geöffneter Bereich zu sehen ist (kein Sprung ans Ende).
  // Die zugehörige Frage bleibt dabei oben im Blick: nie weiter scrollen als bis zum Anfang ihrer Nachricht.
  function sichtbar(knoten) {
    const r = knoten.getBoundingClientRect();
    const frage = (knoten.closest('li') || knoten).getBoundingClientRect();
    const l = log.getBoundingClientRect();
    let ziel = log.scrollTop;
    if (r.bottom > l.bottom - 8) ziel += Math.max(0, Math.min(r.bottom - l.bottom + 8, frage.top - l.top - 8));
    else if (r.top < l.top) ziel -= l.top - r.top + 8;
    if (ziel !== log.scrollTop) log.scrollTo({ top: Math.max(0, ziel), behavior: kurz() ? 'auto' : 'smooth' });
  }

  // The reminder belongs to the open explanation, not to the interview transcript.
  function frageWiederholen(li, aktuell, animieren = false) {
    let box = li.querySelector(':scope > .frage-wiederholung');
    if (!aktuell || !stand?.gefragtes_feld || stand.fertig || !li.querySelector(':scope > .erklaerung:not([hidden])')) {
      box?.remove();
      return null;
    }
    if (!box) {
      box = el('div', 'frage-wiederholung' + (animieren ? ' msg--enter' : ''));
      const blase = el('div', 'msg__bubble');
      blase.append(el('span', 'visually-hidden', 'Zurück zur Frage: '), el('p', '', blasenText(li)));
      box.append(blase);
    }
    if (li.lastElementChild !== box) li.append(box);
    return box;
  }

  function erklaere(knopf) {
    const li = knopf.closest('li.msg');
    const idx = Number(li.dataset.idx);
    const d = laden();
    const k = offenSchluessel(idx, knopf.dataset.begriff);
    const auf = knopf.getAttribute('aria-expanded') !== 'true';
    d.offen = d.offen.filter((x) => x !== k);
    if (auf) d.offen.push(k);
    speichern(d);
    const aktuell = interviewNachrichten().at(-1) === li && !!stand?.gefragtes_feld && !stand.fertig;
    erklaerungZeigen(li, knopf, auf, !aktuell);
    const wiederholung = frageWiederholen(li, aktuell, auf);
    // Show the start of the opened explanation; if explanation and repeated question fit, scrolleNeu goes to the end.
    // Wait two frames so the layout (input area) has settled before the target is computed.
    const box = document.getElementById(knopf.getAttribute('aria-controls'));
    if (auf && wiederholung && box) requestAnimationFrame(() => requestAnimationFrame(() => scrolleNeu(log, box)));
    ansagen(auf ? 'Erklärung geöffnet.' : 'Erklärung geschlossen.');
  }

  const interviewNachrichten = () =>
    Array.from(log.children).filter((li) => li.matches('.msg:not(.msg--qa, .msg--transient, [data-chat-only])'));

  // Q&A-Einträge an die richtige Stelle setzen: Eintrag mit nach = k steht direkt hinter der k-ten Interview-Nachricht
  function einsortieren(d, animieren = true) {
    const iv = interviewNachrichten();
    const letzte = new Map();
    const neue = [];
    for (const e of d.eintraege) {
      if (e.typ === 'erklaerung') continue; // alte Speicherform: Erklärungen klappen jetzt an der Frage auf
      let li = log.querySelector('[data-qa-id="' + e.id + '"]');
      if (!li) {
        li = bauen(e);
        // The submitted question already animated as a temporary bubble.
        if (animieren && e.typ !== 'frage') li.classList.add('msg--enter');
        neue.push(li);
      }
      const anker = iv[Math.min(e.nach, iv.length) - 1] || null;
      const davor = letzte.get(anker) || anker;
      if (davor && davor.nextElementSibling !== li) davor.after(li);
      letzte.set(anker, li);
    }
    return neue;
  }

  function aktuellePhase(d) {
    const nach = stand ? stand.nachrichten.length : 0;
    const feld = stand ? stand.gefragtes_feld : '';
    if (d.phase.nach !== nach || d.phase.feld !== feld) d.phase = { nach, feld, anzahl: 0 };
    return d.phase;
  }

  const darfFragen = (d) => !!stand && !stand.fertig && !!stand.gefragtes_feld && aktuellePhase(d).anzahl < MAX_FRAGEN;

  // Modus wechseln; der Entwurf des alten Modus bleibt erhalten, der des neuen wird geladen
  function wechseln(aktiv) {
    aktiv = !!aktiv;
    const eingabe = document.getElementById('eingabe');
    if (eingabe && aktiv !== frageModus) {
      entwuerfe[frageModus ? 'frage' : 'antwort'] = eingabe.value;
      eingabe.value = entwuerfe[aktiv ? 'frage' : 'antwort'];
      eingabe.dispatchEvent(new Event('input'));
    }
    frageModus = aktiv;
  }
  function modusSetzen(aktiv) {
    if (anfrageLaeuft) return;
    if (aktiv && !darfFragen(laden())) aktiv = false;
    wechseln(aktiv);
    auxAktualisieren();
    const eingabe = document.getElementById('eingabe');
    if (eingabe) fokusChatEingabe(eingabe);
  }

  function platzierungRueckfrage(d, sichtbar) {
    if (!log) return;
    const ask = log.querySelector('.hilfe > .ask');
    const bisher = ask?.parentElement;
    const original = interviewNachrichten().at(-1);
    if (!sichtbar || !original?.querySelector(':scope > .hilfe')) {
      ask?.remove();
      if (bisher) bisher.hidden = !bisher.children.length;
      return;
    }
    const wiederholung = d.eintraege.findLast(e => e.typ === 'zurueck' && e.nach === stand.nachrichten.length);
    const frage = (wiederholung && log.querySelector('[data-qa-id="' + CSS.escape(wiederholung.id) + '"]')) || original;
    let zeile = frage.querySelector(':scope > .hilfe');
    if (!zeile) {
      zeile = el('div', 'hilfe');
      frage.querySelector(':scope > .msg__bubble').after(zeile);
    }
    const knopf = ask || el('button', 'ask');
    if (!ask) {
      knopf.type = 'button';
      knopf.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7M12 16.6v.1"/></svg><span>Eigene Frage stellen</span>';
    }
    if (bisher !== zeile) {
      zeile.append(knopf);
      if (bisher) bisher.hidden = !bisher.children.length;
    }
    zeile.hidden = false;
  }

  function auxAktualisieren() {
    const aux = document.getElementById('aux');
    const eingabe = document.getElementById('eingabe');
    const label = document.getElementById('label');
    const senden = document.getElementById('senden');
    const form = document.getElementById('form');
    const kopf = document.getElementById('frage-kopf');
    if (!aux || !eingabe || !label || !senden || !stand) return;
    const d = laden();
    const phase = aktuellePhase(d);
    const darf = darfFragen(d);
    if (!darf && frageModus) wechseln(false);
    aux.replaceChildren();
    if (!stand.fertig && stand.gefragtes_feld && phase.anzahl >= MAX_FRAGEN) aux.textContent = TEXTE.obergrenze;
    if (form) form.dataset.modus = frageModus ? 'frage' : 'antwort';
    if (kopf) {
      kopf.hidden = !frageModus;
      const zurueck = document.getElementById('frage-zurueck');
      if (zurueck) zurueck.disabled = anfrageLaeuft;
    }
    eingabe.placeholder = frageModus ? 'Ihre Frage zu einem Begriff …' : 'Ihre Antwort …';
    eingabe.maxLength = frageModus ? 500 : 1000;
    label.textContent = frageModus ? 'Ihre Frage' : 'Ihre Antwort';
    senden.setAttribute('aria-label', frageModus ? 'Frage senden' : 'Antwort senden');
    senden.title = frageModus ? 'Frage senden' : 'Antwort senden';
    platzierungRueckfrage(d, darf && !frageModus);
  }

  function frageVorlaeufig(von, text, fehler = false) {
    const li = el('li', 'msg msg--' + von + ' msg--qa msg--transient msg--enter');
    if (fehler) li.classList.add('msg--error');
    const blase = el('div', 'msg__bubble');
    blase.append(el('span', 'visually-hidden', von === 'user' ? 'Sie: ' : 'Navigator: '), el('p', '', text));
    li.append(blase);
    log.append(li);
    return li;
  }

  function schreibt() {
    const li = el('li', 'msg msg--bot msg--qa msg--transient msg--typing');
    const blase = el('div', 'msg__bubble');
    blase.append(el('span', 'punkt'), el('span', 'punkt'), el('span', 'punkt'));
    li.append(blase, el('span', 'visually-hidden', 'Navigator schreibt …'));
    log.append(li);
    return li;
  }

  const n8nBasis = () => sessionStorage.getItem('gn_n8n') || (location.protocol.startsWith('http') ? location.origin + '/webhook' : 'http://localhost:5678/webhook');

  function gueltigeAntwort(json) {
    if (!json || !['beantwortet', 'keine_evidenz', 'abgelehnt', 'blockiert', 'fehler'].includes(json.status) || !Array.isArray(json.quellen)) return false;
    if (json.status !== 'beantwortet') return json.antwort === '' && json.quellen.length === 0;
    if (typeof json.antwort !== 'string' || !json.antwort.trim() || json.antwort.length > 700 || json.quellen.length < 1) return false;
    return json.quellen.every((q) => q && typeof q.id === 'string' && q.id && typeof q.titel === 'string' && q.titel &&
      typeof q.abruf === 'string' && q.abruf && typeof q.geprueft === 'boolean' && !!sichereUrl(q.url));
  }

  async function frageSenden(text) {
    if (!frageModus || !stand || stand.fertig || !stand.gefragtes_feld || anfrageLaeuft) return false;
    const d = laden();
    const phase = aktuellePhase(d);
    if (phase.anzahl >= MAX_FRAGEN) { modusSetzen(false); return false; }
    const eingabe = document.getElementById('eingabe');
    const senden = document.getElementById('senden');
    const frage = text.trim();
    if (!frage || frage.length > 500) return true;
    const entwurfBeimSenden = eingabe.value;
    eingabe.value = ''; eingabe.dispatchEvent(new Event('input')); // die Frage steht oben als Blase, nicht doppelt im Feld
    anfrageLaeuft = true;
    document.dispatchEvent(new CustomEvent('gn-qa-busy', {detail:true}));
    senden.disabled = true;
    auxAktualisieren();
    const frageLi = frageVorlaeufig('user', frage);
    const tippt = schreibt();
    amEnde(log);
    try {
      const response = await fetch(n8nBasis() + '/gn/frage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frage, feld: stand.gefragtes_feld }),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !gueltigeAntwort(json)) throw new Error('ungueltig');
      frageLi.remove(); tippt.remove();
      d.seq += 1;
      const id = d.seq;
      const nach = stand.nachrichten.length;
      d.eintraege.push({ id: 'q-' + id, typ: 'frage', nach, text: frage });
      if (json.status === 'beantwortet') {
        d.eintraege.push({ id: 'a-' + id, typ: 'antwort', nach, text: String(json.antwort || ''), quellen: Array.isArray(json.quellen) ? json.quellen : [] });
      } else {
        d.eintraege.push({ id: 'a-' + id, typ: 'status', nach, status: json.status });
      }
      const interviewFrage = [...stand.nachrichten].reverse().find((m) => m.von === 'bot');
      if (interviewFrage) d.eintraege.push({ id: 'qz-' + id, typ: 'zurueck', nach, text: interviewFrage.text });
      phase.anzahl += 1;
      speichern(d);
      if (eingabe.value === entwurfBeimSenden) eingabe.value = '';
      wechseln(false); // erfolgreiche Rückfrage: zurück zur Antwort, deren Entwurf bleibt
      entwuerfe.frage = '';
      const neue = einsortieren(d);
      anfrageLaeuft = false;
      auxAktualisieren();
      amEnde(log);
    } catch {
      frageLi.remove(); tippt.remove();
      frageVorlaeufig('bot', TEXTE.fehler, true);
      amEnde(log);
      // Fehler: im Fragemodus bleiben, die Blase oben ist weg, der Text steht wieder im Feld
      eingabe.value = entwurfBeimSenden; eingabe.dispatchEvent(new Event('input'));
      anfrageLaeuft = false;
      auxAktualisieren();
    } finally {
      anfrageLaeuft = false;
      document.dispatchEvent(new CustomEvent('gn-qa-busy', {detail:false}));
      senden.disabled = false;
      auxAktualisieren();
      fokusChatEingabe(eingabe);
    }
    return true;
  }

  // Hook aus app.js: nach jedem Rendern der Interview-Nachrichten
  function nachRender(logEl, aktuellerStand, animieren = true) {
    if (log !== logEl) {
      log = logEl;
      log.addEventListener('click', (ev) => {
        const b = ev.target.closest('.hilfe button');
        if (!b) return;
        if (b.classList.contains('ask')) modusSetzen(true); else erklaere(b);
      });
      const eingabe = document.getElementById('eingabe');
      eingabe.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && frageModus) { ev.preventDefault(); modusSetzen(false); }
      });
      const zurueck = document.getElementById('frage-zurueck');
      if (zurueck) zurueck.addEventListener('click', () => modusSetzen(false));
    }
    const neuesFeld = aktuellerStand.gefragtes_feld || '';
    const input = document.getElementById('eingabe');
    if(entwurfFeld !== null && entwurfFeld !== neuesFeld) {
      antwortEntwuerfe.set(entwurfFeld, frageModus ? entwuerfe.antwort : input.value);
      entwuerfe.antwort = antwortEntwuerfe.get(neuesFeld) || '';
      if(!frageModus) { input.value = entwuerfe.antwort; input.dispatchEvent(new Event('input')); }
    }
    entwurfFeld = neuesFeld;
    stand = aktuellerStand;
    const d = laden();
    // Keine Hilfezeile an der Zusammenfassung: dort wird nichts gefragt, nur „Stimmt das so?“ bestätigt.
    const alle = interviewNachrichten();
    const bots = alle.filter((li) => li.classList.contains('msg--bot'));
    const istZusammenfassung = (li, i) => (stand.fertig && i === bots.length - 1) || /Stimmt das so\?\s*$/.test(blasenText(li));
    // Index = Position unter allen Interview-Nachrichten (Begrüßung = 0); bleibt beim Weiterschreiben stabil
    bots.forEach((li, i) => {
      if (istZusammenfassung(li, i)) { li.querySelectorAll(':scope > .hilfe, :scope > .erklaerung, :scope > .frage-wiederholung').forEach((x) => x.remove()); return; }
      if (li.classList.contains('msg--dyn')) frageGliedern(li);
      hilfeZeile(li, alle.indexOf(li), i === bots.length - 1, d);
    });
    einsortieren(d, animieren);
    auxAktualisieren();
  }

  // Hinweis nach einer Stift-Korrektur: steht hinter der aktuellen Interview-Nachricht, nie im Gesprächsstand
  function korrekturMelden(text) {
    if (!log || !stand) return;
    const d = laden();
    d.seq += 1;
    // Mitten im Interview steht der Hinweis VOR der aktuellen Frage (zwischen Antwort und Frage), damit die Frage direkt über
    // den Antwort-Knöpfen steht. Am Ende (Zusammenfassung) bleibt er dahinter; die nächste Frage kommt danach.
    const nach = stand.fertig ? stand.nachrichten.length : Math.max(1, stand.nachrichten.length - 1);
    d.eintraege.push({ id: 'k-' + d.seq, typ: 'korrektur', nach, text });
    speichern(d);
    const neue = einsortieren(d);
    if (neue.length) scrolleNeu(log, neue[0]);
  }

  function zuruecksetzen() {
    frageModus = false;
    entwuerfe.antwort = ''; entwuerfe.frage = '';
    antwortEntwuerfe.clear(); entwurfFeld = null;
    sessionStorage.removeItem(SPEICHER);
    if (log) log.querySelectorAll('.msg--qa, .hilfe, .erklaerung, .frage-wiederholung').forEach((x) => x.remove());
    auxAktualisieren();
  }

  root.GN_QA = { findeBegriffe, nachRender, zuruecksetzen, scrolleNeu, ansagen, frageSenden, korrekturMelden, antwortAuswahl: () => modusSetzen(false), istFragemodus: () => frageModus };
})(typeof window !== 'undefined' ? window : globalThis);
