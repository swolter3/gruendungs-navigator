# Run-Anleitung

Diese Anleitung startet den Gründungs-Navigator in einer eigenen n8n-Umgebung. Sie verwendet die sieben Workflow-Exporte und die Korpusquellen aus diesem Paket. Zugangsdaten sind nicht enthalten. Alle relativen Pfade und Befehle gehen vom Repository-Hauptverzeichnis aus.

Die Exporte stammen aus der laufenden Projektinstanz. Der manuelle Einzelimport in eine fremde n8n-Instanz wurde nicht separat getestet.

## Voraussetzungen

- n8n mit den LangChain-Nodes für OpenRouter, Ollama und Qdrant
- OpenRouter-Zugang für `google/gemini-3.1-flash-lite`
- Ollama mit `bge-m3:latest` für die lokalen Embeddings
- Qdrant für die Collection `gn_korpus`
- Ollaya mit `winnow:e4b` unter `http://host.docker.internal:11435`
- Mattermost und SMTP für den vollständigen Betriebsalarm-Workflow

## 1. Korpus aufbauen

Das Skript liest ausschließlich die Quellen unter `korpus/quellen/` und schreibt die Collection `gn_korpus`.

```bash
cd korpus
GN_QDRANT_URL=http://DEIN-QDRANT:6333 \
GN_OLLAMA_URL=http://DEIN-OLLAMA:11434 \
python3 ingest.py ingest
```

Falls Qdrant einen API-Schlüssel verlangt, zusätzlich `GN_QDRANT_API_KEY` setzen. Mit `python3 ingest.py dry-run` lässt sich die Aufteilung der Quellen vorab ohne Schreibzugriff prüfen.

## 2. Workflows importieren

In n8n zuerst diese vier Basis-Workflows importieren:

1. `workflow/gn-regelwerk.json`
2. `workflow/gn-betriebsereignis.json`
3. `workflow/gn-fehler.json`
4. `workflow/gn-guard.json`

Danach importieren:

5. `workflow/gn-auswertung.json`
6. `workflow/gn-frage.json`
7. `workflow/gn-interview.json`

## 3. Verbindungen und Zugangsdaten setzen

Importierte Sub-Workflows erhalten in jeder n8n-Instanz neue IDs. Deshalb die folgenden Nodes einmal neu zuordnen:

| Workflow | Node | Auswahl oder Konfiguration |
|---|---|---|
| GN · Auswertung | Regelwerk ausführen | GN · Regelwerk |
| GN · Interview | Guard prüfen | GN · Guard |
| GN · Frage | Guard prüfen | GN · Guard |
| GN · Interview, GN · Frage und GN · Fehler | alle Nodes „Ereignis …“ bzw. „Ereignis melden“ | GN · Betriebsereignis |
| GN · Interview | OpenRouter Chat Model1 | eigene OpenRouter-Credential |
| GN · Frage | OpenRouter Chat Model | eigene OpenRouter-Credential |
| GN · Frage | Embeddings bge-m3 | eigene Ollama-Credential |
| GN · Frage | Passende Quellen suchen | eigene Qdrant-Credential; Collection `gn_korpus` |

In **GN · Betriebsereignis**:

- Beim Node **Mattermost melden** die eigene Mattermost-Credential auswählen sowie Serveradresse und Channel-ID ersetzen.
- Beim Node **Send an Email** die eigene SMTP-Credential auswählen und Absender sowie Empfänger statt `betrieb@example.invalid` eintragen.

In **GN · Guard** muss der Node **Ollaya prüfen** den lokalen Dienst unter `http://host.docker.internal:11435/v1/systemone` erreichen. Der Export erwartet dort das Modell `winnow:e4b`.

Der ungenutzte Node **Sprachmodell gemma4** in GN · Interview kann gelöscht werden.

## 4. Fehlerweg und Aktivierung

GN · Fehler in den Workflow-Einstellungen als Error Workflow für GN · Interview, GN · Frage, GN · Auswertung, GN · Regelwerk und GN · Guard auswählen. Danach alle sieben Workflows aktivieren.

## 5. Frontend öffnen

Läuft n8n auf demselben Rechner, genügt:

```text
app/1-start.html
```

Bei einer anderen n8n-Adresse:

```text
app/1-start.html?n8n=http://DEIN-N8N:5678/webhook
```

Für reproduzierbare Tests lässt sich der Stichtag ergänzen:

```text
app/1-start.html?stichtag=2026-11-13&n8n=http://DEIN-N8N:5678/webhook
```

## 6. Funktion prüfen

Einen Dialog im Frontend durchführen und danach die Zusammenfassung bestätigen. Als reproduzierbarer Beispielverlauf eignet sich Testfall T03 aus `arbeit/spec/02-testfaelle.md` (im Projekt-Repository).

Die vollständigen automatisierten Prüfungen stehen unter `poc/tests/` (im Projekt-Repository); Ergebnisse und bekannte Abweichungen sind im [Testprotokoll](belege/testprotokoll.md) dokumentiert.
