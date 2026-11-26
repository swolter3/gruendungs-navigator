# Architektur – gebauter Stand

Grundfassung vom 16.11.2026, ergänzt bis 19.11.2026 · n8n auf dem eigenen n8n-Server · Sprachmodell `google/gemini-3.1-flash-lite` über OpenRouter (Cloud, seit 14.11.2026; vorher Ollama `gemma4:latest`, siehe ADR-005) · Such-Embeddings lokal mit Ollama `bge-m3`

## Systemübersichten

- **IST V2 (Repo-/Exportstand 19.11.2026):** `systemuebersicht-ist-v2.svg` (im Projekt-Repository) · [PNG](schaubilder/systemuebersicht.png) — Übersicht des gebauten Stands einschließlich direkter Antworten und Mail-Fallback. Die Live-Instanz wurde für diese Grafik am 19.11. nicht erneut geprüft.
- **IST V1 (16.11.2026):** `systemuebersicht-ist.svg` (im Projekt-Repository) · PNG (im Projekt-Repository) — frühere Übersicht vor diesen Erweiterungen.
- **Vision:** `systemuebersicht-vision.svg` (im Projekt-Repository) · PNG (im Projekt-Repository) — frühe, nicht beschlossene Produktvision aus `arbeit/spec/06-offene-punkte.md` (im Projekt-Repository); nicht als gebauter Umfang lesen.

Die Übersichtsgrafiken zeigen die Ebenen und Verantwortungsgrenzen. Das erste Mermaid-Diagramm unten zeigt den ursprünglichen Freitext-Kernablauf; die später ergänzten Pfade für direkte Antworten, Guard, Rückfragen und Betriebsereignisse stehen in den nachfolgenden Abschnitten. Die IST-V2-Grafik fasst sie zusammen.

```mermaid
flowchart LR
  subgraph Browser["Browser (Gesprächs- und Q&A-Stand in sessionStorage)"]
    S1[1-start.html<br/>Chat + Übersicht der erfassten Angaben]
    S2[2-pruefen.html<br/>Bestätigen / Formular]
    S3[3-ergebnis.html<br/>Ergebnis]
  end

  subgraph WI["GN · Interview (Webhook POST /gn/interview)"]
    A1[Nachricht annehmen] --> A2[Anfrage vorbereiten<br/>max. 1000 Zeichen]
    A2 --> K1[Antwort auslesen KI<br/>+ Werteliste erzwingen]
    K1 --> C1[[Nächstes Feld bestimmen<br/>Code, ADR-002]]
    C1 --> I1{KI formulieren?}
    I1 -->|ja| K2[Frage formulieren KI]
    I1 -->|nein: Ende / Fehler| C2
    K2 --> C2[[Bot-Nachricht prüfen<br/>Code, ADR-004]]
    C2 --> A3[Antwort senden]
    M[(Sprachmodell<br/>Gemini Flash Lite, OpenRouter)] -.-> K1
    M -.-> K2
  end

  subgraph WA["GN · Auswertung (Webhook POST /gn/auswertung)"]
    B1[Felder empfangen] --> B2[Anfrage übernehmen] --> B3[Regelwerk ausführen]
    B3 --> B4{Eingabe gültig?}
    B4 -->|ja| B5[Ergebnis senden 200]
    B4 -->|nein| B6[Fehler senden 400]
  end

  subgraph WR["GN · Regelwerk (Sub-Workflow)"]
    R1[Felder annehmen] --> R2[[Regeln anwenden<br/>Code, ADR-001]]
  end

  S1 -->|voller Gesprächsstand| A1
  A3 -->|Bot-Nachricht + Felder| S1
  S1 -->|Ja, Ergebnis anzeigen| B1
  S1 -->|Im Formular ändern| S2
  S2 -->|bestätigte Felder| B1
  B3 --> R1
  B5 --> S3
```

