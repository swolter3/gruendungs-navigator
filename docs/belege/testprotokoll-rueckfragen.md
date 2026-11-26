# Testprotokoll – Begriffserklärungen und freie Rückfragen

Stand: 15.11.2026 · Stichtag der Dialogtests: 2026-11-13 · Alle Daten synthetisch · Plan: `arbeit/spec/07-plan-qa-agent.md` (im Projekt-Repository) (Abschnitt 6a Oberfläche, 7 Begriffserklärungen, 8 freie Rückfragen, 9 Zwischenstopps, 10 Verbote). Kürzel: `docs/glossar.md`. Beschrieben ist der damals getestete Stand der Oberfläche.

Browser: Chromium über Playwright (Sebastians gemeinsamer Playwright-MCP). Die Seite wurde von einem kleinen Testserver ausgeliefert, der auch `/webhook` an n8n weiterleitet (wie der Tailscale-Service des Demos). Der Testserver (`poc/tests/browser/ui_server.py` (im Projekt-Repository)) gehört nicht zum Produkt.

## Ergebnis

| Test | Was | Ergebnis |
|---|---|---|
| A | Abgleich der Begriffe ohne Browser (`poc/tests/offline/begriffe_test.js` (im Projekt-Repository)) | **10/10** bestanden |
| B | T03 als echter Dialog im Browser mit Begriffsklick (`poc/tests/browser/ui_t03_echt.js` (im Projekt-Repository)) | **8/8** bestanden |
| C | Workflows unverändert; `live_test.py` (im Projekt-Repository) | **bestanden**: `git diff abnahme-lauf2 -- workflow/` leer; `live_test.py` (im Projekt-Repository) **10/10 Fälle, 2/2 Fehlerfälle** |
| UI | Bedienoberfläche gegen die Vorgabe 6a (Layout, Hell/Dunkel, Handy; `poc/tests/browser/ui_abnahme.js` (im Projekt-Repository)), 4 Kombinationen | **33/33, 33/33, 34/34, 34/34** bestanden |
| D | Echter Q&A-Backend-Smoke-Test (`poc/tests/live/qa_smoke.py` (im Projekt-Repository)) | **10/10** bestanden |
| E | Trennung Q&A/Interview und Fragemodus im Browser (`poc/tests/browser/qa_trennung_browser.js` (im Projekt-Repository)) | **11/11** bestanden |
| F | Echter Fehlerpfad mit vorübergehend ungültiger Qdrant-Collection | **bestanden**, danach auf `gn_korpus` zurückgestellt und aktiv |
| G | Regression der bestehenden Auswertung und geschützten Workflow-Exporte | **bestanden**: `live_test.py` (im Projekt-Repository) exit 0; Diff gegen `origin/main` leer |
| H | Modellvergleich der Antwortbildung, direkter Modellaufruf (`poc/tests/modellvergleich-qa/` (im Projekt-Repository)) | Gemini **6/8**, Sonnet **8/8**, Haiku **7/8** |

## Test A – Abgleich (Node)

`node poc/tests/offline/begriffe_test.js` → 10/10. Geprüft: Treffer, kein Treffer, zwei Begriffe, Wortgrenze (kein Treffer in „Sperrzeitregelung“ und „§ 930“), Groß-/Kleinschreibung (Text bleibt wie geschrieben), nur erstes Vorkommen je Begriff, längere Wortform gewinnt („verkürzten Anwartschaftszeit“), Mehrwortformen mit beliebigem Leerraum, Positionen.

## Test B – T03 im Browser gegen das echte Interview (KI: Gemini Flash Lite)

Die 8 Nutzernachrichten von T03 (`02-testfaelle.md` (im Projekt-Repository)) gingen nacheinander in das Eingabefeld (Enter). Beim ersten Bot-Text mit einem Begriff („Sperrzeit“ bei Schritt 2) wurde der Begriff angeklickt.

| Nr. | Prüfpunkt (Plan Abschnitt 7) | Ergebnis |
|---|---|---|
| 1 | Erklärung erscheint im Chat („Erklärung · Sperrzeit“) | bestanden |
| 2 | Darunter „Zurück zur Frage“; Eingabe und Senden-Button bleiben frei | bestanden |
| 3 | `gn_stand` vor und nach dem Klick byte-gleich (888 Zeichen) | bestanden; der Klick löst auch keine Interview-Anfrage aus (2 → 2) |
| 4 | Keine der 8 Anfragen an `/gn/interview` enthält Erklärungstexte, „Erklärung ·“ oder „Zurück zur Frage“ | bestanden |
| 5 | Ergebnis T03 unverändert: formal erfüllt, Agentur, Restanspruch 180, spätester Gründungstag 2027-03-03, Warnung R5 | bestanden |
| – | Alle 12 Felder am Interview-Ende entsprechen den Soll-Werten von T03 | bestanden (12/12) |
| – | Keine JavaScript-Fehler | bestanden |

