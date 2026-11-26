/* Gründungs-Navigator – Frontend-Logik (ohne Framework, ADR-003).
   Aufgaben: Nachricht senden, Antwort einfügen, Spiegel-Liste aktualisieren, Stand im sessionStorage,
   Prüfseite vorausfüllen, Ergebnis rendern. Gespeichert wird nur im Browser-Tab (sessionStorage).
   URL-Parameter (optional, werden für den Tab gemerkt):
     ?stichtag=2026-11-13          Stichtag für Tests (Standard: heute)
     ?n8n=http://host:5678/webhook Adresse der n8n-Webhooks (Standard: http://localhost:5678/webhook) */
'use strict';

// ---------- Einstellungen und Stand ----------
const params = new URLSearchParams(location.search);
for (const k of ['stichtag', 'n8n']) if (params.get(k)) sessionStorage.setItem('gn_' + k, params.get(k));
const N8N = sessionStorage.getItem('gn_n8n') || (location.protocol.startsWith('http') ? location.origin + '/webhook' : 'http://localhost:5678/webhook');
const heute = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }); // JJJJ-MM-TT
const STICHTAG = sessionStorage.getItem('gn_stichtag') || heute();

const BEGRUESSUNG = 'Erzählen Sie doch kurz: Was haben Sie vor?';
const leererStand = () => ({ stichtag: STICHTAG, nachrichten: [{ von: 'bot', text: BEGRUESSUNG }],
  felder: {}, gefragtes_feld: '', versuche: {}, fertig: false });
const laden = (k, standard) => { try { return JSON.parse(sessionStorage.getItem(k)) || standard; } catch { return standard; } };
const speichern = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));

// ---------- Anzeigetexte ----------
const NAME = {
  v1: 'Leistung', v2: 'Tage Arbeitslosengeld', v12: 'Geplanter Start', v11: 'Tätigkeit',
  v4: 'Schon gegründet', v3: 'Sperrzeit', v5: 'Mindestens 15 Stunden pro Woche',
  v6: 'Anderer Job daneben', v8: 'Stellungnahme vorhanden', v7: 'Frühere Gründungsförderung',
  v9: 'Rehabilitand/in', v10: 'Verkürzte Anwartschaftszeit',
};
const WERT = {
  alg1: 'Arbeitslosengeld (ALG I)', grundsicherung: 'Bürgergeld / Grundsicherung', keine: 'Keine Leistung',
  handwerk: 'Handwerk', freiberuf: 'Freier Beruf', gewerbe: 'Gewerbe',
  ja: 'Ja', nein: 'Nein', unbekannt: 'Weiß ich nicht', nicht_gefragt: 'Nicht gefragt (für Ihr Ergebnis nicht nötig)',
};
function zeige(id, w) {
  if (id === 'v2' && Number.isInteger(w)) return w + ' Tage';
  if (id === 'v12' && /^\d{4}-\d{2}-\d{2}$/.test(w)) return w.split('-').reverse().join('.');
  return WERT[w] || String(w);
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

async function senden(pfad, daten) {
  const r = await fetch(N8N + pfad, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) });
  const json = await r.json().catch(() => ({}));
  return { ok: r.ok, json };
}

// ---------- Auswertung (von Seite 1 und 2) ----------
async function auswerten(felderEinfach, meldung) {
  meldung('Ihre Angaben werden geprüft …');
  try {
    const { ok, json } = await senden('/gn/auswertung', { stichtag: STICHTAG, felder: felderEinfach });
    if (!ok) { meldung('Die Angaben konnten nicht geprüft werden: ' + (json.fehler || 'unbekannter Fehler'), true); return; }
    speichern('gn_ergebnis', { ergebnis: json, felder: felderEinfach });
    location.href = '3-ergebnis.html';
  } catch {
    meldung('Der Dienst ist gerade nicht erreichbar. Bitte versuchen Sie es später noch einmal.', true);
  }
}
const einfach = (felder) => Object.fromEntries(Object.entries(felder).map(([k, v]) => [k, v.wert]));
const interviewAnfrage = (stand) => senden('/gn/interview', {
  ...stand, nachrichten: stand.nachrichten.map(({ von, text }) => ({ von, text })),
});
const interviewAntwort = (json) => ({ von: 'bot', text: json.bot_nachricht, fehler: Boolean(json.hinweis_fehler) });

// ================= Seite 1: Gespräch =================
const mobileChat = () => matchMedia('(max-width: 48rem), (pointer: coarse)').matches;
function fokusChatEingabe(eingabe) {
  if (!mobileChat()) eingabe.focus({ preventScroll: true });
}

