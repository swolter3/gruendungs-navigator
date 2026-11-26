/* Gründungs-Navigator – Farbmodus System / Hell / Dunkel.
   Wird im <head> geladen, damit der gewählte Modus vor dem ersten Zeichnen gilt (kein Aufblitzen).
   Speichert nur die Wahl ("system" | "light" | "dark") im localStorage; ohne Speicher gilt die Wahl für den Tab.
   Baut den Umschalter rechts in den Seitenkopf (.site-header .inner) ein, sobald das DOM steht.
   Symbole: Monitor (SVG Repo 506814, PD), Mond (SVG Repo 541570, CC0), Sonne (eigene Zeichnung). */
(function () {
  'use strict';
  const KEY = 'gn_theme';
  const MODI = ['system', 'light', 'dark'];
  const gueltig = (w) => (MODI.includes(w) ? w : 'system');
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let wahl = 'system';
  try { wahl = gueltig(localStorage.getItem(KEY)); } catch { /* kein Speicher */ }

  function anwenden() {
    const thema = wahl === 'system' ? (media.matches ? 'dark' : 'light') : wahl;
    const root = document.documentElement;
    root.dataset.theme = thema;
    root.dataset.colorMode = wahl;
    root.style.colorScheme = thema;
    document.dispatchEvent(new Event('gn-theme-change'));
  }
  function setzen(w) {
    wahl = gueltig(w);
    try { localStorage.setItem(KEY, wahl); } catch { /* kein Speicher */ }
    anwenden();
  }
  media.addEventListener('change', () => { if (wahl === 'system') anwenden(); });
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { wahl = gueltig(e.newValue); anwenden(); } });
  anwenden();

  const SVG = {
    system: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd" clip-rule="evenodd" d="M2 6C2 4.34315 3.34315 3 5 3H19C20.6569 3 22 4.34315 22 6V15C22 16.6569 20.6569 18 19 18H13V19H15C15.5523 19 16 19.4477 16 20C16 20.5523 15.5523 21 15 21H9C8.44772 21 8 20.5523 8 20C8 19.4477 8.44772 19 9 19H11V18H5C3.34315 18 2 16.6569 2 15V6ZM5 5C4.44772 5 4 5.44772 4 6V15C4 15.5523 4.44772 16 5 16H19C19.5523 16 20 15.5523 20 15V6C20 5.44772 19.5523 5 19 5H5Z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><path d="M348.501333 278.357333c0-41.514667 6.4-81.621333 18.261334-119.296a378.837333 378.837333 0 0 0 150.656 726.272c155.605333 0 289.28-93.866667 347.477333-228.138666A397.141333 397.141333 0 0 1 348.501333 278.357333z m64 0a333.141333 333.141333 0 0 0 489.770667 294.101334 32 32 0 0 1 46.250667 35.498666c-45.866667 195.626667-221.44 341.376-431.104 341.376-244.522667 0-442.752-198.229333-442.752-442.752 0-209.664 145.749333-385.237333 341.376-431.061333a32 32 0 0 1 35.498666 46.250667 331.52 331.52 0 0 0-39.04 156.586666z" fill="currentColor"/></svg>',
  };
  const NAMEN = { system: 'System', light: 'Hell', dark: 'Dunkel' };

  function einbauen() {
    const ziel = document.querySelector('.site-header .inner');
    if (!ziel || ziel.querySelector('.theme-control')) return;
    const fs = document.createElement('fieldset');
    fs.className = 'theme-control';
    const legende = document.createElement('legend');
    legende.className = 'visually-hidden';
    legende.textContent = 'Farbmodus';
    const anzeiger = document.createElement('span');
    anzeiger.className = 'theme-indicator';
    anzeiger.setAttribute('aria-hidden', 'true');
    fs.append(legende, anzeiger);
    for (const m of MODI) {
      const label = document.createElement('label');
      label.className = 'theme-choice';
      label.title = NAMEN[m];
      const input = document.createElement('input');
      input.type = 'radio'; input.name = 'gn-farbmodus'; input.value = m;
      input.setAttribute('aria-label', NAMEN[m]);
      input.addEventListener('change', () => { if (input.checked) setzen(m); });
      label.append(input);
      label.insertAdjacentHTML('beforeend', SVG[m]); // feste, eigene Konstanten, keine Nutzerdaten
      fs.append(label);
    }
    ziel.append(fs);
    const mobile = document.createElement('details');
    mobile.className = 'theme-mobile';
    const toggle = document.createElement('summary');
    const choices = document.createElement('div');
    choices.className = 'theme-mobile__choices';
    mobile.append(toggle, choices);
    for (const m of MODI) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = m;
      button.textContent = NAMEN[m];
      button.addEventListener('click', () => {
        setzen(m);
        mobile.open = false;
        toggle.focus({ preventScroll: true });
      });
      choices.append(button);
    }
    if (document.body.dataset.seite === 'start') ziel.append(mobile);
    document.addEventListener('click', (event) => {
      if (mobile.open && !mobile.contains(event.target)) mobile.open = false;
    });
    mobile.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !mobile.open) return;
      event.preventDefault();
      mobile.open = false;
      toggle.focus({ preventScroll: true });
    });
    const abgleichen = () => {
      fs.querySelectorAll('input').forEach((i) => { i.checked = i.value === wahl; });
      fs.style.setProperty('--theme-index', String(MODI.indexOf(wahl)));
      toggle.innerHTML = SVG[wahl]; // Fixed icon markup only.
      toggle.setAttribute('aria-label', 'Farbmodus: ' + NAMEN[wahl]);
      for (const button of choices.children) button.setAttribute('aria-pressed', String(button.value === wahl));
    };
    document.addEventListener('gn-theme-change', abgleichen);
    abgleichen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', einbauen); else einbauen();

  window.GN_THEME = { setzen, get wahl() { return wahl; } };
})();
