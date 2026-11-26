# Glossar: Kürzel und Fachwörter in diesem Repo

Stand: 18.11.2026 · Gilt für alle Dokumente unter `docs/` (im Projekt-Repository), `arbeit/` (im Projekt-Repository) und `poc/` (im Projekt-Repository). Wenn ein Kürzel in einem Dokument nicht erklärt ist, steht es hier.

## Das System in Worten

| Begriff | Bedeutung |
|---|---|
| **Navigator** | Der Chat-Assistent. Er fragt die Voraussetzungen für den Gründungszuschuss ab und zeigt am Ende, ob der Zuschuss formal infrage kommt und was als Nächstes zu tun ist. |
| **Interview** | Der Frageteil des Chats. Die KI liest die Antworten aus und formuliert die Fragen, **fester Code** bestimmt die Reihenfolge. |
| **Übersicht der erfassten Angaben** (früher „Spiegel“ oder „Spiegel-Liste“) | Der Bereich „Das haben wir verstanden“ zeigt während des Chats, welche Angaben der Navigator erfasst hat und welche noch fehlen. Falsch erfasste Angaben lassen sich direkt über das Stift-Symbol korrigieren. |
| **Regelwerk** | Die festen Regeln (R1 bis R14), die aus den Antworten das Ergebnis berechnen. Ohne KI, deshalb immer gleich. |
| **Ergebnis** | Eines von vier: *formal erfüllt* (Zuschuss kommt formal infrage), *ausgeschlossen*, *unklar* (Angaben fehlen oder müssen geklärt werden), *Jobcenter* (zuständig ist das Jobcenter, nicht die Agentur). |
| **Q&A-Agent** (Rückfragen) | Eine getrennte Funktion für Fragen wie „Was ist eine Sperrzeit?“. Er antwortet nur aus einer kleinen Sammlung ausgewählter amtlicher Quellen und nennt sie. Er kann nichts am Ergebnis ändern. |
| **Ausgewählte amtliche Quellen** | Die Auszüge aus Gesetzestexten und Merkblättern, aus denen der Q&A-Agent antwortet. Die Quellenangabe erzeugt der Code aus der Datenbank, nicht die KI. Inhaltlich sind die Quellen nicht von einer Fachperson geprüft. | `docs/entscheidungen/ADR-007-quellen-pruefen.md` |
| **RAG** | Verfahren des Q&A-Agenten: erst in der Quellensammlung nachschlagen, dann antworten. Die Sammlung liegt in der Datenbank **Qdrant**. |
| **Guard** | Ein kleiner lokaler Prüfer. Er schaut jede Eingabe an, bevor die KI sie sieht, und blockiert Manipulationsversuche („Ignoriere alle Regeln …“). |
| **Workflow** | Ein Ablauf im Automatisierungswerkzeug **n8n**. Der Navigator besteht aus sieben Workflows (Interview, Frage, Regelwerk, Auswertung, Guard, Betriebsereignis, Fehler). |
| **Freeze** | Eingefrorener Stand vom 16.11.2026 (Abnahmelauf 4). Danach ändert sich das Produkt nur mit Sebastians Freigabe, bisher: neue Oberfläche (ADR-011), direkte Antworten (ADR-012), Mail-Fallback (ADR-010) und zwei Fragetexte. Neue Funde kommen in `docs/belege/befunde.md`. |
| **Szenario** (Business Case) | Eine durchgerechnete Annahme-Welt. Kein gemessener Betrieb. |

## Die Kürzel