function seiteStart() {
  const QA = window.GN_QA; // Rückfragen (qa.js): Begriffe erklären. Liest nur, schreibt nie in `stand`.
  const log = document.getElementById('log');
  const form = document.getElementById('form');
  const eingabe = document.getElementById('eingabe');
  const knopf = document.getElementById('senden');
  const aktionen = document.getElementById('chat-aktionen');
  const ansage = document.getElementById('ansage');
  let stand = laden('gn_stand', leererStand());
  let interviewBusy = false, qaBusy = false;
  const answerLock = () => {
    document.querySelectorAll('.answer-controls button, .answer-controls input').forEach(e => { e.disabled = interviewBusy || qaBusy || bearbeitet !== null; });
    const optionen = document.getElementById('answer-options'); // gewählte Antwort: Knöpfe sofort weg, bis die nächste Frage da ist
    if (optionen) optionen.hidden = interviewBusy;
    for (const id of ['neu-starten','neu-ja']) document.getElementById(id).disabled = interviewBusy || qaBusy;
  };
  // Gesendeter Text bleibt abgeschwächt und gesperrt im Feld, solange er verarbeitet wird (Stil: style.css, aria-busy)
  const eingabeSperren = (an) => {
    eingabe.readOnly = an; eingabe.setAttribute('aria-busy', an ? 'true' : 'false');
    if (an) eingabe.setSelectionRange(0, 0); // keine Markierung; der Fokus bleibt im Feld, readOnly verhindert Tippen
    else eingabe.setSelectionRange(eingabe.value.length, eingabe.value.length); // wiederhergestellter Text: Cursor ans Ende
  };
  document.addEventListener('gn-qa-busy', e => { qaBusy = e.detail; eingabeSperren(qaBusy); answerLock(); liste.querySelectorAll('.edit-value').forEach(b=>b.disabled=qaBusy || interviewBusy || bearbeitet!==null); });

  const scrolleNeu = (li) => (QA ? QA.scrolleNeu(log, li) : log.scrollTo({ top: log.scrollHeight }));

  // Blase ohne sichtbare Beschriftung; der Absender steht nur für Screenreader davor
  function nachricht(von, text, animieren = true, fehler = false) {
    const bot = von === 'bot';
    const li = el('li', 'msg msg--' + (bot ? 'bot' : 'user') + ' msg--dyn');
    if (animieren) li.classList.add('msg--enter');
    if (bot && fehler) li.classList.add('msg--error');
    li.dataset.von = von; li.dataset.text = text;
    const blase = el('div', 'msg__bubble');
    blase.append(el('span', 'visually-hidden', bot ? 'Navigator: ' : 'Sie: '), el('p', '', text));
    li.append(blase);
    log.append(li);
    aktionenAmEnde();
    return li;
  }
  // „Ja, Ergebnis anzeigen“ hängt direkt an der Zusammenfassung (letzte Bot-Nachricht, wenn das Interview fertig ist).
  // Vor dem Ende liegt der Button versteckt außerhalb des Verlaufs.
  function aktionenAmEnde() {
    const bots = log.querySelectorAll('.msg--bot.msg--dyn');
    const ziel = bots[bots.length - 1];
    if (stand.fertig && ziel) {
      if (aktionen.parentElement !== ziel) ziel.append(aktionen);
      aktionen.hidden = false;
    } else {
      aktionen.hidden = true;
      if (aktionen.parentElement !== log.parentElement) log.before(aktionen);
    }
  }
  // Vorübergehende Blasen (Schreibt …, Fehlermeldung) gehören in den Verlauf, nie über das Eingabefeld
  function vorlaeufig(text, fehler = false) {
    const li = el('li', 'msg msg--bot msg--transient');
    if (fehler) li.classList.add('msg--error');
    li.append(el('div', 'msg__bubble'));
    if (text) {
      li.classList.add('msg--enter');
      li.firstChild.append(el('span', 'visually-hidden', 'Navigator: '), el('p', '', text));
    }
    log.append(li);
    aktionenAmEnde();
    return li;
  }
  function schreibt() {
    const li = vorlaeufig('');
    li.classList.add('msg--typing');
    li.firstChild.append(el('span', 'punkt'), el('span', 'punkt'), el('span', 'punkt'));
    li.append(el('span', 'visually-hidden', 'Navigator schreibt …'));
    log.scrollTo({ top: log.scrollHeight });
    return li;
  }

  // ----- Seitenbox "Das haben wir verstanden": Interview-Werte, mit dem Stift direkt korrigierbar -----
  const liste = document.getElementById('liste');
  const offen = document.getElementById('offen');
  const zaehler = document.getElementById('progress');
  const leiste = document.getElementById('mirror-bar');
  const leisteZahl = document.getElementById('bar-count');
  const cardStatus = document.getElementById('bar-status');
  const reduziert = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hallo = document.getElementById('chat-hi');
  const einstieg = document.getElementById('chat-intro');
  let introTimer, introPunkte;

  function introAbschliessen(einblenden = false) {
    clearTimeout(introTimer);
    introPunkte?.remove();
    if (!hallo.isConnected) log.append(hallo);
    if (!einstieg.isConnected) {
      einstieg.classList.toggle('msg--enter', einblenden);
      log.append(einstieg);
    }
  }

  function introAbspielen() {
    introAbschliessen();
    sessionStorage.setItem('gn_intro_gesehen', '1');
    if (reduziert()) return;
    hallo.remove();
    einstieg.remove();
    introTimer = setTimeout(() => {
      hallo.classList.add('msg--enter');
      log.append(hallo);
      introPunkte = schreibt();
      introTimer = setTimeout(() => introAbschliessen(true), 900);
    }, 320);
  }
  let ersterDurchlauf = true;
  let vorher = new Map();   // Feld -> Wert beim letzten Aufbau (für den Lichtstreif bei neu/geändert)
  let bearbeitet = null;    // Feld, dessen Editor offen ist

  const anstossen = (knoten, klasse, ms) => { knoten.classList.remove(klasse); void knoten.offsetWidth; knoten.classList.add(klasse); setTimeout(() => knoten.classList.remove(klasse), ms); };
  const STIFT = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15z"/></svg>';

  function stiftKnopf(id) {
    const b = el('button', 'edit-value');
    b.type = 'button';
    b.dataset.edit = id;
    b.setAttribute('aria-label', NAME[id] + ' ändern');
    b.title = NAME[id] + ' ändern';
    b.insertAdjacentHTML('beforeend', STIFT); // feste Konstante, keine Nutzerdaten
    b.disabled = knopf.disabled && bearbeitet === null;
    return b;
  }

  let latestMirrorId = null;
  let cardFlashTimer;
  function spiegel() {
    const ist = [];
    const sollOffen = new Set();
    for (const id of Object.keys(NAME)) {
      const f = stand.felder[id];
      if (f && f.wert !== 'nicht_gefragt' && !(id === 'v10' && f.wert === 'unbekannt')) ist.push({ id, name: NAME[id], wert: zeige(id, f.wert), roh: f.wert, nutzer: f.herkunft === 'nutzer' });
      else if (!f && id !== 'v9' && id !== 'v10') sollOffen.add(id);
    }
    // Zeilen neu aufbauen; neue oder geänderte Werte bekommen einmal den Lichtstreif
    const neu = [];
    let lastChanged = null;
    const jetzt = new Map();
    liste.replaceChildren();
    for (const z of ist) {
      jetzt.set(z.id, z.roh);
      const d = el('div'); d.dataset.feld = z.id;
      const dd = el('dd');
      const wert = el('span', 'wert', z.wert);
      if (z.nutzer) wert.title = 'Von Ihnen angegeben';
      dd.append(wert);
      d.append(el('dt', '', z.name), dd, stiftKnopf(z.id));
      liste.append(d);
      if (!ersterDurchlauf && (!vorher.has(z.id) || vorher.get(z.id) !== z.roh)) {
        if (!vorher.has(z.id)) neu.push(z);
        lastChanged = z.id;
        d.classList.add(reduziert() ? 'row-notice' : 'row-flash');
        setTimeout(() => d.classList.remove('row-notice', 'row-flash'), 1600);
      }
    }
    vorher = jetzt;
    // "Noch offen": erledigte Einträge blenden weich aus, fehlende werden ergänzt
    for (const li of Array.from(offen.children)) {
      if (sollOffen.has(li.dataset.feld)) { sollOffen.delete(li.dataset.feld); continue; }
      if (ersterDurchlauf) li.remove(); else { li.classList.add('weg'); setTimeout(() => li.remove(), 450); }
    }
    for (const id of sollOffen) { const li = el('li', '', NAME[id]); li.dataset.feld = id; offen.append(li); }
    const text = ist.length === 0 ? 'Hier erscheinen Ihre Angaben' : ist.length === 1 ? '1 Angabe erkannt' : ist.length + ' Angaben erkannt';
    zaehler.textContent = text; leisteZahl.textContent = text;
    leisteZahl.classList.toggle('is-empty', ist.length === 0);
    latestMirrorId = lastChanged ?? latestMirrorId;
    const latest = ist.find(z => z.id === latestMirrorId);
    if (!latest) latestMirrorId = null;
    if (latest) liste.querySelector(`[data-feld="${latest.id}"]`)?.classList.add('mirror-current-value');
    if (lastChanged) {
      clearTimeout(cardFlashTimer);
      leiste.classList.remove('composer-status-flash');
      void leiste.offsetWidth;
      leiste.classList.add('composer-status-flash');
      cardFlashTimer = setTimeout(() => leiste.classList.remove('composer-status-flash'), 1450);
    }
    document.getElementById('h-offen').hidden = !offen.children.length;
    if (neu.length) {
      if (!reduziert()) anstossen(zaehler, 'count-flash', 1400);
      const genannt = neu.map((z) => z.name + ', ' + z.wert).join('; ');
      (QA ? QA.ansagen : (t) => { ansage.textContent = t; })('Neu erkannt: ' + genannt + '. ' + text + '.');
    }
    ersterDurchlauf = false;
    fortschrittZeigen();
  }

  // ----- Fortschritt im Kopf: Vollständigkeit der Angaben bis zur Zusammenfassung -----
  // Nutzt nur, was das Interview liefert (felder, fertig); die Reihenfolge der Fragen bestimmt allein der Workflow.
  // Alle noch fehlenden Interview-Felder zählen als offen (auch V9, bis das Gespräch fertig ist); entfallen Fragen,
  // springt die Linie nach vorn. Zurück geht sie nur nach einer eigenen Korrektur. Rückfragen ändern sie nie.
  const IV = ['v1', 'v4', 'v3', 'v2', 'v12', 'v9', 'v11', 'v5', 'v6', 'v8', 'v7'];
  const linie = document.getElementById('fortschritt');
  const fuellung = document.getElementById('fortschritt-fuellung');
  let gezeigt = null;
  let korrigiert = false;
  function fortschrittZeigen() {
    if (!linie) return;
    let steps = stand.fertig ? IV.length : IV.filter((id) => stand.felder[id] && stand.felder[id].wert !== 'nicht_gefragt').length;
    if (gezeigt !== null && steps < gezeigt && !korrigiert) steps = gezeigt;
    korrigiert = false; gezeigt = steps;
    const pct = Math.round(steps / IV.length * 100);
    cardStatus.hidden = steps === 0;
    cardStatus.textContent = stand.fertig ? 'Zusammenfassung bereit' : `Status: ${steps} von ${IV.length} Schritten`;
    fuellung.style.width = pct + '%';
    linie.setAttribute('aria-valuenow', String(pct));
    linie.setAttribute('aria-valuetext', pct === 100 ? 'Angaben vollständig' : 'Angaben zu ' + pct + ' % vollständig');
  }
  if (linie) requestAnimationFrame(() => requestAnimationFrame(() => linie.classList.add('is-ready')));

  // ----- Stift: einen erkannten Wert direkt korrigieren -----
  const AUSWAHL = {
    v1: ['alg1', 'grundsicherung', 'keine', 'unbekannt'],
    v11: ['handwerk', 'freiberuf', 'gewerbe', 'unbekannt'],
  };
  function sperren(an) {
    // Während ein Editor offen ist, wird nichts gesendet (sonst ginge eine halbe Korrektur verloren)
    knopf.disabled = an;
    answerLock();
    liste.querySelectorAll('.edit-value').forEach((b) => { b.disabled = an; });
  }
  function editorSchliessen(id, fokus = true) {
    bearbeitet = null;
    sperren(false);
    spiegel();
    if (fokus) { const b = liste.querySelector('[data-edit="' + id + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  function editorOeffnen(id) {
    if (bearbeitet || knopf.disabled) return;
    const reihe = liste.querySelector('[data-feld="' + id + '"]');
    if (!reihe) return;
    bearbeitet = id;
    sperren(true);
    const alt = stand.felder[id].wert;
    reihe.classList.add('is-editing');
    reihe.querySelector('.edit-value').remove();
    const dd = reihe.querySelector('dd');
    dd.replaceChildren();
    const form = el('form', 'editor');
    form.noValidate = false;
    let eingabeWert;
    if (id === 'v2' || id === 'v12') {
      const feld = el('input');
      feld.type = id === 'v2' ? 'number' : 'date';
      feld.id = 'edit-' + id;
      if (id === 'v2') { feld.min = '0'; feld.max = '2000'; feld.step = '1'; feld.inputMode = 'numeric'; }
      feld.setAttribute('aria-label', NAME[id]);
      if (alt !== 'unbekannt') feld.value = String(alt);
      const kasten = el('label', 'choice');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = alt === 'unbekannt';
      kasten.append(cb, document.createTextNode(' Weiß ich nicht'));
      feld.required = !cb.checked; feld.disabled = cb.checked;
      cb.addEventListener('change', () => { feld.disabled = cb.checked; feld.required = !cb.checked; });
      form.append(feld, kasten);
      eingabeWert = () => (cb.checked ? 'unbekannt' : id === 'v2' ? Number(feld.value) : feld.value);
    } else {
      const auswahl = el('select');
      auswahl.id = 'edit-' + id;
      auswahl.setAttribute('aria-label', NAME[id]);
      for (const w of AUSWAHL[id] || ['ja', 'nein', 'unbekannt']) {
        const o = el('option', '', WERT[w]); o.value = w; o.selected = w === alt; auswahl.append(o);
      }
      form.append(auswahl);
      eingabeWert = () => auswahl.value;
    }
    const aktionen = el('div', 'editor__actions');
    const ok = el('button', 'editor__save', 'Übernehmen'); ok.type = 'submit';
    const abbrechen = el('button', 'editor__cancel', 'Abbrechen'); abbrechen.type = 'button';
    aktionen.append(ok, abbrechen);
    form.append(aktionen);
    dd.append(form);
    abbrechen.addEventListener('click', () => editorSchliessen(id));
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); editorSchliessen(id); } });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const w = eingabeWert();
      if (id === 'v2' && w !== 'unbekannt' && !(Number.isInteger(w) && w >= 0 && w <= 2000)) return;
      if (w === alt) { editorSchliessen(id); return; }
      stand.felder = { ...stand.felder, [id]: { wert: w, herkunft: 'nutzer' } };
      speichern('gn_stand', stand);
      korrigiert = true;
      const meldung = 'Sie haben „' + NAME[id] + '“ von „' + zeige(id, alt) + '“ auf „' + zeige(id, w) + '“ geändert. '
        + (stand.fertig ? 'Ich prüfe, ob dadurch noch Fragen offen sind.' : 'Die nächste Frage richtet sich nach Ihren geänderten Angaben.');
      editorSchliessen(id);
      if (QA) QA.korrekturMelden(meldung);
      (QA ? QA.ansagen : (t) => { ansage.textContent = t; })(meldung);
      if (stand.fertig) nachKorrekturFortsetzen();
    });
    (form.querySelector('input:not([type=checkbox]):not(:disabled), select, input') || ok).focus();
  }
  liste.addEventListener('click', (event) => {
    const row = event.target.closest('[data-feld]');
    if (row?.parentElement !== liste || row.classList.contains('is-editing')) return;
    const edit = row.querySelector('.edit-value:not(:disabled)');
    if (edit) editorOeffnen(edit.dataset.edit);
  });

  // ----- Knopf „Zum Ende“: erscheint, sobald man im Verlauf weiter oben liest -----
  const zumEnde = document.getElementById('zum-ende');
  const ende = () => Math.max(0, log.scrollHeight - log.clientHeight);
  function endeKnopf() {
    if (!zumEnde) return;
    const sichtbar = ende() - log.scrollTop > 64;
    zumEnde.classList.toggle('is-visible', sichtbar);
    zumEnde.disabled = !sichtbar;
    zumEnde.tabIndex = sichtbar ? 0 : -1;
    zumEnde.setAttribute('aria-hidden', String(!sichtbar));
  }
  if (zumEnde) {
    log.addEventListener('scroll', endeKnopf, { passive: true });
    new ResizeObserver(endeKnopf).observe(log);
    new MutationObserver(endeKnopf).observe(log, { childList: true, subtree: true });
    zumEnde.addEventListener('click', () => { log.focus({ preventScroll: true }); log.scrollTo({ top: ende(), behavior: reduziert() ? 'auto' : 'smooth' }); });
  }

  // Interview-Nachrichten angleichen: Unverändertes bleibt stehen, Neues kommt dazu (Fokus und Scrollposition bleiben)
  function anzeigen(animieren = true) {
    log.querySelectorAll('.msg--transient').forEach((e) => e.remove());
    const soll = stand.nachrichten.slice(1);
    const da = Array.from(log.querySelectorAll('.msg--dyn'));
    let i = 0;
    while (i < da.length && i < soll.length && da[i].dataset.von === soll[i].von && da[i].dataset.text === soll[i].text && da[i].classList.contains('msg--error') === Boolean(soll[i].fehler)) i++;
    if (da.slice(i).some((e) => e.contains(aktionen))) log.before(aktionen); // Button nicht mit einer alten Nachricht verlieren
    da.slice(i).forEach((e) => e.remove());
    const neue = soll.slice(i).map((m) => nachricht(m.von, m.text, animieren, m.fehler));
    if (QA) QA.nachRender(log, stand, animieren);
    aktionenAmEnde();
    spiegel();
    if(window.GN_ANSWERS) window.GN_ANSWERS.mount(log, stand, (feld, wert, label) => {
      if(interviewBusy || qaBusy || bearbeitet || stand.fertig || stand.gefragtes_feld !== feld) return;
      if (QA) QA.antwortAuswahl();
      interviewSenden(label, {feld,wert});
    });
    answerLock();
    return neue;
  }

  // Korrektur am Gesprächsende: Felder, die nur wegen des frühen Endes „nicht_gefragt“ trugen, sind wieder offen
  // (Der Workflow fragt nur Felder ohne Wert). Ein unsichtbarer Anstoß lässt ihn die nächste offene Frage stellen,
  // oder, wenn nichts mehr fehlt, neu zusammenfassen. Der Anstoß steht weder im Verlauf noch im gespeicherten Stand.
  async function nachKorrekturFortsetzen() {
    if (interviewBusy || qaBusy || bearbeitet) return;
    const offeneFelder = Object.fromEntries(Object.entries(stand.felder).filter(([, f]) => f.wert !== 'nicht_gefragt'));
    const anfrage = { ...stand, felder: offeneFelder, fertig: false, gefragtes_feld: '', versuche: {},
      nachrichten: [...stand.nachrichten, { von: 'nutzer', text: '.' }] };
    interviewBusy = true;
    knopf.disabled = true;
    answerLock();
    liste.querySelectorAll('.edit-value').forEach((b) => { b.disabled = true; });
    const tippt = schreibt();
    let fehler = false;
    try {
      const { json } = await interviewAnfrage(anfrage);
      if (!json.bot_nachricht) throw new Error('leer');
      stand = { ...stand, felder: json.felder, gefragtes_feld: json.gefragtes_feld, versuche: json.versuche, fertig: json.fertig };
      stand.nachrichten.push(interviewAntwort(json));
    } catch {
      fehler = true; // Platzhalter bleiben entfernt, damit ein beliebiger Text das Gespräch fortsetzt
      stand = { ...stand, felder: offeneFelder, fertig: false, gefragtes_feld: '', versuche: {} };
    }
    tippt.remove();
    speichern('gn_stand', stand);
    const neue = anzeigen();
    interviewBusy = false;
    knopf.disabled = false;
    answerLock();
    liste.querySelectorAll('.edit-value').forEach((b) => { b.disabled = false; });
    if (fehler) {
      scrolleNeu(vorlaeufig('Der Dienst ist gerade nicht erreichbar. Ihre Änderung ist gespeichert, aber das Gespräch konnte nicht fortgesetzt werden. Schreiben Sie etwas, um es noch einmal zu versuchen.', true));
    } else if (neue.length) scrolleNeu(neue[0]);
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const text = eingabe.value.trim();
    if (!text || knopf.disabled) return;
    if (text.length > 1000) return; // maxlength verhindert das bereits; Absicherung
    if (bearbeitet) return; // offene Korrektur zuerst übernehmen oder abbrechen
    // Der getrennte Q&A-Pfad übernimmt nur im ausdrücklich gewählten Fragemodus.
    // Der Interview-Request darunter bleibt unverändert und erhält nie Q&A-Text.
    if (QA && QA.istFragemodus()) { await QA.frageSenden(text); return; }
    await interviewSenden(text);
  });

  async function interviewSenden(text, auswahl = null) {
    if(interviewBusy || qaBusy || bearbeitet) return;
    introAbschliessen();
    stand.nachrichten.push({ von: 'nutzer', text });
    nachricht('nutzer', text);
    if (!auswahl) { eingabe.value = ''; wachsen(); } // der Text steht jetzt oben als Blase, nicht doppelt im Feld
    interviewBusy = true;
    if (!auswahl) eingabeSperren(true);
    knopf.disabled = true;
    answerLock();
    liste.querySelectorAll('.edit-value').forEach((b) => { b.disabled = true; });
    const tippt = schreibt();
    let fehler = false;
    try {
      const { json } = await interviewAnfrage(auswahl ? {...stand, auswahl} : stand);
      if (!json.bot_nachricht) throw new Error('leer');
      stand = { ...stand, felder: json.felder, gefragtes_feld: json.gefragtes_feld, versuche: json.versuche, fertig: json.fertig };
      stand.nachrichten.push(interviewAntwort(json));
    } catch {
      stand.nachrichten.pop(); // Nachricht nicht verarbeitet: Stand bleibt wie vorher
      fehler = true;
      if (!auswahl) { eingabe.value = text; wachsen(); } // Blase oben ist weg, Text steht wieder unten
    }
    tippt.remove();
    speichern('gn_stand', stand);
    const neue = anzeigen();
    // Erst entsperren (Antwort-Knöpfe wieder sichtbar, Feld wieder normal), dann scrollen:
    // sonst ändert sich die Höhe des Eingabebereichs nach der Zielberechnung und das Ende wird verdeckt.
    if (!auswahl) eingabeSperren(false);
    interviewBusy = false;
    knopf.disabled = false;
    answerLock();
    liste.querySelectorAll('.edit-value').forEach((b) => { b.disabled = false; });
    fokusChatEingabe(eingabe);
    if (fehler) {
      scrolleNeu(vorlaeufig('Der Dienst ist gerade nicht erreichbar. Ihre Nachricht wurde nicht ausgewertet. Bitte versuchen Sie es noch einmal.', true));
    } else if (neue.length) scrolleNeu(neue[0]);
  }

  // Tastatur: Enter sendet, Strg+Enter (auch Umschalt+Enter) macht einen Zeilenumbruch; bei IME-Eingabe sendet Enter nicht
  eingabe.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    if (e.ctrlKey || e.metaKey || e.shiftKey) { eingabe.setRangeText('\n', eingabe.selectionStart, eingabe.selectionEnd, 'end'); wachsen(); } else form.requestSubmit();
  });
  // Das Feld wächst mit dem Text nach oben (bis ca. 6 Zeilen), danach scrollt es; die Unterkante bleibt
  function wachsen() {
    // Avoid native scrollbar flicker from fractional line-height/padding rounding.
    // Scrolling is needed only after the input reaches its maximum height.
    eingabe.style.overflowY = 'hidden';
    eingabe.style.height = 'auto';
    const maximum = parseFloat(getComputedStyle(eingabe).maxHeight) || 168;
    eingabe.style.height = Math.min(eingabe.scrollHeight + 1, maximum) + 'px';
    eingabe.style.overflowY = eingabe.scrollHeight > eingabe.clientHeight ? 'auto' : 'hidden';
  }
  eingabe.addEventListener('input', wachsen);
  wachsen(); // gleiche Höhe wie nach jeder Eingabe, damit die Kapsel nie um Bruchteile springt

  // Meldungen der Auswertung erscheinen als Blase im Verlauf (eine, die sich ersetzt), nicht über dem Eingabefeld
  let statusBlase = null;
  const meldung = (text, fehler) => {
    if (statusBlase) statusBlase.remove();
    statusBlase = vorlaeufig(text, fehler);
    scrolleNeu(statusBlase);
  };
  document.getElementById('ja-ergebnis').addEventListener('click', () => auswerten(einfach(stand.felder), meldung));
  // Neu beginnen nur nach ausdrücklicher Bestätigung im Text (kein Browser-Dialog)
  const neuKnopf = document.getElementById('neu-starten');
  const neuFrage = document.getElementById('neu-bestaetigen');
  const neuZeigen = (an) => { neuFrage.hidden = !an; neuKnopf.setAttribute('aria-expanded', String(an)); };
  neuKnopf.addEventListener('click', () => { neuZeigen(neuFrage.hidden); if (!neuFrage.hidden) document.getElementById('neu-nein').focus(); });
  document.getElementById('neu-nein').addEventListener('click', () => { neuZeigen(false); neuKnopf.focus(); });
  document.getElementById('neu-ja').addEventListener('click', () => {
    if(interviewBusy || qaBusy) return;
    neuZeigen(false);
    if(window.GN_ANSWERS) window.GN_ANSWERS.reset();
    sessionStorage.removeItem('gn_stand'); sessionStorage.removeItem('gn_ergebnis');
    if (QA) QA.zuruecksetzen();
    stand = leererStand(); ersterDurchlauf = true; vorher = new Map(); gezeigt = null; latestMirrorId = null; clearTimeout(cardFlashTimer); leiste.classList.remove('composer-status-flash'); bearbeitet = null; sperren(false);
    anzeigen(); introAbspielen();
    if (mobileChat()) window.scrollTo({ top: 0, behavior: 'instant' });
    else fokusChatEingabe(eingabe);
  });
  anzeigen(false);
  if (stand.nachrichten.length === 1 && !sessionStorage.getItem('gn_intro_gesehen')) introAbspielen();
  log.scrollTop = log.scrollHeight;
  endeKnopf();
}

