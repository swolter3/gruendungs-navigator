# ADR-008: Retrieval-Schwelle für den Quellenkorpus

Stand: 15.11.2026 · Status: von Sebastian am Stopp 3 freigegeben

## Kontext

Der Q&A-Agent nutzt die bestehende Qdrant-Instanz und darin ausschließlich die eigene Collection `gn_korpus`. `bge-m3` läuft lokal auf dem eigenen Server über Ollama; Embeddings werden nicht an einen Cloud-Dienst gesendet. Ein top-k-Treffer allein genügt nicht: Qdrant liefert auch für fachfremde Fragen den relativ ähnlichsten Chunk. Die Schwelle muss deshalb mit dem tatsächlich eingesetzten Modell `bge-m3`, der Distanz Cosine und der Collection `gn_korpus` gemessen werden.

## Messung

`poc/tests/live/retrieval_score_test.py` (im Projekt-Repository) stellte fünf beantwortbare und fünf bewusst fachfremde Fragen. Erfasst wurde jeweils der höchste Cosine-Score. Bei allen fünf positiven Fragen war der erste Treffer fachlich einschlägig.

### Positive Fragen

| Frage | Top-Score | Top-Chunk |
|---|---:|---|
| Was ist eine Sperrzeit? | 0,6371 | `ba-merkblatt-arbeitslose-6-sperrzeit` |
| Welche fachkundige Stelle kann die Stellungnahme ausstellen? | 0,6030 | `ba-gruendungszuschuss-beantragen-antworten-auf-haeufig-gestellte-fragen-zum-g` |
| Wie viele Tage Anspruch auf Arbeitslosengeld muss ich bei Aufnahme der Selbständigkeit für den Gründungszuschuss noch haben? | 0,7632 | `ba-gruendungszuschuss-beantragen-gruendungszuschuss-beantragen-auszug` |
| Wie lange und in welcher Höhe wird der Gründungszuschuss gezahlt? | 0,7388 | `sgb3-94-par-94-sgb-iii-dauer-und-hoehe-der-foerderun` |
| Was bedeutet die verkürzte Anwartschaftszeit? | 0,5537 | `sgb3-142-par-142-sgb-iii-anwartschaftszeit` |

Minimum: **0,5537** · Median: **0,6371**

### Fachfremde Fragen

| Frage | Top-Score |
|---|---:|
| Wie backe ich einen Schokoladenkuchen? | 0,3573 |
| Wie wird das Wetter morgen? | 0,3322 |
| Wer gewann die Fußball-Weltmeisterschaft 2014? | 0,2596 |
| Wie repariere ich eine Fahrradkette? | 0,3406 |
| Wie funktioniert die Photosynthese? | 0,3397 |

Maximum: **0,3573** · Median: **0,3397**

Zwischen dem kleinsten positiven und dem größten fachfremden Wert liegt eine gemessene Lücke von **0,1964**. Der rechnerische Mittelpunkt ist **0,4555**.

## Entscheidung

Die Suche lädt **top-k 4** Chunks und prüft den besten Cosine-Score gegen die freigegebene Schwelle **0,45**:

- Sie liegt innerhalb der gemessenen Lücke und nahe deren Mittelpunkt.
- Der Abstand zum höchsten fachfremden Testwert beträgt 0,0927.
- Der Abstand zum niedrigsten positiven Testwert beträgt 0,1037.
- Gegenüber einer strengeren Schwelle von 0,50 bleibt mehr Reserve für kurze oder anders formulierte, aber inhaltlich passende Nutzerfragen.
- Ein Treffer unter 0,45 führt ohne Sprachmodellaufruf zu `keine_evidenz`. Das Frontend zeigt dafür exakt den festen Text: „Dazu habe ich in meinen Quellen nichts Belastbares. Bitte fragen Sie Ihre Agentur für Arbeit oder eine Beratungsstelle.“

Die Schwelle ist eine kalibrierte Startentscheidung, kein allgemeingültiger Wert für andere Modelle, Korpora oder Distanzmetriken. Sebastian hat sie am Stopp 3 freigegeben.

## Alternativen

- **Mittelpunkt exakt als 0,4555:** messtechnisch präziser, aber Scheingenauigkeit bei nur zehn Testfragen. Verworfen zugunsten eines lesbaren Konfigurationswerts.
- **0,50:** reduziert False Positives weiter, verkleinert aber ohne gemessenen Bedarf die Reserve zum schwächsten positiven Treffer. Vorerst verworfen.
- **Keine Schwelle, nur top-k:** beantwortet auch fachfremde Fragen aus zufällig ähnlichen Chunks. Verworfen.
- **Zweites Klassifikationsmodell:** kann später zusätzliche Sicherheit bieten, erhöht jetzt aber Laufzeit, Wartung und Fehlerfläche. Für den PoC verworfen.

## Folgen

- Aufgabe 2.7 muss die Entscheidung als deterministische IF-Regel vor dem Q&A-Modell umsetzen.
- Änderungen an Embedding-Modell, Chunking, Korpus oder Distanz erfordern eine neue Messung.
- Die Stichprobe ist klein. Weitere echte Nutzerformulierungen sollen nach dem PoC als Regressionstest ergänzt werden.
