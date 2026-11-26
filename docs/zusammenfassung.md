# Gründungs-Navigator

**Projektzusammenfassung · IHK / Capstone · Stand 23.11.2026**  
Sebastian Wolter und Marcel Jahn (Gruppe Gruppe 2)

## Das Projekt in vier Sätzen

1. **Für wen:** für Menschen mit Arbeitslosengeld I, die sich hauptberuflich selbstständig machen und dafür den Gründungszuschuss der Agentur für Arbeit beantragen wollen.
2. **Das Problem:** Viele wissen nicht, ob sie den Zuschuss überhaupt bekommen können, und schreiben trotzdem schon einen Businessplan. Wer nicht infrage kommt, hat diese Arbeit umsonst gemacht.
3. **Die Lösung:** Ein Chat-Assistent fragt die Voraussetzungen der Reihe nach ab. Die KI versteht frei formulierte Antworten und erklärt Begriffe. Ob jemand infrage kommt, entscheiden feste Regeln ohne KI – nachvollziehbar und jedes Mal gleich.
4. **Was er bewusst nicht tut:** keine Förderzusage, keine Rechtsberatung, kein Antrag, kein Businessplan, keine Prüfung anderer Förderungen.

## Das konkrete Problem

Die Regeln zum Gründungszuschuss stehen verteilt auf mehreren Seiten und Merkblättern. Ob man infrage kommt, klärt sich oft erst im Beratungsgespräch – dann ist der Businessplan womöglich schon geschrieben. Dazu kommen Fehler, die den Zuschuss ganz kosten können, zum Beispiel: Man gründet, bevor der Antrag gestellt ist, oder am Gründungstag bleiben weniger als 150 Tage Arbeitslosengeld übrig. Auch die Beratung verliert Zeit: Beraterinnen und Berater fragen im Erstgespräch dieselben Voraussetzungen ab und sprechen mit Menschen, die gar nicht infrage kommen.

## So läuft die Anwendung ab

| Schritt | Für die Person |
| --- | --- |
| 1. Ausgangslage | Angeben, ob sie Arbeitslosengeld I, Bürgergeld oder keine Leistung bekommt. |
| 2. Fragen | Im Chat antworten, eine vorgegebene Antwort anklicken oder das Formular ausfüllen. |
| 3. Prüfen | Die Angaben ansehen und bei Bedarf korrigieren. |
| 4. Mitnehmen | Ergebnis mit Begründung und nächsten Schritten ausdrucken oder als PDF speichern und zur Beratung mitbringen. |

## Was das Ergebnis bedeutet

Es gibt vier mögliche Ergebnisse: **formal erfüllt** (nach den Angaben sind die Voraussetzungen erfüllt; das ist keine Zusage), **unklar** (eine Angabe fehlt oder muss geklärt werden), **ausgeschlossen** (eine Voraussetzung ist nicht erfüllt) und **Jobcenter zuständig** (bei Bürgergeld; andere Förderungen wie das Einstiegsgeld prüft die Anwendung nicht). Jedes Ergebnis nennt die Gründe und die nächsten Schritte. Die Entscheidung trifft immer die Agentur für Arbeit.

## Gebauter Stand

Die Anwendung läuft im Browser; dahinter arbeiten sieben Abläufe im Automatisierungswerkzeug n8n. Frei geschriebene Antworten liest ein Sprachmodell aus; angeklickte Antworten übernimmt die Anwendung direkt, ohne KI. Fester Code bestimmt die Reihenfolge der Fragen und berechnet das Ergebnis. Fragen zu Begriffen beantwortet ein eigener Teil aus ausgewählten amtlichen Quellen; er ändert nie die Angaben. Ein Schutzfilter prüft jede Eingabe auf Manipulationsversuche, bevor die KI sie sieht. Bei technischen Fehlern geht ein Alarm an den Betrieb, ohne die Texte der Nutzer.

## Wichtige Entscheidungen

