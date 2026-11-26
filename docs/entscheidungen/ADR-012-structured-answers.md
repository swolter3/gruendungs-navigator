# ADR-012: Direkte Antworten neben dem Freitext

Status: von Sebastian freigegeben und integriert. Feinschliff der Platzierung auf `fix/composer-answer-choices`.

## Entscheidung

Für das gerade abgefragte Interviewfeld gibt es feste Bedienelemente **im Eingabebereich, direkt über dem optionalen Freitextfeld** (Platzierung von Sebastian nach Sichtung der ersten Integration freigegeben). Die Hauptauswahl sind zurückhaltende, nicht gefüllte Chips; „Weiß ich nicht“ steht nachrangig in einer eigenen Zeile. Der bestehende Tab für den Fragemodus bleibt; die doppelte Aktion „Eigene Frage stellen“ unter den Nachrichten entfällt. Begriffserklärungen bleiben an ihrer bisherigen Frage. Freitext und seine bestehende API bleiben verfügbar.

| Feld | Bedienelement |
|---|---|
| V1 Leistung | Arbeitslosengeld (ALG I), Bürgergeld, Keine Leistung, Weiß ich nicht |
| V3/V4/V5/V6/V7/V8/V9 | Ja, Nein, Weiß ich nicht |
| V2 Resttage | Ganzzahl (0–2000), Übernehmen, Weiß ich nicht |
| V12 Startdatum | Datumsfeld, Übernehmen, Weiß ich nicht |
| V11 Tätigkeit | Handwerk, Freier Beruf, Gewerbe, Weiß ich nicht; Beschreibung per Freitext bleibt möglich |
| V10 verkürzte Vorbeschäftigungszeit | kein Bedienelement im Interview; bleibt im bestehenden Formular für seltene Fälle |

Das Jobcenter ist eine Stelle, keine eigene Leistung, und deshalb keine Auswahl. Welche Bedienelemente erscheinen, bestimmt `gefragtes_feld`, nie der von der KI formulierte Text. Keine Bedienelemente gibt es bei der offenen Einstiegsfrage, bei früheren Fragen und bei der Schlusszusammenfassung. Klickflächen sind mindestens 44 px groß; native Eingabefelder und Buttons sind per Tastatur bedienbar.

Ein Klick sendet eine lesbare Nutzernachricht plus `auswahl: {feld, wert}`. Die Nachricht bleibt im Verlauf; das Feld wird nur aus dem ausdrücklich übergebenen Wert gefüllt. Der bestehende Guard steht vor beiden Wegen. Der Weg mit fester Antwort umgeht das Auslese-Modell und nutzt feste Texte für die nächste Frage, also auch kein Formulierungs-Modell. Der Guard kann weiterhin das lokale Modell aufrufen.

Das Backend prüft die Auswahl: passendes abgefragtes Feld, erlaubte Werte, Zahlenbereich und echtes Kalenderdatum. Ungültige oder veraltete Auswahlen füllen kein Feld und verbrauchen keinen Antwortversuch. Ausgewählte Felder bekommen `herkunft: nutzer` und damit denselben Schutz wie ausdrückliche Formularänderungen. Die feste Reihenfolge der Felder und die Abbruchregeln bleiben die einzige fachliche Steuerung.

Solange eine Interview- oder Q&A-Anfrage läuft oder ein Korrekturfeld offen ist, sind die Bedienelemente gesperrt. Doppelklicks senden nicht doppelt. Eine Auswahl schaltet den Eingabebereich zurück in den Antwortmodus; Freitext-Entwürfe gehören zu ihrer Frage und können daher nicht unbemerkt eine andere Frage beantworten. Zahlen- und Datumsentwürfe überstehen einen Netzwerkfehler. Neustart ist gesperrt, solange eine Anfrage läuft, damit eine späte Antwort keinen gelöschten Stand zurückholt.

## Alternativen

- Vorgefertigten Text durch das Auslese-Modell schicken: nur optisch eine Abkürzung, nicht deterministisch. Verworfen.
- Die Steuerung im Frontend nachbauen: verdoppelt Fachlogik. Verworfen.
- Freitext ganz ersetzen: Pläne und Unsicherheit ließen sich nicht mehr beschreiben. Verworfen.

## Freigabe und Nachweis

Das ist eine ausdrücklich freigegebene, begrenzte Ausnahme vom Freeze: Das Interview bekommt einen zusätzlichen Antwortweg; Freitext-Auslesen, Guard, Auswertung und Fachregeln bleiben. Lauf 4 beschreibt den damaligen Stand und ist kein Nachweis für den neuen Weg. Neue Tests und ihre tatsächlichen Ergebnisse stehen in `docs/belege/testprotokoll-antwortweg.md`. Vor dem Ausrollen wird der ursprüngliche Workflow gesichert; der echte Weg wird zuerst an einer vorübergehend aktiven Workflow-Kopie geprüft.