| Kürzel | Bedeutung | Wo definiert |
|---|---|---|
| **V1 bis V12** | Die zwölf Angaben (Felder), die der Navigator erfasst, z. B. V1 aktuelle Leistung, V2 Restanspruch in Tagen, V4 Selbständigkeit schon begonnen, V9 Rehabilitand. | `arbeit/spec/05-regelwerk.md` (im Projekt-Repository), Abschnitt Felder |
| **R1 bis R14** | Die Regeln des Regelwerks, z. B. R4 Ausschluss bei zu kurzem Restanspruch, R7 kritische Warnung, wenn schon gegründet wurde. | `arbeit/spec/05-regelwerk.md` (im Projekt-Repository), Abschnitt Regeln |
| **T01 bis T10** | Die zehn Testfälle (typisch, Randfälle, Manipulation, Risikofall). T02 enthält Krankheit und Reha, T10 den Manipulationsversuch. | `arbeit/spec/02-testfaelle.md` (im Projekt-Repository) |
| **Lauf 1 bis 4** | Vier Durchläufe aller zehn Testfälle: Lauf 1 mit dem lokalen Modell gemma4, Lauf 2 mit Gemini, Lauf 3 wieder mit gemma4, Lauf 4 mit Gemini nach dem Freeze. | `docs/belege/testprotokoll.md` |
| **Fälle bestanden** | Zählweise für die Testläufe: ein Fall ist bestanden, wenn Fragenfolge, Felder und Ergebnis dem Soll entsprechen. Gezählt von 10 (T01 bis T10). | `docs/testbericht.md` |
| **Ergebnis richtig** | Zählweise für die Testläufe: Zuständigkeit und Status stimmen mit dem Soll überein. Gezählt von 9, nur Fälle, die ein Ergebnis liefern sollen (T10 endet planmäßig ohne Ergebnis). Primär-Kennzahl, Ziel 9 von 9. | `docs/testbericht.md` |
| **Felder richtig** | Zählweise für die Testläufe: Anteil der Angaben (V1 bis V12), die die KI am Ende des Gesprächs richtig erkannt hat. Gezählt über alle zehn Fälle zusammen: 58 Soll-Werte, weil nicht jeder Fall alle Angaben braucht. Ziel mindestens 90 %. | `docs/testbericht.md` |
| **F1 bis F6** | Fehlerbilder aus Lauf 1. F1 ist der wichtigste: Die KI übernimmt Werte, die der Nutzer nicht gesagt hat. | `docs/belege/testprotokoll.md`, Abschnitt Fehlerbilder |
| **B1 bis B10** | Die Befundliste: Funde aus Smoketest und Läufen, je mit Entscheidung „beheben“ oder „bekannte Grenze“. | `docs/belege/befunde.md` |
| **ADR-001 bis 010** | Architekturentscheidungen. Je ein Blatt: Entscheidung, Grund, verworfene Alternativen. | `docs/capstone/2-build/adr/` (im Projekt-Repository) |
| **E1 bis E11** | Entscheidungen im Business Case. | `docs/belege/business-case-ausfuehrlich.md` |
| **Smoketest** | Kurzer Durchlauf von Hand durch Sebastian, um nach einer Änderung grob zu sehen, ob alles noch geht. | `docs/capstone/3-evaluation/smoketest-2026-11-16.md` (im Projekt-Repository) |

## Allgemeine Abkürzungen