| Komponente | Aufgabe (ein Satz) | Art |
|---|---|---|
| Frontend | Drei Seiten: Chat mit der Live-Übersicht „Das haben wir verstanden“, Formular zum Prüfen der Angaben und Ergebnisseite. | eigener Code (HTML/CSS, `app/app.js`), ADR-003 |
| GN · Interview | Nimmt eine Chat-Nachricht an und gibt die nächste Bot-Nachricht und die aktualisierten Felder zurück. | n8n-Workflow, Webhook; Kern 10 Nodes, dazu Guard und Ereignisse (siehe unten) |
| Antwort auslesen (KI) | Übersetzt die Nutzerantwort in erlaubte Feldwerte. | n8n AI Agent + OpenRouter Chat Model + Structured Output Parser |
| Nächstes Feld bestimmen | Prüft die KI-Werte (Werteliste, V9-Sperre, „unbekannt“ nur fürs gefragte Feld, Widerspruch bei zwei Leistungen) und bestimmt nach fester Reihenfolge und Ende-Regeln, was als Nächstes gefragt wird. | Code-Node (ADR-002) |
| Frage formulieren (KI) | Formuliert die vorgegebene Frage freundlich und kurz. | n8n Basic LLM Chain + OpenRouter Chat Model |
| Bot-Nachricht prüfen | Ersetzt eine formulierte Nachricht mit Zusage, ohne genau eine Frage, mit Name oder Gesundheitsdaten durch die feste Frage. | Code-Node (ADR-004) |
| GN · Auswertung | Nimmt die bestätigten Felder an und liefert das Ergebnis oder HTTP 400. | n8n-Workflow, Webhook, 6 Nodes |
| GN · Regelwerk | Berechnet aus Feldern und Stichtag Zuständigkeit, Status, Warnungen, Fahrplan und Begründungen. | Sub-Workflow, Code-Node (ADR-001) |

Abweichungen vom Diagramm im Bauauftrag:

- Das Interview ruft das Regelwerk **nicht** auf. Die Ende-Regeln (zum Beispiel Restanspruch < 150) rechnet `Nächstes Feld bestimmen` selbst, weil dafür nur zwei Felder nötig sind. Das Regelwerk läuft erst nach der Bestätigung durch den Nutzer.
- Hinzugekommen sind `KI formulieren?` (IF) und `Bot-Nachricht prüfen` (ADR-004).

## Anklickbare Fachbegriffe: feste Erklärungen ohne KI

Stand: 15.11.2026 · ADR-006 · Plan `arbeit/spec/07-plan-qa-agent.md` (im Projekt-Repository). Erklärungen entstehen nur im Browser. Es gibt keinen neuen Workflow, keinen KI-Aufruf und keine neue Anfrage an n8n.

```mermaid
flowchart LR
  subgraph Browser["Browser, Seite 1-start.html"]
    APP["app.js<br/>Gespräch, Seitenbox"]
    QA["qa.js<br/>Begriffe erkennen, Erklärung zeigen"]
    BG["begriffe.js<br/>feste Texte mit Quelle"]
    ST[("gn_stand<br/>Gesprächsstand")]
    GQ[("gn_qa<br/>nur Erklärungen")]
  end
  APP -->|"Hook nachRender (liest nur)"| QA
  QA --> BG
  QA <--> GQ
  APP <--> ST
  APP -->|"POST /gn/interview<br/>nur Inhalt von gn_stand"| WI["GN · Interview<br/>(unverändert)"]
  WI --> APP
```

Was die Trennung sichert: `app/qa.js` liest `stand.nachrichten` und `stand.fertig`, schreibt aber nie in `gn_stand`. Die Anfrage an `/gn/interview` wird nur aus `gn_stand` gebaut und enthält deshalb nie einen Erklärtext. Die Seitenbox „Das haben wir verstanden“ ändert sich nur durch das Interview oder eine Stift-Korrektur des Nutzers (`herkunft: "nutzer"`, wie auf der Formularseite), nie durch Erklärungen oder Rückfragen (ADR-011).

