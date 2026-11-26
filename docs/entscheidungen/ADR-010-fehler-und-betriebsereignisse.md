# ADR-010: Fehler- und Ereignisweg, Datenschutz und Mattermost-Alarm

Stand: 16.11.2026, ergänzt 18.11.2026 (Mail-Fallback bei Mattermost-Ausfall) · Status: gebaut, offline und live getestet; live und auf main seit 16.11.2026 (Commit 5bfe4b9; Plan `arbeit/spec/08-plan-security-ops.md` (im Projekt-Repository), Stufe 3, Nachweis `../live-nachweis-stufe5.md`) · Freigabe Sebastian: erteilt (Smoketest und Merge 16.11.2026)

## Kontext

Technische Fehler der GN-Workflows bleiben bisher stumm. Das Q&A wandelt Qdrant- und Modellfehler bewusst in den Status `fehler` um; das Interview fängt Modellfehler mit festen Fragen ab. Der Guard (ADR-009) liefert `blockiert` und `fehler`. Ein n8n Error Workflow sieht solche behandelten Zweige nicht, sondern nur unbehandelte Abbrüche. Gleichzeitig dürfen Nutzereingaben, Modellantworten, Quellenauszüge, Fehlermeldungen und Payloads weder in Ereignisse noch nach Mattermost gelangen.

## Entscheidung

1. **Ein Ereignisweg:** `GN · Betriebsereignis` ist der einzige Transport- und Speicherpfad für technische Ereignisse. Sein Eingang besteht fest aus `ereignis`, `workflow`, `execution_id`, `zeitpunkt`, `node`, `fehlerklasse` und `alarm`. Andere Felder verwirft der Trigger. Gespeichert wird das bereinigte Ereignis als Ausführung dieses Workflows. Er ist deshalb der einzige GN-Workflow, der auch erfolgreiche Läufe speichert (`saveDataSuccessExecution: all`).
2. **Unbehandelte Fehler:** `GN · Fehler` beginnt mit einem Error Trigger. Er übernimmt nur `workflow.name` (ersatzweise `workflow.id`), `execution.id`, `execution.lastNodeExecuted` und `execution.error.name` als `workflow_error` mit `alarm: true` und ruft `GN · Betriebsereignis` auf. `error.message`, Stacktrace, Payload und Daten werden nie gelesen.
3. **Behandelte Fehler:** Aus dem bestehenden Fehlerzweig geht parallel ein Aufruf an `GN · Betriebsereignis`, mit festem `ereignis` und fester `fehlerklasse`. `node` ist `$prevNode.name`, `workflow`, `execution_id` und `zeitpunkt` kommen aus `$workflow`, `$execution` und `$now`.

   | Ereignis | Quelle | alarm |
   |---|---|---|
   | `guard_blocked` | Interview und Frage: `Guard-Ergebnis` = blockiert | false |
   | `guard_error` | Interview und Frage: `Guard-Ergebnis` = fehler oder Fehlerausgang von `Guard prüfen` | true |
   | `qdrant_error` | Frage: Fehlerausgang von `Passende Quellen suchen`, `Suche erfolgreich?` = nein | true |
   | `model_error` | Frage: Fehlerausgang von `Antwort formulieren (KI)` und `Quellen prüfen`; Interview: Fehler-Item aus `Antwort auslesen (KI)` oder `Frage formulieren (KI)` (je ein paralleler IF) | true |

   `abgelehnt`, `keine_evidenz` und ungültige Eingaben (HTTP 400) sind fachliche Ergebnisse und erzeugen kein Ereignis.
4. **Nicht blockierend:** Jeder Ereignisaufruf in einem Webhook-Workflow ist ein Blatt neben dem Antwortpfad (`waitForSubWorkflow: false`, `onError: continueRegularOutput`). Fehlt der Ereignis-Workflow oder fällt er aus, bleibt die Nutzerantwort gleich. Bestehende Nodes sind unverändert; nur Verbindungen sind ergänzt.
5. **Alarm:** Nur bei `alarm` gleich Boolean `true` sendet `Mattermost melden` per HTTP Request `POST https://<mattermost-adresse>/api/v4/posts` eine Meldung. Die Authentifizierung läuft wie in der vorhandenen Referenzinstallation als `predefinedCredentialType` mit `mattermostApi`, Credential `Mattermost account`. Ziel ist der Kanal Home (`<channel-id>`). Die Nachricht enthält nur Workflow, Fehlerklasse, Node, Zeitpunkt und Execution-ID. `guard_blocked` wird nie gemeldet.

   **Fallback (18.11.2026):** `Mattermost melden` steht auf „Continue (using error output)“. Schlägt der Aufruf fehl (Server nicht erreichbar, Zeitüberschreitung, falsche URL oder Anmeldung), führt der Fehlerausgang über `Fallback bereinigen` zu `Send an Email`. Die Mail trägt den festen Satz „Mattermost-Alarm konnte nicht zugestellt werden“ sowie Workflow, Fehlerklasse, Node, Zeitpunkt und Execution-ID, jeweils aus dem angenommenen Ereignis (`$('Ereignis annehmen')`). `Fallback bereinigen` reicht keine Eingangsfelder durch; die Fehlermeldung des Mattermost-Servers kommt nie in die Mail. `Send an Email` fängt eigene Fehler lokal ab (`continueRegularOutput`). Der Fallback ist nur hinter `alarm = true` erreichbar.