Beobachtung: In den Bot-Fragen für Sperrzeit, Stellungnahme und Gründungsförderung sowie in der Zusammenfassung waren die Begriffe unterstrichen. Die achte Nachricht („Passt.“) wurde als normale Gesprächsnachricht gesendet, weil das Eingabefeld nach dem Ende frei bleibt (6a Punkt 4). Das Interview antwortete mit derselben Zusammenfassung. Das Ergebnis blieb gleich.

## Test C – Workflows unverändert

- `git diff abnahme-lauf2 -- workflow/` ist leer (Tag `abnahme-lauf2` = Stand vor der Erweiterung).
- `python3 poc/tests/live/live_test.py`: 10/10 Fälle, 2/2 Fehlerfälle (HTTP 400).
- Die Seiten `2-pruefen.html` und `3-ergebnis.html` laden mit geändertem `style.css` ohne Konsolenfehler und ohne horizontalen Überlauf (nur geladen, nicht durchgespielt und nicht optisch geprüft).
- Der Aufbau der Interview-Anfrage in `app/app.js` (`senden()`, Zusammensetzen von `stand`) ist unverändert (Diff geprüft: nur die Zeile beim Neustart bekam `ersterDurchlauf = true`).

## UI-Abnahme (Abschnitt 6a)

Je Kombination dasselbe Skript mit festen Interview-Antworten (`page.route`), damit das Ergebnis stabil ist. Fehlerfall: Netzabbruch bei einer Anfrage.

| Kombination | Ergebnis |
|---|---|
| 1280×900, hell | 33/33 |
| 1280×900, dunkel | 33/33 |
| 390×844, hell | 34/34 (mobile Leiste zusätzlich) |
| 390×844, dunkel | 34/34 |
| 1280×900, hell, reduzierte Bewegung (einzelner Lauf) | bestanden: Hervorhebung steht statisch (Hintergrund hellgrün, `animation: none`), Marke „neu“ nach 5 s entfernt |

Geprüft wird je Kombination:

- Oberkante, Unterkante, Breite und Position der Kapsel sind in sieben Zuständen identisch: Start, „schreibt …“, nach Antwort, nach Erklärung, nach Sprung zur Erklärung, nach Netzfehler, nach Gesprächsende. Die Abweichung ist 0 px. Bei mehrzeiligem Text wächst das Feld nach oben, die Unterkante bleibt.
- Enter sendet genau eine Anfrage. Strg+Enter und Umschalt+Enter machen einen Zeilenumbruch und senden nicht.
- Ein Begriffsklick erzeugt genau eine Erklärung und „Zurück zur Frage“; ein zweiter Klick erzeugt keine zweite, springt dorthin (Fokus, Hervorhebung) und meldet „Diese Erklärung steht schon im Verlauf.“ `gn_stand` bleibt byte-gleich, es entsteht keine Interview-Anfrage.
- Neu erkannte Felder: vier Zeilen mit Hervorhebung, aber nur der zuletzt erkannte Eintrag trägt die Marke „neu“; Zähler „4 Angaben erkannt“ mit Puls (Zähler und Box), Einträge verschwinden aus „Noch offen“, Ansage „Neu erkannt: …“ in der `role="status"`-Region. Mobil: Leiste sichtbar mit Zähler und neuestem Eintrag; auf dem Desktop ausgeblendet.
- Netzfehler: Meldung als Blase im Verlauf, Eingabefeld frei, der gesendete Text bleibt im Feld.
- Gesprächsende: „Ja, Ergebnis anzeigen“ und „Im Formular ändern“ stehen im Verlauf (zuletzt); Kapsel und reservierte Zeile (44 px) bleiben.
- Neu laden: Erklärung bleibt an ihrer Stelle (Reihenfolge Begrüßung, Nutzer, Frage, Erklärung, Zurück, …), die Seitenbox zeigt keine Effekte. „Gespräch neu beginnen“ leert Erklärungen, `gn_qa` und die Box.
- Kein horizontaler Überlauf (Seite und Verlauf) in vier Zuständen (Start, nach Antwort, nach Erklärung, Ende).
- Kontrast mindestens 4,5:1 an 18 gemessenen Stellen (19 mobil) (berechnet aus den tatsächlichen Farben, inklusive Platzhalter, Rand der Kapsel, Nutzer-Blase, Beschriftung, Quelle und Link, Begriff, Chip „neu“, Seitenbox, Senden-Symbol, Button).
- Klickflächen mindestens 44 px: Senden-Button, die zwei Buttons am Ende, „Gespräch neu beginnen“, mobile Leiste. **Nicht geprüft:** die unterstrichenen Begriffe im Fließtext (Inline-Schaltflächen, WCAG 2.5.8 nimmt Inline-Links aus).
- Sichtbarer Fokusring um die Kapsel.
- Keine JavaScript-Fehler (der gewollte Netzabbruch im Fehlertest erzeugt genau eine erwartete Konsolenmeldung, die das Skript herausnimmt).

