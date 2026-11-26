# ADR-002: Fragenreihenfolge als Code-Node

Stand: 14.11.2026 · Status: angenommen (Bauauftrag Abschnitt 8)

## Kontext

Das Interview fragt nach fester Reihenfolge (`04-interview-ablauf.md` (im Projekt-Repository)): 11 Felder, Überspringen bekannter Felder, V9 nur wenn relevant, fünf Ende-Regeln, zwei Versuche pro Feld. Dazu kommen Prüfungen der ausgelesenen Werte: Werteliste, V9-Sperre, Schutz von Nutzer-Korrekturen. Das muss deterministisch und testbar sein, denn die Testfälle setzen eine feste Reihenfolge voraus.

## Entscheidung

Ein kommentierter Code-Node `Nächstes Feld bestimmen` im Workflow `GN · Interview` übernimmt drei Dinge:

1. Er prüft die ausgelesenen Werte gegen die Werteliste aus `05-regelwerk.md` (im Projekt-Repository).
2. Er schreibt die Felder fort und zählt die Versuche.
3. Er bestimmt das nächste Feld oder das Ende.

Er liefert immer eine feste Frage als Ersatz, sodass die Antwort nie leer ist. Die KI entscheidet nie, was gefragt wird.

Ergänzungen im Bau (14.11.2026):

- **V1 = keine** (Entscheidung Sebastian): Ohne Arbeitslosengeld sind V2 und V12 sinnlos. Die Reihenfolge springt deshalb direkt zu V9 (V1 → V9 → V4 → V3 → V11 …). Bei V9 = nein endet das Interview sofort.
- **Bekannte Felder** ändert das Auslesen nur, wenn genau dieses Feld gerade gefragt ist. Bei einem Widerspruch (`rueckfrage: true`) bleibt das Feld leer, und es kommt eine gezielte Rückfrage.
- **Wiederholung:** Kommt beim ersten Versuch nichts Verwertbares, folgt dieselbe Frage mit dem Hinweis „Sie können auch weiß ich nicht schreiben“. Beim zweiten Mal wird `unbekannt` gesetzt.
- **Fehlerpfad:** Scheitert das Auslesen (KI nicht erreichbar, ungültige Ausgabe) oder ist die Eingabe länger als 1000 Zeichen, bleiben die Felder unverändert. Der Versuch zählt nicht, und es kommt die feste Frage mit dem Satz aus dem Bauauftrag.

- **F1-Fix nach Testlauf 1:** „unbekannt“ wird nur für das gerade gefragte Feld übernommen, bei der Eröffnung zählen nur konkrete Werte. Nennt der Nutzer zwei Leistungen (ALG I und Bürgergeld), bleibt V1 leer und es kommt eine Rückfrage. Der Grund: gemma hat nicht erwähnte Felder als „unbekannt“ gesetzt und einen Widerspruch übernommen. Die Erkennung der zwei Leistungen läuft über Stichwörter und ist deshalb eine bewusst grobe Regel. Geprüft ist der Fix nur mit festen KI-Ausgaben (`poc/tests/offline/f1_lokal_test.js` (im Projekt-Repository)).

## Alternativen

- **Switch-Node mit 11 Ausgängen plus IF-Nodes für die Ende-Regeln:** Das wären über 20 Nodes, und die Reihenfolge stünde verteilt in den Bedingungen. Die Grenze von etwa 15 Nodes wäre überschritten.
- **KI wählt die nächste Frage:** Das ist ausgeschlossen (Bauauftrag Abschnitt 2), weil es nicht deterministisch und nicht testbar ist.

## Folgen

- Reihenfolge und Ende-Regeln stehen an einer Stelle. Sie sind per Skript geprüft (`poc/tests/live/interview_ohne_ki_test.py` (im Projekt-Repository)).
- Die Prüfungen nach dem Auslesen (Bauauftrag Abschnitt 5, Pflichtregeln 1–3) liegen im selben Node. Dafür ist kein weiterer Code-Node nötig.
- Ändert sich die Reihenfolge in `04-interview-ablauf.md` (im Projekt-Repository), muss der Code mitgeändert werden.