// ================= Seite 2: Prüfen / Formular =================
function seitePruefen() {
  const stand = laden('gn_stand', leererStand());
  const verstanden = document.getElementById('felder-verstanden');
  const fehlt = document.getElementById('felder-fehlt');
  const nichtGefragt = document.getElementById('felder-nicht-gefragt');
  const form = document.getElementById('pruef-form');
  const meldung = document.getElementById('pruef-meldung');

  // Felder vorausfüllen und dem passenden Block zuordnen
  for (const feld of document.querySelectorAll('[data-feld]')) {
    const id = feld.dataset.feld;
    const f = stand.felder[id];
    if (!f) { if (feld.dataset.selten === undefined) fehlt.append(feld); continue; }
    if (f.wert === 'nicht_gefragt') { nichtGefragt.append(feld); continue; }
    if (id === 'v10' && f.wert === 'unbekannt' && f.herkunft !== 'nutzer') continue; // bleibt unter "Seltene Fälle"
    const radio = feld.querySelector(`input[type=radio][value="${f.wert}"]`);
    if (radio) radio.checked = true;
    if (id === 'v2' || id === 'v12') {
      if (f.wert === 'unbekannt') feld.querySelector('input[type=checkbox]').checked = true;
      else feld.querySelector(`#${id}`).value = f.wert;
    }
    const legende = feld.querySelector('legend, label');
    legende.append(' ', el('span', 'source-tag', f.herkunft === 'nutzer' ? '(von Ihnen angegeben)' : '(von der KI erkannt)'));
    verstanden.append(feld);
  }
  verstanden.closest('section').hidden = !verstanden.children.length;
  nichtGefragt.closest('div').hidden = !nichtGefragt.children.length;
  fehlt.closest('section').querySelector('.muted').hidden = !fehlt.children.length;

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const werte = {};
    const offen = [];
    for (const feld of document.querySelectorAll('[data-feld]')) {
      const id = feld.dataset.feld;
      let w;
      if (id === 'v2' || id === 'v12') {
        const unbek = feld.querySelector('input[type=checkbox]').checked;
        const roh = feld.querySelector(`#${id}`).value;
        w = unbek ? 'unbekannt' : roh === '' ? undefined : id === 'v2' ? Number(roh) : roh;
      } else {
        w = (feld.querySelector('input[type=radio]:checked') || {}).value;
      }
      const alt = stand.felder[id] && stand.felder[id].wert;
      // Nicht gefragte Felder behalten ihren Wert; leere "Seltene Fälle" (V7, V10) gelten als "weiß ich nicht"
      if (w === undefined && (alt === 'nicht_gefragt' || feld.dataset.selten !== undefined)) w = alt || 'unbekannt';
      if (w === undefined) offen.push(id); else werte[id] = w;
    }
    const zusammenfassung = document.getElementById('fehler-liste');
    if (offen.length) {
      const liste = zusammenfassung.querySelector('ul');
      liste.replaceChildren(...offen.map((id) => {
        const li = el('li'); const a = el('a', '', NAME[id]);
        a.href = '#feld-' + id; li.append(a); return li;
      }));
      zusammenfassung.hidden = false;
      zusammenfassung.focus();
      return;
    }
    zusammenfassung.hidden = true;
    // Bestätigte Angaben gelten ab jetzt als Nutzerangaben (das Interview überschreibt sie nie)
    stand.felder = Object.fromEntries(Object.entries(werte).map(([k, v]) => [k, { wert: v, herkunft: 'nutzer' }]));
    speichern('gn_stand', stand);
    auswerten(werte, (text) => { meldung.textContent = text; });
  });
}