| Komponente | Aufgabe (ein Satz) | Art |
|---|---|---|
| `app/begriffe.js` | Hält die 8 Begriffe mit Wortformen, Erklärtext, Quelle und Prüfflagge. | feste Daten (JavaScript), keine KI |
| `app/qa.js` | Zeigt unter jeder Interview-Frage Hilfe-Buttons, klappt die feste Erklärung an der Frage auf und steuert den Fragemodus („Eigene Frage stellen“ unter der aktuellen Frage). | eigener Code, ADR-006, ADR-011 |
| `gn_qa` (sessionStorage) | Merkt sich offene Erklärungen, Rückfragen und Korrekturhinweise und ihre Stelle im Verlauf. | Browser-Speicher, nur dieser Tab |
| `app/theme.js` | Farbmodus System / Hell / Dunkel, Wahl im `localStorage` (`gn_theme`). | eigener Code, ADR-011 |

## Freie Rückfragen: KI-Antworten mit Quellensuche (RAG)

`GN · Frage` ist vollständig von Interview, Regelwerk und Auswertung getrennt. Das Frontend sendet nur die einzelne Frage und die ID des aktuellen Interviewfelds. Q&A-Nachrichten und Zähler liegen ausschließlich in `gn_qa`; `gn_stand` bleibt unverändert.

```mermaid
flowchart LR
  subgraph B["Browser · 1-start.html"]
    F["Fragemodus in qa.js<br/>höchstens 3 Fragen je Interview-Schritt"]
    GQ[("gn_qa")]
    GS[("gn_stand")]
    F <--> GQ
  end

  F -->|"POST /gn/frage<br/>{frage, feld}"| W
  subgraph W["GN · Frage · eigener n8n-Workflow"]
    E["Eingabe übernehmen<br/>1–500 Zeichen, v1–v12"] --> VS["Qdrant-Suche<br/>top-k 4"]
    O["Ollama bge-m3<br/>lokal"] -.-> VS
    VS --> OK{"Suche erfolgreich<br/>und bester Score ≥ 0,45?"}
    OK -->|nein, aber Suche erfolgreich| NE["keine_evidenz"]
    OK -->|technischer Fehler| FE["fehler"]
    OK -->|ja| K["Gemini Flash Lite<br/>strukturierte Antwort"]
    K --> P[["Quellen prüfen<br/>Code, ADR-007"]]
    P --> A["Status, Antwort, Quellen"]
    Q[("Qdrant gn_korpus<br/>19 Chunks, 10 Quellen")] --> VS
  end
  A --> F
  NE --> F
  FE --> F
```

| Komponente | Aufgabe (ein Satz) | Art |
|---|---|---|
| `app/qa.js` Fragemodus | Wechselt ohne Seitenwechsel zwischen Interviewantwort und Einzelfrage, rendert Quellen und begrenzt auf drei Fragen pro Interview-Schritt. | eigener Browser-Code |
| `gn_qa` | Speichert Q&A-Verlauf, Sequenz und Zähler getrennt vom Interviewstand. | `sessionStorage`, nur dieser Tab |
| GN · Frage | Prüft die Eingabe und sucht passende Quellen. Der Status zeigt, ob die Frage beantwortet wurde, ein Beleg fehlt, die Frage abgelehnt oder blockiert wurde oder ein technischer Fehler vorliegt. | eigener n8n-Workflow mit Webhook |
| Ollama `bge-m3` | Erzeugt 1024-dimensionale Such-Embeddings auf dem eigenen Server. | lokal, kein Cloud-Aufruf |
| Qdrant `gn_korpus` | Speichert 19 Chunks einschließlich Quellen-ID, Titel, URL, Abrufdatum und `geprueft`. | bestehende private Qdrant-Instanz; nur diese Collection gehört zum Projekt |
| Gemini Flash Lite | Formuliert aus Frage und geschlossenen Quellenauszügen eine kurze strukturierte Antwort. | Cloud über vorhandenes OpenRouter-Credential, ADR-005 |
| Quellen prüfen | Verwirft unbekannte Quellen-IDs, fehlende Quellen, zu lange Texte und bekannte Zusageformulierungen. | einziger Code-Node, ADR-007 |