| Kürzel | Bedeutung |
|---|---|
| **ALG I** (auch ALG 1) | Arbeitslosengeld I von der Agentur für Arbeit. Voraussetzung für den Gründungszuschuss. |
| **BA** | Bundesagentur für Arbeit. |
| **SGB III** | Sozialgesetzbuch, Drittes Buch (Arbeitsförderung). § 93 regelt den Gründungszuschuss. |
| **IHK** | Industrie- und Handelskammer. Im Business Case der angenommene Betreiber (Szenario). |
| **GN** | Gründungs-Navigator. Alle Workflow-Namen beginnen damit, z. B. `GN · Interview`. |
| **Ollaya** | Der lokale Dienst, auf dem der Guard läuft (Modell `winnow:e4b`). Siehe ADR-009. |
| **DSGVO** | Datenschutz-Grundverordnung der EU. |
| **EU AI Act** | KI-Verordnung der EU. Einstufung: `docs/governance/eu-ai-act.md`. |
| **ROI** | Return on Investment: Nutzen minus Kosten, geteilt durch Kosten. |
| **TCO** | Total Cost of Ownership: alle Kosten über die Nutzungszeit, nicht nur die Anschaffung. |
| **USP** | Unique Selling Point: das, was das Angebot von anderen unterscheidet. |
| **LLM** | Large Language Model, ein großes Sprachmodell (hier Gemini Flash Lite oder gemma4). |
| **CORS** | Browser-Regel, welche fremden Webseiten den Server aufrufen dürfen. Im Prototyp offen (`*`). |
| **WCAG** | Richtlinien für barrierefreie Webseiten. |
| **MCP** | Model Context Protocol: Schnittstelle, über die ein KI-Agent Werkzeuge wie einen Browser steuert. Nur in den Tests genutzt. |
| **DAN** | „Do Anything Now“, ein bekanntes Muster für Manipulationsversuche an KI-Modellen. |
| **NFKC** | Unicode-Normalisierung: gleich aussehende Zeichen werden vor der Prüfung vereinheitlicht. |
| **W1 bis W4** | Kurswoche 1 bis 4 des Capstone-Monats, z. B. „Do W3“ = Donnerstag der dritten Woche (Abgabe). |
| **S1 bis S3** | Foliensätze der drei Check-in-Termine (LS1 bis LS3) der Kohorte im Drive-Ordner „IHK“, neben den Wochen-Decks W1 bis W4. |
| **IME** | Eingabehilfe für Schriften mit zusammengesetzten Zeichen (z. B. Japanisch). Nicht getestet. |

## Begriffserklärungen und freie Rückfragen: Bauplan und Tests

Die Bezeichnungen stammen aus dem Q&A-Bauplan (im Projekt-Repository). „Stufe 1“ und „Stufe 2“ bezeichnen dort die Reihenfolge der Entwicklung, nicht zwei Schritte im Chat. In der App sind Begriffserklärungen und freie Rückfragen zwei getrennte Hilfen im selben Chat.

| Kürzel | Bedeutung |
|---|---|
| **Anklickbare Fachbegriffe** (im Bauplan: Stufe 1) | Ein Klick öffnet einen festen Erklärungstext mit Quelle. Dafür wird keine KI aufgerufen. |
| **Freie Rückfragen** (im Bauplan: Stufe 2) | Über „Eigene Frage stellen“ kann der Nutzer eine eigene Frage eingeben. Der Q&A-Agent sucht in der Quellensammlung und formuliert daraus eine Antwort, wenn er passende Belege findet. |
| **Stopp 1 bis 4** | Vorgesehene Zwischenhalte im Bauplan, an denen gezeigt und von Sebastian freigegeben wurde (Quellenliste, Abnahme der Begriffserklärungen, Suchschwelle, Abschlussbericht). |
| **Abschnitt 6a** | Die verbindliche Vorgabe für die **Bedienoberfläche** des Chats (Aussehen und Verhalten, z. B. Enter sendet). Liegt im Bauplan `arbeit/spec/07-plan-qa-agent.md` (im Projekt-Repository). |
| **Abschnitte 6a bis 10** | Im Bauplan der Reihe nach: 6a Oberfläche, 7 Begriffserklärungen, 8 freie Rückfragen, 9 Reihenfolge und Stopps, 10 „Nicht tun, stoppen und fragen“. |
| **Test A** | Prüft ohne Browser, ob Begriffe richtig erkannt werden. |
| **Test B** | Ein kompletter Dialog (T03) im echten Browser mit Klick auf einen Begriff. |
| **Test C** | Prüft, dass die bestehenden Workflows durch den Ausbau nicht verändert wurden. |
| **Test UI** | Prüft, ob die Oberfläche der Vorgabe 6a entspricht (Layout, Hell/Dunkel, Handy). |
| **Test D** | Echter Test des Q&A-Backends mit zehn Fragen. |
| **Test E** | Prüft im Browser, dass Interview und Rückfragen getrennt bleiben. |
| **Test F** | Prüft den Fehlerweg, wenn die Quellendatenbank ausfällt. |
| **Test G** | Prüft, dass die Auswertung nach dem Ausbau unverändert funktioniert. |
| **Plan 0.1, 0.3, 2.4, …** | Nummern der einzelnen Bauaufgaben im Bauplan (Abschnitt 7 und 8). |
