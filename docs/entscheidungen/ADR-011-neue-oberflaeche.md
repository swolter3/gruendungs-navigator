# ADR-011: Neue Oberfläche aus dem UI-Spike

Stand: 17.11.2026 · Status: gebaut auf `feature/ui-integration`, Entscheidung Sebastian (Freigaben im UI-Spike `ui/composer-spike`, `sketches/composer/README.md`)

## Kontext

Der UI-Spike hat eine ruhigere Oberfläche erprobt; Sebastian hat sie freigegeben (Ansicht „Kompakte Tabs“, Palette „Papier, Oliv & Kupfer“, Fortschritt im Header) und am 17.11.2026 entschieden, sie vollständig in das Produkt zu übernehmen. Die Workflows sind seit dem Freeze (16.11.2026) unverändert und bleiben es.

## Entscheidung

- **Nur Frontend.** Geändert werden `app/` (neu: `app/theme.js`) und die Browser-Tests. Interview, Regelwerk, Q&A-Agent und Guard bleiben unverändert; die Abnahme Lauf 4 bleibt gültig.
- **Eingabe ohne Tabs (Sebastian, 18.11.2026; ersetzt die zwei Tabs „Antworten“ / „Frage stellen“):** Die Eingabebox ist nur Feld und Senden-Knopf. Der Fragemodus öffnet über den dezenten Text „Eigene Frage stellen“ (Kreis-Fragezeichen-Icon) unter der aktuellen Interview-Frage, nur wenn eine Frage offen ist und die Obergrenze nicht erreicht ist. Im Fragemodus zeigt eine Kopfzeile „Ihre Frage“ und „✕ Zurück zur Antwort“ (auch Esc). Grund: Der Tab war am Anfang und Ende gesperrt und irreführend. Jeder Modus hat seinen eigenen Entwurf. Nach einer erfolgreichen Rückfrage geht es zurück zur Antwort; bei einem Fehler bleibt die Frage im Fragemodus stehen. Obergrenze (3 Fragen je Schritt) und Trennung vom Interview gelten wie in ADR-006.
- **Hilfezeile statt unterstrichener Begriffe.** Unter jeder Interview-Frage steht je gefundenem Begriff „Was heißt „…“?“ (höchstens drei) und an der aktuellen Frage „Eigene Frage stellen“. Die feste Erklärung klappt an ihrer Frage auf und zu und bleibt dort, auch wenn das Gespräch weitergeht („Fortschritt entzieht keine Information“). Es gibt keine eigene Erklärungs-Blase und kein „Zurück zur Frage“ mehr nach einer Erklärung. Offene Erklärungen merkt sich `gn_qa` (`offen`), nie `gn_stand`.
- **Eigene Rückfrage sichtbar unterschieden:** Beschriftung „Ihre Rückfrage“, Kupfer-Fläche mit Kante rechts; KI-Antworten mit Kupfer-Kante links.
- **Stift-Korrektur in der Seitenbox.** Ein erkannter Wert lässt sich direkt ändern (Auswahl, Zahl oder Datum, „Weiß ich nicht“). Die Korrektur wird mit `herkunft: "nutzer"` in `gn_stand.felder` geschrieben – derselbe Weg wie die Formularseite. Der Workflow überschreibt Nutzerangaben nie und bestimmt die nächste Frage bei der nächsten Antwort aus den aktuellen Feldern. Ein Hinweis „Angabe geändert“ erscheint im Verlauf; er liegt in `gn_qa`, nie in `stand.nachrichten`, und geht nie an die KI. Während ein Editor offen ist, wird nichts gesendet.
- **Fortschrittslinie im Header** (3 px, ohne Text; Zahl nur für Screenreader). Sie misst die Vollständigkeit der Angaben bis zur Zusammenfassung, nicht die Chancen: erkannte Interview-Felder / 11, bei `fertig` 100 %. Sie geht nur vorwärts; zurück nur nach einer eigenen Korrektur. Rückfragen und Erklärungen ändern sie nie. Sie nutzt nur `felder` und `fertig` aus der Interview-Antwort; die Reihenfolge der Fragen wird im Frontend nicht nachgebaut.
- **Farbmodus System / Hell / Dunkel** rechts im Kopf aller Seiten (`app/theme.js`, Wahl im `localStorage` unter `gn_theme`). Palette „Papier, Oliv & Kupfer“; Status-, Warn- und Fehlerfarben bleiben unverändert.
- **Gesprächsende aufgeräumt (Sebastian, 17.11.2026):** An der Zusammenfassung steht keine Hilfezeile. „Ja, Ergebnis anzeigen“ hängt direkt unter ihr, weil sie mit „Stimmt das so?“ fragt. Der doppelte Button „Im Formular ändern“ entfällt; der Weg ins Formular bleibt als Link „Im Formular ändern“ in der Seitenbox (gleicher Name wie im festen Bot-Hinweis nach der dritten gleichen Zusammenfassung). „Gespräch neu beginnen“ steht in der Seitenbox, abseits der Eingabe, und löscht erst nach „Ja, neu beginnen“.
- **Kleinere Bedienhilfen:** Knopf „Zum Ende des Gesprächs“ beim Hochscrollen; neue oder geänderte Werte leuchten in der Seitenbox einmal mit einem Lichtstreif auf (statt Marke „neu“); Hinweis „Gründungs-Navigator nutzt KI und kann Fehler machen.“ unter der Eingabe.

## Alternativen

- **Nach einer Korrektur sofort die neue nächste Frage holen:** bräuchte einen Workflow-Aufruf ohne neue Nutzernachricht. Der eingefrorene Workflow würde dabei die letzte Nutzernachricht erneut auslesen; das kann ein falsches Feld füllen. Verworfen, solange der Freeze gilt. Folge: Bis zur nächsten Antwort steht die bisherige Frage noch da; der Hinweis sagt, dass sich die nächste Frage nach den geänderten Angaben richtet.
- **Fortschritt genau nach Fragepfad (mit V9-Regel):** würde die Reihenfolge-Regeln im Frontend doppeln. Verworfen; die pessimistische Zählung springt stattdessen am Ende nach vorn.
- **Fortschritt rechts in der Seitenbox oder an der Eingabe:** geprüft im Spike; die Seitenbox ist mobil beim Antworten nicht zu sehen, die Eingabe war bereits freigegeben. Header gewählt (Sebastian).

## Folgen

- Browser-Tests angepasst (`ui_abnahme.js` (im Projekt-Repository), `qa_trennung_browser.js` (im Projekt-Repository), `ui_t03_echt.js` (im Projekt-Repository)) und neu: `ui_korrektur_test.js` (im Projekt-Repository). Ergebnisse: `docs/belege/testprotokoll-oberflaeche.md`.
- ADR-006 gilt weiter für die Trennung; seine Bedienungsregel (unterstrichener Begriff, „Zurück zur Frage“ nach einer Erklärung) ist durch diese Entscheidung ersetzt.
- Bekannte Grenze: Nach einer Korrektur mitten im Gespräch kann die angezeigte Frage veraltet sein, bis der Nutzer antwortet.
- CI ist noch nicht festgelegt; die Palette kann sich ändern. Alle Farben laufen über Variablen in `style.css`.