6. **Keine Rekursion:** `Mattermost melden` und der Ereignisaufruf in `GN · Fehler` fangen Fehler lokal ab. `Alarm?` leitet einen Typfehler in einen leeren Ausgang. `GN · Betriebsereignis` ruft keinen Workflow auf, `GN · Fehler` nicht sich selbst. `GN · Fehler` und `GN · Betriebsereignis` bekommen deshalb keinen Error Workflow zugewiesen.
7. **Speicherregeln (Stufe 4):** Alle GN-Workflows: Zeitzone `Europe/Berlin`, fehlgeschlagene und manuelle Läufe speichern, keinen Fortschritt je Node. Erfolgreiche Läufe speichert nur `GN · Betriebsereignis`. `GN · Fehler` speichert sie bewusst nicht: Der Eingang des Error Triggers enthält `error.message` und Stacktrace, also möglicherweise Nutzer- oder Modelltext. Das bereinigte Ereignis liegt in `GN · Betriebsereignis`.
8. **Keine neuen Code-Nodes:** Mapping und Bereinigung laufen nur über Execute-Workflow-Felder, IF, Error Trigger und HTTP Request.

## Alternativen

- **Nur n8n Error Workflow:** Behandelte Zweige (Guard, Qdrant, Modell) blieben unsichtbar. Verworfen.
- **Fehlerobjekt oder Payload weitergeben:** `error.message` und Daten können Nutzertext oder Modellausgabe enthalten. Verworfen.
- **Mattermost direkt aus jedem Workflow:** mehrere Stellen mit Credential und Format, keine zentrale Alarmregel. Verworfen.
- **Auf das Ereignis warten:** Ein Observability-Ausfall würde Nutzerantworten verzögern oder abbrechen. Verworfen.
- **OpenTelemetry/Collector:** für den PoC ausdrücklich ausgeschlossen (Plan Abschnitt 6).

## Folgen und Grenzen

- Ereignisse sind nur so lange vorhanden, wie n8n Ausführungen aufbewahrt (globales Pruning unverändert: 14 Tage bzw. 10.000 Ausführungen). Eine eigene Ereignistabelle gibt es nicht.
- Fehlgeschlagene Läufe von Interview und Frage enthalten weiter den Nutzertext. Das ist für die Fehlersuche nötig; im PoC gibt es nur synthetische Testdaten.
- `fehlerklasse` ist bei behandelten Fehlern fest benannt, bei `workflow_error` der n8n-Fehlername (`error.name`), sonst `unbekannt`.
- Ein Mattermost-Ausfall bleibt nicht still: Das Ereignis ist gespeichert und der Fallback sendet eine bereinigte Mail. Fallen Mattermost und Mail gleichzeitig aus, bleibt nur das gespeicherte Ereignis (Ausführung von `GN · Betriebsereignis`) ohne Meldung; einen dritten Weg gibt es nicht.
- Im Repo sind die `workflowId`-Felder leer und nur über `cachedResultName` benannt, die Credential ist nur als Name referenziert. Live sind IDs und Credential eingesetzt (`docs/belege/live-nachweis-fehlerwege.md`). Beim Mail-Fallback gilt dasselbe: Im Export steht die Credential `SMTP account` und die Platzhalteradresse `betrieb@example.invalid`; live sind eigene SMTP-Credential und Adresse eingesetzt. Wer den Export einspielt, muss beides ersetzen, sonst schlägt die Mail still fehl. Auch der Error Workflow fehlt im Export, weil `settings.errorWorkflow` eine instanzspezifische ID braucht; die Zuweisung steht in `docs/capstone/2-build/live-einstellungen-stufe4.md` (im Projekt-Repository).
- Tests: `tests/offline/workflow_vertrag_test.py` (W1–W4; W4 prüft den Mail-Fallback: Fehlerausgang, nur Whitelist-Felder, keine echte Adresse im Export).
- **Live belegt (18.11.2026):** Mattermost-Ausfall (absichtlich falsche URL) bei einem `guard_error` mit `alarm = true`: Execution 5621 läuft über Mattermost-Fehlerausgang, `Fallback bereinigen` bis `Send an Email` ohne Fehler, die Mail kam im Postfach an (von Sebastian bestätigt). Nach Rückbau der URL meldet Mattermost wieder normal (Ausführungen 5624 bis 5636). Einzelheiten: `../live-nachweis-stufe5.md`.
- **Live belegt (16.11.2026):** `execution.error.name` ist im Error-Trigger-Payload gefüllt (z. B. `NodeOperationError`), `fehlerklasse` fällt dort also nicht auf `unbekannt` zurück.
- **Live belegt (16.11.2026):** `node = $prevNode.name` liefert bei behandelten Ereignissen den verzweigenden Node (z. B. „Guard-Ergebnis“, „Suche erfolgreich?“), nicht den ursprünglichen Fehlerknoten. Für die Rückverfolgung reicht das zusammen mit der Execution-ID.