- **Feste Regeln entscheiden, die KI liest nur aus.** Verworfen: Die KI bewertet die Voraussetzungen selbst. Grund: Das Ergebnis muss bei gleichen Angaben immer gleich und mit Regelnummer begründbar sein.
- **Cloud-Modell statt lokalem Modell.** Verworfen: ein lokales Modell, das die Daten im eigenen Netz hält. Grund: Im Test erkannte es 78 % statt 91 % der Angaben (45 bzw. 53 von 58) und brauchte für zehn Gespräche 767 statt 102 Sekunden. Der Chat weist auf die Cloud-KI hin.
- **Gespräch statt nur Formular.** Verworfen: ein reines Formular. Das Formular funktionierte in den technischen Tests; ob der Chat Menschen ohne Vorwissen besser unterstützt, wurde noch nicht mit Nutzern geprüft. Das Formular bleibt als Ausweg in der Anwendung.

## Testergebnisse

Getestet wurde mit zehn erfundenen Beispielfällen, die als echtes Gespräch gegen das System laufen. Ein Fall ist ein Manipulationsversuch und endet absichtlich ohne Ergebnis; deshalb zählen beim Ergebnis 9 Fälle. Über alle zehn Gespräche sind 58 Angaben zu erkennen.

| Was geprüft wurde | Ergebnis |
| --- | --- |
| Wichtigster Sicherheitspunkt | In keinem Testlauf wurde jemand, der nicht infrage kommt, als „formal erfüllt“ eingestuft. |
| Nach der Fehlerbehebung | 9 von 9 Ergebnissen und 58 von 58 Angaben richtig. |
| Aktueller Stand der Anwendung (17.11.2026) | 8 von 9 Ergebnissen und 54 von 58 Angaben richtig. In einem Fall verstand die KI eine Antwort einmal nicht; im Nachtest klappte es. Ein falsches Ergebnis gab es nicht. |
| Angeklickte Antworten | Alle automatischen Prüfungen bestanden; ein kompletter Durchlauf mit zehn angeklickten Antworten kam zum richtigen Ergebnis. |

**Nicht vollständig gelöst:** Das Auslesen frei geschriebener Antworten schwankt; im letzten Lauf verstand die KI eine Antwort einmal nicht. Die Person sieht das in der Übersicht und kann es korrigieren, aber es bleibt eine Grenze. Alle Fälle sind erfunden; mit echten Nutzern wurde noch nicht getestet. Die KI antwortet nicht jedes Mal gleich, deshalb sind einzelne Läufe ein Hinweis, kein Beweis.

## Nutzen im angenommenen Einsatz

Angenommen ist eine regionale IHK-Gründungsberatung mit **40 Interessenten im Monat**. Das System spart Beraterzeit: Das Abfragen der Voraussetzungen fällt weg, und Gespräche mit Menschen, die nicht infrage kommen, entfallen ganz. Das ergibt rund 130 Beraterstunden oder **6.660 € im Jahr**. Dem stehen **3.580 € einmalig** und **3.545 € im Jahr** an Kosten gegenüber. Im ersten Jahr bleibt deshalb ein kleines Minus (**−7 %**), danach ein deutliches Plus (**+88 % im Jahr**). Die laufenden Kosten sind ab etwa **21 Interessenten im Monat** gedeckt. Alle Zahlen sind Annahmen, keine Messungen. Gesparte Zeit ist nur dann Geld wert, wenn die Beratung sie für weitere Gründerinnen und Gründer nutzt.

## Vor einem Einsatz mit echten Menschen

- Fachleute prüfen Regeln und Quellen; Datenschutz und die Einstufung nach der europäischen KI-Verordnung werden geklärt.
- Probebetrieb über drei Monate: Die Leitung der Beratung gibt ihn frei, die Beraterinnen und Berater werden eingewiesen. Sie prüfen alle abgewiesenen Fälle, deren Nutzer zugestimmt haben. Wird mehr als ein Interessent zu Unrecht abgewiesen, wird gestoppt und nachgebessert.
- Mögliche spätere Erweiterungen: Hilfe beim Businessplan, Antragsunterlagen, freiwilliger Kontakt zu einer Beraterin oder einem Berater. Das heutige System kann das nicht.

**Belege im Projekt:** [Scope](belege/scope.md) und Regelwerk (im Projekt-Repository) · [Architektur](architektur.md) und [Run-Anleitung](anleitung.md) · [Evaluationsbericht](testbericht.md) und [Testprotokoll direkte Antworten](belege/testprotokoll-antwortweg.md) · [Business Case](business-case.md) · [DSGVO-Inventar](governance/datenschutz.md) und [Responsible-AI-Checkliste](governance/responsible-ai.md)
