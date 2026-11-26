# ADR-001: Regelwerk als Code-Node

Stand: 13.11.2026 · Status: angenommen (Bauauftrag Abschnitt 8)

## Kontext

Das Regelwerk (`05-regelwerk.md` (im Projekt-Repository)) hat 14 Regeln mit fester Reihenfolge (Zuständigkeit → Ausschluss → Unklar → formal erfüllt), Datumsrechnung (Restanspruch am Gründungstag, spätester Gründungstag) und Sonderwerten (`unbekannt`, `nicht_gefragt`). Das Ergebnis muss in der Präsentation erklärbar und mit 10 Testfällen prüfbar sein.

## Entscheidung

Das Regelwerk ist **ein** kommentierter Code-Node `Regeln anwenden` im Sub-Workflow `GN · Regelwerk`. Der Code ist in nummerierte Abschnitte gegliedert, die den Abschnitten von `05-regelwerk.md` (im Projekt-Repository) folgen. Jede Begründung, Warnung und jeder Hinweis trägt die Regel-ID. Ungültige Eingaben liefern `gueltig: false` mit lesbarer Meldung statt eines Ergebnisses.

## Alternativen

- **IF-/Switch-Nodes je Regel:** rund 30–40 Nodes, Datumsrechnung in vielen Ausdrücken verteilt, Reihenfolge nur über Verbindungen sichtbar. Bricht die Grenze von ca. 15 Nodes und ist schwerer zu prüfen.
- **KI bewertet:** ausgeschlossen (Scope: keine KI für die Bewertung).

## Folgen

- Die Regeln sind an einer Stelle lesbar und gegen die Testfälle prüfbar.
- Änderungen am Regelwerk brauchen eine Änderung im Code; dafür reicht JavaScript-Grundwissen.
- Der Sub-Workflow kann von `GN · Auswertung` und `GN · Interview` gleich genutzt werden.