// ================= Seite 3: Ergebnis =================
function seiteErgebnis() {
  const daten = laden('gn_ergebnis', null);
  const main = document.getElementById('ergebnis');
  if (!daten) { main.replaceChildren(el('p', '', 'Noch kein Ergebnis. Bitte beginnen Sie mit dem Gespräch oder dem Formular.')); return; }
  const e = daten.ergebnis;
  const STATUS = {
    formal_erfuellt: ['ok', 'Status: Voraussetzungen formal erfüllt', 'Nach Ihren Angaben erfüllen Sie die gesetzlichen Voraussetzungen. Ob Sie den Zuschuss bekommen, entscheidet die Agentur für Arbeit nach eigenem Ermessen.'],
    unklar: ['warn', 'Status: Noch unklar', 'Einige Punkte müssen Sie mit der Agentur für Arbeit klären, bevor sich etwas sagen lässt.'],
    ausgeschlossen: ['bad', 'Status: Voraussetzungen nicht erfüllt', 'Nach Ihren Angaben sind die Voraussetzungen für den Gründungszuschuss zurzeit nicht erfüllt.'],
    jobcenter: ['warn', 'Status: Zuständig ist das Jobcenter', 'Den Gründungszuschuss gibt es nur bei Arbeitslosengeld. Für Sie ist das Jobcenter die richtige Stelle.'],
  };
  const ZUSTAENDIG = {
    agentur: ['Ihre Agentur für Arbeit', ' – die Stelle, bei der Sie arbeitslos gemeldet sind. Sie finden sie auf Ihrem Bewilligungsbescheid.'],
    jobcenter: ['Ihr Jobcenter', ' – dort können Sie nach dem Einstiegsgeld fragen.'],
    keine: ['Keine Stelle für den Gründungszuschuss', ' – andere Förderungen gibt es zum Beispiel bei der KfW oder Ihrem Bundesland.'],
    unklar: ['Noch unklar', ' – das hängt davon ab, welche Leistung Sie bekommen. Das steht in Ihrem Bescheid.'],
  };
  const [art, titel, text] = STATUS[e.status];
  const status = el('div', 'status status--' + art);
  status.append(el('p', 'status__label', titel), el('p', '', text));
  document.getElementById('status').replaceWith(status);

  const z = document.getElementById('zustaendig');
  const [zName, zText] = ZUSTAENDIG[e.zustaendig];
  z.replaceChildren(el('strong', '', zName), document.createTextNode(zText));

  const warn = document.getElementById('warnungen');
  for (const w of e.warnungen) {
    const box = el('div', 'warning');
    box.append(el('p'), el('p', '', w.text));
    box.firstChild.append(el('strong', '', (w.kritisch ? 'Kritisch: ' : '') + w.titel));
    warn.append(box);
  }
  warn.hidden = !e.warnungen.length;

  const plan = document.getElementById('fahrplan');
  for (const s of e.fahrplan) { const li = el('li'); li.append(el('h3', '', s.titel), el('p', '', s.text)); plan.querySelector('ol').append(li); }
  plan.hidden = !e.fahrplan.length;
  // Planned next step (scenario, not built): only while the path via the Agentur is open.
  document.getElementById('weiter').hidden = !['formal_erfuellt', 'unklar'].includes(e.status);

  const hinw = document.getElementById('hinweise');
  for (const h of e.hinweise) hinw.querySelector('ul').append(el('li', '', h.text));
  hinw.hidden = !e.hinweise.length;

  const warum = document.getElementById('begruendung');
  for (const b of e.begruendung) warum.append(el('li', '', b.text));

  // Mark the answers that explain a negative or open result. Derived from the rule ids in `begruendung`
  // (gn-regelwerk); a positive result marks nothing.
  const f = daten.felder;
  const markierung = new Map(); // id -> 'grund' | 'klaeren'
  if (e.status !== 'formal_erfuellt') {
    const regeln = new Set(e.begruendung.map((b) => b.regel));
    const setze = (id, art) => { if (f[id] !== undefined && !markierung.has(id)) markierung.set(id, art); };
    if (regeln.has('R1') || regeln.has('R2')) setze('v1', 'grund');
    if (regeln.has('R4') && e.status === 'ausgeschlossen') setze(Number.isInteger(f.v2) && f.v2 < 150 ? 'v2' : 'v12', 'grund');
    if (regeln.has('R6') && f.v3 === 'ja') setze('v3', 'grund');
    if (regeln.has('R10')) setze('v10', 'grund');
    if (regeln.has('R7')) setze('v4', 'klaeren');
    if (regeln.has('R9')) setze('v7', 'klaeren');
    if (regeln.has('R14')) ['v1', 'v2', 'v3', 'v4', 'v12'].forEach((id) => { if (f[id] === 'unbekannt') setze(id, 'klaeren'); });
  }
  const MARKE = { grund: ['✗', 'Grund für Ihr Ergebnis'], klaeren: ['?', 'Noch zu klären'] };

  const tabelle = document.getElementById('angaben');
  let nichtGefragt = 0;
  for (const id of Object.keys(NAME)) {
    if (f[id] === undefined) continue;
    const tr = el('tr'); const th = el('th', '', NAME[id]); th.scope = 'row';
    // "Not asked" as a quiet tag; the reason is explained once below the table instead of in every row.
    const td = f[id] === 'nicht_gefragt' ? el('td') : el('td', '', zeige(id, f[id]));
    if (f[id] === 'nicht_gefragt') { td.append(el('span', 'summary-flag summary-flag--leer', 'Nicht gefragt')); nichtGefragt++; }
    const art = markierung.get(id);
    if (art) {
      tr.classList.add('summary-row--' + art);
      const marke = el('span', 'summary-flag summary-flag--' + art);
      const symbol = el('span', '', MARKE[art][0] + ' ');
      symbol.setAttribute('aria-hidden', 'true');
      marke.append(symbol, MARKE[art][1]);
      td.append(' ', marke);
    }
    tr.append(th, td); tabelle.append(tr);
  }
  if (nichtGefragt) tabelle.closest('table').after(el('p', 'muted summary-note', '„Nicht gefragt“: Diese Angaben waren für Ihr Ergebnis nicht nötig.'));
  document.getElementById('drucken').addEventListener('click', () => window.print());
}

({ start: seiteStart, pruefen: seitePruefen, ergebnis: seiteErgebnis })[document.body.dataset.seite]();
