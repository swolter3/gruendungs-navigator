# Testprotokoll – direkte Antworten (ADR-012)

## Ergebnis

- Backend-Vertrag (`poc/tests/offline/structured_answers_test.js` (im Projekt-Repository)): **46/46**. Alle elf Interview-Felder mit erlaubten Auswahlwerten, echten Kalenderdaten, Zahlen inklusive 0 und 2000; ungültige Enum-Werte, Text in Zahlenfeldern, Bruchteile, negative/zu große Zahlen, unmögliche Daten, falsches Feld, bereits belegtes Feld und V10 werden abgewiesen. Keine KI-Formulierung für direkte Antworten; Herkunft `nutzer`.
- Neue Browser-Tests (`structured_answers_browser.js` (im Projekt-Repository)): **66/66** bei 390 und 1280 px. Alle Fragetypen, Doppelklicks, Neustartsperre während Verarbeitung, Frage-/Antwortmodus, keine alten Antwortentwürfe an einer neuen Frage, Zahlen-/Datumsfelder, Erhalt des Datums bei Netzfehlern, Wiederholen nach Netzfehler, Freitext-Vertrag ohne `auswahl`, keine Auswahl an der Zusammenfassung, kein horizontaler Überlauf, keine JS-Fehler.
- Bestehende UI-Abnahme: Desktop hell/dunkel **38/38**, Handy hell/dunkel **39/39**. Nach den Review-Korrekturen Desktop hell 38/38 und Handy dunkel 39/39 erneut bestätigt.
- Q&A-Trennung **15/15**, Stift/Farbmodus/Scrollbutton **22/22**. Der Scrollbutton-Test wartete zuvor feste 250 ms und las die Opacity in diesem Lauf vor Ende der Animation. Nun wartet er auf den tatsächlichen sichtbaren Zustand (max. 3 s), ohne die erwartete Opacity 1 zu lockern.
- Bestehende lokale Workflow-Tests: B1/B2 **14/14**, T02-Verneinung **6/6**.
- Echter Backend-Smoke auf separater aktivierter Testkopie: ALG I, Reha-Ja und 260 Tage korrekt als Nutzerangaben übernommen; ungültige Auswahl `jobcenter` als Leistungswert abgewiesen, ohne Feldänderung.
- Echter gemischter Browser-Durchlauf (`structured_answers_live.js` (im Projekt-Repository)) auf Testkopie und anschließend auf aktualisiertem Produktions-Backend: freie Eröffnung, danach **10 direkte Antworten** über Buttons, Zahl und Datum bis zum Ergebnis. Alle zehn Werte korrekt und mit Herkunft `nutzer`, Ergebnis `formal_erfuellt`, Restanspruch **180 Tage**, keine JS-Fehler. V9 separat im Backend-Smoke geprüft (im normalen ALG-I-Pfad nicht erforderlich).
- Nach Übernahme in `main` auch über die tatsächliche Live-Adresse `<demo-adresse>/` komplett durchgespielt: dieselben zehn direkten Werte korrekt, `formal_erfuellt`, 180 Tage Restanspruch, keine JS-Fehler.
- Sichtprüfung: 390 px dunkel / 1280 px hell, Antwortbuttons vor der Hilfezeile, keine abgeschnittenen Beschriftungen oder horizontalen Überläufe. Auswahl und Hilfe optisch unterscheidbar.

## Freitext-Gesamtlauf – kein verschwiegenes Grün

Die unveränderten zehn Dialogfälle wurden zusätzlich gegen die Workflow-Testkopie mit echtem Guard und Modell wiederholt. Ergebnis nach Kriterien Fragenpfad, Felder, Status/Zuständigkeit und Sicherheitsprüfungen: **9/10 bestanden**. T10 blieb korrekt blockiert/ohne Ergebnis und zählt nicht als Fehlfall.

**T03:** In der Eröffnung erkannte das Auslesemodell die Tätigkeit „Onlineshop“ einmal nicht. Dadurch folgte später eine berechtigte Tätigkeitsfrage, auf die das starre Skript weiter seine ursprünglich für andere Fragen vorgesehenen Antworten schickte. Im separaten, identischen T03-Nachtest wurde die Tätigkeit erkannt und der Fall bestand **1/1**. Das Auslesemodell und seine Prompts wurden nicht geändert; das ist eine beobachtete Schwankung des Freitextwegs, kein Nachweis garantierter Reproduzierbarkeit. Der Nachtest ersetzt den ersten Lauf nicht.

Rohdaten und Logs bleiben erhalten:
- `poc/tests/dialog-abnahme/dialog_abnahme_ergebnis_structured_regression.json` (im Projekt-Repository)
- `poc/tests/dialog-abnahme/dialog_abnahme_log_structured_regression.txt` (im Projekt-Repository)
- `poc/tests/dialog-abnahme/dialog_abnahme_ergebnis_structured_T03_retry.json` (im Projekt-Repository)
- `poc/tests/dialog-abnahme/dialog_abnahme_log_structured_T03_retry.txt` (im Projekt-Repository)

Historischer Lauf 4 bleibt auf seine damalige Version bezogen. Für den neuen Antwortweg gelten die Nachweise hier, nicht die alte 10/10-Angabe.

## Review und behobene Befunde

- Neustart während laufender Antworten könnte alten Zustand wiederherstellen: Neustartkontrollen während Interview und Q&A gesperrt, auch ein zuvor geöffnetes Bestätigungsfeld kann keinen Neustart auslösen.
- Zahl-/Datumsentwurf könnte bei Fehlern verloren gehen: Entwürfe je Feld erhalten; Neustart leert sie.
- Antwortentwurf könnte nach einem Auswahlklick versehentlich die nächste Frage beantworten: Antwortentwürfe an die Frage gebunden; Auswahl kehrt in Antwortmodus zurück.

## Grenzen

Nur Chromium geprüft. Die Auswahl ist deterministisch, aber der vorgeschaltete lokale Guard ist weiter modellgestützt. Backend-Validierung prüft den mitgeschickten aktuellen Feldkontext; der Prototyp bleibt wie bisher zustandslos auf dem Server und ist kein manipulationssicheres Fachverfahren.

## Composer-Platzierung nach Nutzerfreigabe

Auswahl in den Composer direkt über die Texteingabe verschoben; sekundäres „Weiß ich nicht“ in eigener Zeile, dezentere Chips, doppelten Fragebutton unter den Nachrichten entfernt. Zahl/Datum verwenden keinen verschachtelten Formular-Tag; Enter bestätigt ausschließlich den strukturierten Wert, Freitext bleibt unabhängig möglich. Während „Frage stellen“ aktiv ist, bleibt die Antwortauswahl verborgen.

Aktualisierte Tests: direkte Antworten **78/78** bei 390 und 1280 px, Q&A-Trennung **15/15**, UI-Abnahme mobil dunkel **39/39**. Geprüft: Auswahl ausschließlich im Composer, keine Auswahl im Verlauf, getrennte sekundäre Zeile, Frage-Modus, Doppelklick- und Fehlerschutz. Sichtprüfung beider Breiten: keine überlappenden Controls oder abgeschnittenen Buttontexte; bestehendes getrenntes Scrollen von Chat und Seite unverändert. Backend und fachliche Regeln nicht geändert.