Der Workflow exportiert keine Credentials (`workflow/gn-frage.json`). Die laufende Instanz referenziert vorhandene n8n-Credentials für Qdrant, Ollama und OpenRouter. Seit 16.11.2026 speichert n8n erfolgreiche Läufe nicht mehr; fehlgeschlagene und manuelle Läufe können den Fragetext weiter enthalten (ADR-010). Qdrant und Ollama laufen lokal, aber Frage und gefundene Quellenauszüge gehen bei ausreichender Evidenz an das Cloud-Modell.

Der zusätzliche IF-Node `Suche erfolgreich?` trennt eine technisch fehlgeschlagene oder leere Qdrant-Ausgabe von echter, aber zu schwacher Evidenz. Ohne diese Trennung hätte ein Suchfehler fälschlich `keine_evidenz` statt `fehler` ergeben.

## Injection Guard – Security/Ops Stufe 2 (live und auf main seit 16.11.2026)

Stand: 16.11.2026 · ADR-009 · Plan `arbeit/spec/08-plan-security-ops.md` (im Projekt-Repository). Die Exporte in `workflow/` enthalten den Guard; seit 16.11.2026 läuft er auch live (Nachweis: `docs/belege/live-nachweis-fehlerwege.md`). Technische Ereignisse und Mattermost: siehe Abschnitt Stufe 3 unten (ADR-010).

```mermaid
flowchart LR
  subgraph AUF["GN · Interview / GN · Frage"]
    E["Anfrage vorbereiten /<br/>Eingabe gültig?"] --> GA["Guard prüfen<br/>{text, ursprung}"]
    GA --> SW{"Guard-Ergebnis"}
    SW -->|passed| W["Anfrage bzw. Frage fortsetzen<br/>→ Gemini bzw. Qdrant + Gemini"]
    SW -->|blockiert| B["fester Text, Stand unverändert<br/>Q&A: Status blockiert"]
    SW -->|sonst| F["Interview: HTTP 503<br/>Q&A: Status fehler"]
  end
  subgraph G["GN · Guard (Sub-Workflow)"]
    T["Eingabe annehmen"] --> D[["Deny-List prüfen<br/>einziger Code-Node"]]
    D -->|Treffer| GB["blockiert"]
    D -->|kein Treffer| O["Ollaya winnow:e4b<br/>POST, Timeout 15 s"]
    O --> ENT{"HTTP 200 und choice?"}
    ENT -->|"true"| OB["blockiert + confidence"]
    ENT -->|"false"| OP["passed + confidence"]
    ENT -->|sonst| OF["fehler"]
    O -->|Timeout, nicht erreichbar| OF
  end
  GA -->|Abbruch| F
  GA -.-> T
```

| Komponente | Aufgabe (ein Satz) | Art |
|---|---|---|
| GN · Guard | Prüft genau eine Eingabe auf Prompt Injection und gibt `passed`, `blockiert` oder `fehler` zurück. | Sub-Workflow, 9 funktionale Nodes plus 3 Sticky Notes |
| Deny-List prüfen | Blockiert nur eindeutige Standardangriffe (Anweisungen ignorieren, Systemprompt auslesen, DAN) ohne Modellaufruf. | einziger Code-Node, ADR-009 |
| Ollaya prüfen | Fragt lokal `winnow:e4b` mit `statement_check`; jede Abweichung wird `fehler`. | HTTP Request ohne Credential |
| Guard prüfen / Guard-Ergebnis | Rufen den Guard einmal je Eingabe auf und lassen nur `passed` zu KI und Suche. | Execute Workflow + Switch in Interview und Frage |
| Anfrage bzw. Frage fortsetzen | Stellt nach `passed` die vorbereitete Eingabe für die unveränderten KI-Nodes wieder her. | Set-Node |

Neu sind in `GN · Interview` 5 funktionale Nodes, in `GN · Frage` 4 (dort jetzt 22 funktionale Nodes); im Interview überspringt `letzte_frage` zusätzlich den festen Blockiert-Text. Die Logik von `GN · Regelwerk` und `GN · Auswertung` bleibt unverändert; geändert sind dort nur die Workflow-Einstellungen (ADR-010).