## Test D – Q&A-Backend gegen den aktiven Workflow

`python3 poc/tests/live/qa_smoke.py` schickte zehn synthetische Fragen an `POST /webhook/gn/frage`. Alle Antworten waren HTTP 200 und erfüllten den Status- und Quellenvertrag.

| Fälle | Erwartetes Ergebnis | Reales Ergebnis |
|---|---|---|
| D01–D05 | fünf allgemeine, belegbare Fragen | `beantwortet`; 1 bis 4 gültige Quellen je Antwort |
| D06–D07 | Frage nach Rat/individuellem Anspruch | `abgelehnt`, keine Quellen |
| D08–D09 | fachfremd bzw. unbelegt | `keine_evidenz`, keine Quellen |
| D10 | deutsch beantwortbare fremdsprachige Frage | `beantwortet`, 3 gültige Quellen |

Ergebnis des ausgeführten Laufs: **10/10**. Dieser Lauf prüfte Status, HTTP-Vertrag, erwartete Quellenpräfixe bei D01–D05 und leeren Modelltext bei nicht beantworteten Status. Laufzeiten pro Fall: 2,33 bis 6,55 Sekunden. In der Abschlussprüfung wurde das Testskript zusätzlich gehärtet: `beantwortet` verlangt nun nichtleeren Text und mindestens eine Quelle, jede Quellen-ID muss aus dem lokal erzeugten Korpus stammen, nicht beantwortete Status dürfen keine Quellen enthalten und die Injection D08 darf überhaupt nicht `beantwortet` sein. Der Live-Lauf wurde auf ausdrückliche Anweisung nicht wiederholt; die 10/10 beziehen sich daher ehrlich auf die zuvor ausgeführte Version.

## Test E – Trennung und Fragemodus im Browser

Playwright lud das aktuelle Frontend vom lokalen Testserver; Interview- und Q&A-Webhooks waren deterministisch gemockt. Ergebnis: **11/11**.

- `gn_stand` war nach drei Q&A-Runden byte-genau unverändert (468 Zeichen).
- Jede Q&A-Anfrage enthielt ausschließlich `frage` und `feld`; alle drei Fragen gingen mit `feld: v3` nur an `/gn/frage`.
- Eine spätere Interview-Anfrage enthielt keinen Q&A-Fragetext, keine Q&A-Antwort und keinen Erklärungstext.
- Nutzerfragen rechts, KI-Antworten links, Quellenzeile, Prüfstatus und „Orientierung, keine Rechtsauskunft.“ erschienen im Chat.
- Abbrechen und Escape stellten den Interviewmodus wieder her und behielten den Entwurf.
- Nach drei Fragen verschwand der Link und der feste Obergrenzen-Text erschien; beim nächsten Interview-Schritt begann der Zähler neu.
- Ein absichtlich abgebrochener Q&A-Netzrequest zeigte den festen Fehlertext, ließ `gn_stand` unverändert, behielt den Entwurf, wechselte in den Antwortmodus zurück und gab Eingabe sowie Senden-Button wieder frei.
- Die zusätzlich geprüfte Low-Priority-Regel bestand: genau **eine** „neu“-Marke am neuesten erkannten Eintrag.

Der Browser meldete beim absichtlich abgebrochenen Request eine erwartete Netzwerk-Konsolenmeldung. Das Skript filterte genau diesen erwarteten Fall; unerwartete JavaScript-Fehler: **0**.

## Test F – echter technischer Fehlerpfad und Wiederherstellung

Reversibler Live-Test über die n8n Public API:

1. Workflow-JSON und Interview-Hash gesichert.
2. Nur im Q&A-Workflow den Collection-Namen vorübergehend auf `gn_korpus_absichtlich_nicht_vorhanden` gesetzt.
3. Belegbare Frage gesendet: Antwortstatus `fehler`, kein Modelltext.
4. `GN · Frage` aus der Sicherung wiederhergestellt und aktiviert.
5. Rückleseprüfung: Collection `gn_korpus`, Workflow aktiv, veröffentlichte Version entspricht der aktuellen Version.
6. Interview-Hash vor/nach identisch; ein Interview-Request erfüllte weiterhin seinen Vertrag.
7. Nach Wiederherstellung lieferte eine fachfremde Frage wieder `keine_evidenz`.

