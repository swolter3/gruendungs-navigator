# Befundliste und Optimierungsgrenze

Stand: 16.11.2026 · Entscheidung Sebastian (16.11.2026): Optimiert wird nur nach dieser Liste, in **einer** Fix-Runde mit höchstens den zwei Punkten „beheben“. Danach Freeze und ein Gesamtlauf mit allen 10 Fällen. Neue Befunde kommen nur hier hinein.

**Kriterium „beheben“:** Der Befund verletzt Scope oder Vertrauen oder lässt den Nutzer ohne Ausweg **und** die Lösung ist deterministisch (Code, nicht Prompt) **und** der Aufwand ist klein. Sonst: bekannte Grenze, dokumentiert (Kapitel 5/6).

| ID | Befund | Quelle | Entscheidung | Stand |
|---|---|---|---|---|
| B1 | Interview nennt eine konkrete Adresse (Scope-Verstoß) | Smoketest 16.11. | beheben (ein enges Muster in der Bot-Nachricht-Prüfung, fester Ersatztext) | behoben 16.11. (a6de8c5, live, Lauf 4) |
| B2 | „Nein. ALG i“ wird nicht übernommen, die Zusammenfassung wiederholt sich (Sackgasse) | Smoketest 16.11., ähnlich F5/T09 | beheben, klein (Zähler: nach der zweiten Ablehnung Weg über das Formular zeigen) | behoben 16.11. (a6de8c5, live, Lauf 4) |
| B3 | Formularänderung wird im Chat nicht direkt übernommen | Smoketest 16.11. | bekannte Grenze (Verbesserung, kein Fehler) | dokumentiert |
| B4 | T02: KI übernimmt V4 = nein unausgesprochen | Lauf 2 | behoben (Commit 2ff6dec, live, T02 einzeln bestanden) | erledigt |
| B5 | Auslese-Fehler bei längeren oder gemischten Antworten (F2) | Lauf 1 | bekannte Grenze | dokumentiert |
| B6 | Formulierte Nachricht gibt falsch wieder, was verstanden wurde (F4) | Lauf 1 | bekannte Grenze | dokumentiert |
| B7 | Korrektur eines erkannten Felds als Chat-Text wird ignoriert (F5) | Lauf 1, T09 | bekannte Grenze, B2 mildert den Folgeschaden; seit 17.11. Korrektur mit dem Stift in der Seitenbox (ADR-011, UI-Test K in `docs/belege/testprotokoll-oberflaeche.md`) | dokumentiert |
| B8 | Bot-Nachrichten lang, Antwortzeit (F6) | Lauf 1 | bekannte Grenze | dokumentiert |
| B9 | Kein Zähler bei KI-Ausfall, Endlosschleife | Lauf 3 | bekannte Grenze | dokumentiert |
| B10 | Pflegbarkeit (Texte und Logik vermischt), Mehrsprachigkeit | arbeit/spec/06 | bekannte Grenze, Produktgedanke | dokumentiert |

**Freeze:** Nach Lauf 4 (16.11.2026) keine ungeplanten Workflow-Änderungen. Freigegebene Ausnahme (17.11.): zusätzlicher deterministischer Antwortweg in GN · Interview (ADR-012), separat getestet; Regelwerk, Guard und Q&A unverändert. Neue Befunde werden hier eingetragen und als Grenze dokumentiert. Ausnahme Oberfläche (Entscheidung Sebastian 17.11.2026): `app/` wurde einmal erneuert (ADR-011), die Browser-Tests liefen erneut (`docs/belege/testprotokoll-oberflaeche.md`).

**Freitext-Regression nach ADR-012:** 9/10 im Gesamtlauf; T03 übernahm „Onlineshop“ in der Eröffnung einmal nicht als Tätigkeit, weshalb das starre Testskript danach unpassende Antworten gab. T03 im separaten Nachtest bestanden. Beide Läufe sind unverändert aufbewahrt; siehe `docs/belege/testprotokoll-antwortweg.md`.