## Fehler- und Ereignisweg – Security/Ops Stufe 3 (live und auf main seit 16.11.2026)

Stand: 16.11.2026 · ADR-010. `GN · Fehler` und `GN · Betriebsereignis` laufen seit 16.11.2026 live. Speicherregeln und Zeitzone stehen in den Exporten. `GN · Fehler` ist live als Error Workflow an Interview, Frage, Regelwerk, Auswertung und Guard zugewiesen (`docs/belege/live-nachweis-fehlerwege.md`).

```mermaid
flowchart LR
  subgraph NUTZ["GN · Interview / GN · Frage"]
    Z["bestehender Fehlerzweig<br/>(Guard blockiert/fehler, Qdrant, Modell)"] --> ANT["Nutzerantwort<br/>unverändert"]
    Z -.->|"parallel, ohne Warten,<br/>onError weiter"| EV["Ereignis …<br/>Execute Workflow"]
  end
  subgraph FE["GN · Fehler"]
    ET["Error Trigger"] --> EM["Ereignis melden<br/>workflow_error"]
  end
  subgraph BE["GN · Betriebsereignis"]
    EA["Ereignis annehmen<br/>nur 7 Whitelist-Felder"] --> AL{"alarm = true?"}
    AL -->|ja| MM["Mattermost melden<br/>HTTP POST /api/v4/posts<br/>Kanal Home"]
    MM -->|Fehler| FB["Fallback bereinigen<br/>→ Send an Email<br/>nur Whitelist-Felder"]
    AL -->|nein, z. B. guard_blocked| ENDE["nur gespeichert"]
  end
  EV --> EA
  EM --> EA
  NF["unbehandelter Abbruch<br/>eines GN-Workflows"] -.->|"Error Workflow"| ET
```

| Komponente | Aufgabe (ein Satz) | Art |
|---|---|---|
| GN · Betriebsereignis | Nimmt bereinigte technische Ereignisse an und meldet nur `alarm = true` nach Mattermost Home; bei Mattermost-Ausfall geht eine bereinigte Mail. | Sub-Workflow: Trigger, IF, HTTP Request mit `mattermostApi` (`Mattermost account`), Set und Send Email als Fallback; ruft keinen Workflow auf |
| GN · Fehler | Wandelt einen unbehandelten Abbruch in ein `workflow_error`-Ereignis ohne Fehlermeldung oder Daten um. | Error Trigger + Execute Workflow |
| Ereignis … | Melden `guard_blocked`, `guard_error`, `qdrant_error` oder `model_error` parallel zum bestehenden Fehlerzweig. | Execute Workflow, `waitForSubWorkflow: false`, `onError: continueRegularOutput` |
| Auslesen/Formulieren fehlgeschlagen? | Erkennen im Interview ein Fehler-Item der KI parallel zum unveränderten Antwortpfad. | IF |

Bestehende Nodes in Interview und Frage sind unverändert; ergänzt sind nur Ereignis-Nodes, zwei IF-Nodes im Interview und Verbindungen. Mattermost-Nachricht: `GN-Betriebsfehler · Workflow: … · Klasse: … · Node: … · Zeitpunkt: … · Execution: …`.

## Deterministische Antworten (ADR-012)

`app/answers.js` zeigt zu `gefragtes_feld` passende native Controls. Die Auswahl läuft über denselben Interview-Webhook mit zusätzlichem `auswahl: {feld, wert}`. Nach dem bestehenden Guard verzweigt „Feste Antwort?“: validierte direkte Werte gelangen ohne Auslese-Modell zum bestehenden Code „Nächstes Feld bestimmen“; Freitext folgt dem bisherigen Pfad. Direkte Werte erhalten `herkunft: nutzer`; für den nächsten Schritt wird die feste Frage statt einer KI-Formulierung ausgegeben. Beide neuen Nodes sind im Export enthalten.
