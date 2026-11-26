# ADR-005: Sprachmodell Gemini Flash Lite (OpenRouter) statt Ollama gemma4

Stand: 14.11.2026 · Status: angenommen (Entscheidung Sebastian) · weicht von `00-bauauftrag.md` (im Projekt-Repository) Abschnitt 2 ab (dort: Ollama `gemma4:latest`, keine Cloud-Dienste)

## Kontext

Mit `gemma4:latest` auf dem eigenen Server dauerte ein Gesprächsschritt 10–30 Sekunden (zwei Modellaufrufe). Im einzigen Live-Lauf waren 6 von 10 Fällen bestanden. Hauptfehler waren erfundene Werte (F1) und ungültige Ausgaben bei längeren Antworten (F2). Das Testen dauerte rund 15 Minuten je Durchlauf.

## Entscheidung

Beide KI-Nodes (`Antwort auslesen (KI)`, `Frage formulieren (KI)`) nutzen das `OpenRouter Chat Model` mit `google/gemini-3.1-flash-lite`. Der Ollama-Node bleibt im Workflow, ist aber nicht verbunden.

## Alternativen

- **gemma4 behalten:** lokal, nichts verlässt den Rechner, aber langsam und fehleranfällig.
- **anderes lokales Modell:** nicht untersucht.

## Folgen

- Schneller. Auslesequalität: Lauf 2 mit Gemini ergab Fälle bestanden 9/10 gegenüber 6/10 mit gemma4 (ein Lauf je Modell, Details im Testprotokoll). Der Vergleich ist nicht sauber: Zwischen den Läufen wurden auch Fix F1 und Fragetexte geändert.
- **Datenschutz:** Nutzertext geht an OpenRouter und an den Modellanbieter. Für den PoC mit synthetischen Testdaten vertretbar. Der Satz „Nichts wird gespeichert“ auf der Chat-Seite stimmte nach dem Modellwechsel nicht mehr und wurde am 14.11.2026 durch einen Hinweis auf Cloud-KI und n8n-Protokollierung ersetzt. Der Satz „nichts geht in die Cloud“ im Bauauftrag gilt nicht mehr. Für echten Betrieb: lokales Modell oder Auftragsverarbeitung klären.
- Der Fehlerpfad „KI nicht erreichbar“ hängt jetzt am Cloud-Dienst und am API-Key.