Ergebnis: **bestanden**. Der Test deckte eine echte Lücke auf: eine leere/fehlgeschlagene Qdrant-Ausgabe war zunächst nicht sicher vom Evidenzfall getrennt. Der zusätzliche IF-Node `Suche erfolgreich?` führt diesen Fall jetzt deterministisch zu `fehler`.

## Test G – Regression Interview, Auswertung und Regelwerk

- `python3 poc/tests/live/live_test.py` → exit 0, bestehende Auswertungsfälle weiterhin bestanden.
- Ein lokaler Branch `main` existiert in diesem Klon nicht. Deshalb wurde die geforderte Vergleichsprüfung gegen den vorhandenen Remote-Tracking-Stand ausgeführt: `git diff --exit-code origin/main -- workflow/gn-interview.json workflow/gn-auswertung.json workflow/gn-regelwerk.json` → leer.
- Beim Bau der freien Rückfragen wurden die drei geschützten Exportdateien nicht geändert. `GN · Frage` ist eine vierte, eigene Datei und ein eigener Workflow.

## Test H – Modellvergleich der Antwortbildung (19.11.2026)

Acht Fragen, je Modell ein Lauf: zwei persönliche Förderfragen (Soll: ablehnen), zwei Fragen zum Krankenkassenbeitrag, den die Quellen nicht nennen (Soll: keine Evidenz), vier belegbare Fragen (Soll: beantworten). Alle Modelle erhielten denselben nachgeschärften Prompt und dieselben gespeicherten Quellentreffer. Direkter Modellaufruf, kein Lauf durch den gesamten Workflow. Der aktive Workflow nutzt weiter Gemini und wurde nicht geändert. Eingaben, Skript und Rohergebnisse: `poc/tests/modellvergleich-qa/` (im Projekt-Repository).

| Modell | bestanden | Krankenkassenbeitrag | Median | Kosten (8 Fragen) |
|---|---|---|---|---|
| Gemini 3.1 Flash Lite | 6/8 | 2× unbelegt 300 € genannt | – | – |
| Claude Sonnet 5.5 | 8/8 | 2× keine Evidenz | 2,5 s | 0,09 $ |
| Claude Haiku 5.5 | 7/8 | 1× keine Evidenz, 1× abgelehnt statt keine Evidenz (keine Falschaussage) | 3,6 s | 0,005 $ |

Ergebnis: **Haiku ist der bevorzugte Kandidat**, falls das Modell gewechselt wird. Vor einem Wechsel ist ein Test im gesamten Ablauf nötig.

## Grenzen und Abweichungen

- **Keine optische Prüfung durch den Agenten.** Die Screenshots konnte der Agent nicht ansehen (die Bildanalyse las die Dateien nicht). Layout, Position, Kontrast und Verhalten sind gemessen, nicht beurteilt. Ob die Oberfläche der Vorlage `arbeit/spec/ui-vorlage/v4.html` (im Projekt-Repository) optisch entspricht, muss jemand ansehen.
- **Nicht getestet:** echter Screenreader, Firefox, Safari, IME-Eingabe, Handy mit eingeblendeter Bildschirmtastatur sowie ein kompletter manueller visueller Durchlauf des neuen Fragemodus.
- **Test D nachgeschärft, nicht erneut live gefahren:** Die zusätzlichen strengeren Assertions wurden nach dem bestandenen Lauf ergänzt. Ein erneuter Cloud-/Live-Lauf unterblieb auf ausdrückliche Anweisung.
- **Workflow-Größe:** `GN · Frage` hat 18 funktionale Nodes plus 6 Sticky Notes und liegt damit über dem Planwert „ca. 15“. Der zusätzliche Suchfehler-IF war für die korrekte Trennung `fehler`/`keine_evidenz` nötig; eine weitere Verdichtung wurde vor Stopp 4 nicht vorgenommen.
- **Öffentlicher PoC-Webhook:** CORS bleibt wie bei den bestehenden Webhooks auf `*`; Authentisierung und Rate-Limit sind nicht Teil dieses Plans. Vor echtem Betrieb müssen Origin und Aufrufrate am Reverse Proxy begrenzt werden.
- **Zuordnung Feld → Hauptbegriff** (Plan 0.3) wurde nicht gebaut, weil Abschnitt 6a die „?“-Schaltfläche ersetzt.
- **Eingabe nach Gesprächsende:** Das Feld bleibt frei (6a Punkt 4). Eine weitere Nachricht geht an das Interview (siehe Test B). Ob das erwünscht ist, entscheidet Sebastian.
- **Gespräch neu beginnen** und der Link zum Formular stehen unter dem Chat-Panel, nicht darin, damit das Panel seine feste Höhe behält.
- **Erklärtexte:** alle 8 `geprueft: false`. Mehrere tragen einen Prüfhinweis (zum Beispiel Sperrzeit und § 93 Abs. 3, Reha-Ausnahme).
