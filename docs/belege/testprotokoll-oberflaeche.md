# Testprotokoll – neue Oberfläche (ADR-011)

Stand: 17.11.2026 · Branch `feature/ui-integration` · Stichtag der Tests: 2026-11-13 · Alle Daten synthetisch

Browser: Chromium über Playwright (gemeinsamer Playwright-MCP). Die Seiten lieferte der Testserver `poc/tests/browser/ui_server.py` (im Projekt-Repository) aus (nicht Teil des Produkts). Geändert ist nur `app/`; die Workflows sind seit dem Freeze unverändert (`git diff origin/main -- workflow/` leer). Die Abnahme Lauf 4 (`dialog_abnahme.py` (im Projekt-Repository)) ruft die Webhooks direkt auf und bleibt deshalb gültig.

## Ergebnis

| Test | Was | Ergebnis |
|---|---|---|
| UI | Oberfläche gegen 6a und ADR-011 (`ui_abnahme.js` (im Projekt-Repository), feste Interview-Antworten): Desktop hell / dunkel, Handy hell / dunkel | **38/38, 38/38, 39/39, 39/39** (nach dem Aufräumen des Gesprächsendes) |
| E | Trennung Q&A/Interview, Tabs, Entwürfe je Modus, Obergrenze, Netzfehler (`qa_trennung_browser.js` (im Projekt-Repository)) | **15/15** |
| K | Neu: Stift-Korrektur, Fortschritt, Farbmodus, „Zum Ende“ (`ui_korrektur_test.js` (im Projekt-Repository)), vier Kombinationen | **22/22** je Kombination |
| B | T03 als echter Dialog gegen das laufende Interview (Gemini), mit Hilfe-Button (`ui_t03_echt.js` (im Projekt-Repository)) | **9/9** |
| A | Abgleich der Begriffe ohne Browser (`begriffe_test.js` (im Projekt-Repository)) | **10/10** |
| Lokal | Workflow-Code ohne n8n: `befunde_b1_b2_test.js` (im Projekt-Repository) 14/14, `t02_verneinung_test.js` (im Projekt-Repository) 6/6, `interview_blockiert_test.js` (im Projekt-Repository) 2/2, `f1_lokal_test.js` (im Projekt-Repository) 3/3 | bestanden (unverändert) |
| Seiten 2 und 3 | Farbmodus und Umschalter, kein horizontaler Überlauf, keine JS-Fehler (Desktop dunkel, Handy hell) | bestanden |

## Was geprüft wurde

- **Fortschritt:** startet bei 0 %, 4 von 11 Angaben = 36 %, Erklärung und eigene Frage ändern ihn nicht, am Ende 100 %. Im echten T03: 36 → 45 → 55 → 64 → 73 → 82 → 100 → 100 %, nie rückwärts. Kein sichtbarer Text; Screenreader-Wert „Angaben zu N % vollständig“.
- **Hilfezeile:** „Was heißt „Sperrzeit“?“ öffnet genau eine Erklärung an der Frage, mit Quelle, Datum und „Entwurf, noch nicht geprüft“; zweiter Klick schließt, dritter öffnet wieder, nie doppelt. Die Erklärung bleibt nach dem Weiterschreiben und nach dem Neuladen an ihrer Frage offen. `gn_stand` bleibt byte-gleich, keine Interview-Anfrage, keine Erklärtexte in den Anfragen. „Eigene Frage stellen“ nur an der aktuellen Frage, am Ende nicht mehr.
- **Tabs:** eigener Entwurf je Modus, Esc zurück zur Antwort, nach erfolgreicher Rückfrage zurück zur Antwort, nach drei Fragen Tab gesperrt und fester Obergrenzen-Text, Netzfehler lässt die Frage im Fragemodus stehen. `/gn/frage` enthält nur `frage` und `feld`.
- **Stift:** Editor mit aktuellem Wert und Fokus; Senden und andere Stifte gesperrt, solange er offen ist; Abbrechen und Esc verwerfen; unveränderte Übernahme erzeugt keine Meldung. Eine Korrektur schreibt `herkunft: "nutzer"`, aktualisiert die Zeile (Lichtstreif, Tooltip „Von Ihnen angegeben“) und zeigt „Angabe geändert“ im Verlauf, nicht im Gesprächsstand. Die nächste Interview-Anfrage trägt den korrigierten Wert; die Auswertung rechnet mit ihm, auch bei einer Korrektur nach der Zusammenfassung.
- **Farbmodus:** System / Hell / Dunkel im Kopf aller Seiten, Start = System und folgt dem Gerät, eigene Wahl bleibt nach dem Neuladen, Klickflächen ≥ 44 px.
- **„Zum Ende“:** unten verborgen, beim Hochscrollen sichtbar (46 px), Klick führt ans Ende.
- **Kontrast ≥ 4,5:1** an allen gemessenen Textstellen in hell und dunkel (u. a. Bot- und Nutzer-Blase, Tabs, Hilfe-Buttons, Erklärung, Quelle, Zeilen der Seitenbox, KI-Hinweis, Platzhalter, Senden-Symbol, Schritt-Anzeige).
- **Gesprächsende:** nur „Ja, Ergebnis anzeigen“, direkt an der Zusammenfassung, ohne Hilfezeile. „Gespräch neu beginnen“ steht in der Seitenbox, zeigt erst die Rückfrage „Alle bisherigen Angaben werden gelöscht.“ (Fokus auf „Abbrechen“); Abbrechen ändert nichts.
- **Lage der Eingabe:** Oberkante in allen Zuständen gleich (Start, schreibt, Antwort, Erklärung offen/zu, Fehler, Ende); Fokus zeigt die Akzentkante am ganzen Eingabebereich, kein innerer Rahmen.

## Beobachtungen und Grenzen

- Ein Lauf von `ui_abnahme.js` (im Projekt-Repository) (Handy hell) schlug einmal fehl, weil ein abgebrochener Testaufruf im selben Browser-Tab parallel weiterlief; einzeln wiederholt 39/39.
- Der erste Lauf von Test B brach an einem Schritt nach 90 s Wartezeit ab; die direkte Anfrage an das Interview antwortete danach in 7,7 s, der zweite Lauf bestand 9/9. Ursache nicht geprüft (vermutlich eine langsame Antwort von Guard oder Modell).
- Sichtprüfung der Screenshots (Desktop hell und dunkel, Handy): Beim Öffnen einer Erklärung bleibt die Frage im Blick. Der Knopf „Zum Ende“ liegt beim Lesen über dem Text, und der Chat scrollt in der scrollenden Seite; beides war schon im Spike so und ist nicht geändert.
- Nach einer Korrektur mitten im Gespräch steht die bisherige Frage noch da, bis der Nutzer antwortet (ADR-011, Alternativen).
- Nicht geprüft: Screenreader mit echter Sprachausgabe, andere Browser als Chromium.
