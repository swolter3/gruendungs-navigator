# Gründungs-Navigator – Abgabepaket

**Gruppe 2 · Marcel Jahn und Sebastian Wolter · IHK KI Expert / MSIT AI Capstone · Abgabe 26.11.2026**

Der Gründungs-Navigator ist eine Web-App für Menschen mit Arbeitslosengeld I, die sich selbstständig machen wollen. In einem geführten Gespräch prüft sie vorab, ob die Voraussetzungen für den Gründungszuschuss erfüllt sind, und zeigt die nächsten Schritte. Das Ergebnis ist eine Orientierung, keine Rechtsberatung und keine Bewilligungsprognose. Die Entscheidung trifft immer die Agentur für Arbeit.

Szenario (angenommen): Die Gründungsberatung einer regionalen IHK nutzt den Navigator als Vorprüfung vor dem Erstgespräch.

## Inhalt

| Ordner / Datei | Inhalt |
| --- | --- |
| `docs/bericht/` | KI-Einsatz-Planung: sechs Kapitel, Projektdaten, Quellen, finale Prüfliste |
| `docs/beitragslog_Gruppe2.xlsx` | Beitragslog: wer was beigetragen hat, mit Belegen |
| `docs/belege/` | ausführliche Belege: Scope, Testprotokolle, Befundliste, Nachweis der Fehlerwege, ausführlicher Business Case |
| `workflow/` | die sieben n8n-Workflows |
| `app/` | die Web-App (HTML, JavaScript, CSS) |
| `korpus/` | amtliche Quellen für Rückfragen und das Skript zum Aufbau der Quellensuche |
| `docs/anleitung.md` | Inbetriebnahme Schritt für Schritt |
| `docs/architektur.md`, `docs/sicherheitsschichten.md` | Aufbau des Systems und Schutzmaßnahmen |
| `docs/testbericht.md`, `docs/testpersonen.md` | Testergebnisse und die zehn Testpersonen |
| `docs/entscheidungen/` | die zwölf Architekturentscheidungen: was entschieden wurde und warum |
| `docs/business-case.md` | Kosten, Nutzen, Break-even |
| `docs/governance/` | Datenschutz, Einstufung nach EU AI Act, Responsible-AI-Checkliste |
| `docs/zusammenfassung.md` | Projektzusammenfassung |
| `docs/glossar.md` | Begriffe und Kürzel |
| `docs/schaubilder/` | Systemübersicht, Ablauf, Oberfläche, die sieben Workflows als Bild |
| `docs/nachweise/` | Screenshots aus dem Betrieb: Alarm in Mattermost, Alarm per E-Mail als Ersatzweg, Schutzfilter blockiert einen Manipulationsversuch, fester Hinweis bei Ausfall des Schutzfilters |
| `demo-video.mp4` | geschnittener Durchlauf der App (ca. 2 Minuten) |

Die Präsentation wird getrennt eingereicht.

Hinweis zu Links: Bericht und Beitragslog verlinken teils auf das interne Arbeits-Repository des Projekts (nicht öffentlich). Alle dort genannten Belege liegen in diesem Paket unter `docs/` und `docs/belege/`.

## Technik

- Sieben n8n-Workflows: Interview, Rückfrage, Regelwerk, Auswertung, Schutzfilter (Guard), Fehler, Betriebsereignis
- Eigenes Web-Frontend
- Qdrant: Suche in den amtlichen Quellen
- Gemini (`google/gemini-3.1-flash-lite`) über OpenRouter: versteht freie Antworten und formuliert Fragen
- Lokal: Ollama mit `bge-m3` (Suchvektoren) und Ollaya, ein lokaler Modelldienst, der das Prüfmodell `winnow:e4b` bereitstellt (Schutzfilter gegen Manipulation; Endpunkt siehe Anleitung)

Die KI versteht und formuliert, sie entscheidet nicht. Über das Ergebnis entscheidet ein festes Regelwerk im Code.

## Inbetriebnahme (Kurzfassung)

Voraussetzungen: n8n, Qdrant, Ollama mit `bge-m3`, Ollaya mit `winnow:e4b` (ohne ihn sperrt der Schutzfilter den Chat, das Formular bleibt nutzbar) und ein OpenRouter-Zugang.

1. Quellensuche aufbauen: `korpus/ingest.py ingest` mit eigener Qdrant- und Ollama-Adresse.
2. Die sieben Workflows aus `workflow/` in n8n importieren, Sub-Workflows und eigene Zugangsdaten zuordnen, alle aktivieren.
3. `app/1-start.html` öffnen (bei anderer n8n-Adresse mit `?n8n=…/webhook`) und ein Gespräch bis zum Ergebnis führen.

Ausführlich: `docs/anleitung.md`. Das Paket enthält **keine Zugangsdaten**; Adressen und Schlüssel werden bei der Einrichtung selbst eingetragen.

## Nachgewiesener Stand

Getestet mit zehn ausgedachten Personen (`docs/testpersonen.md`), Stichtag 13.11.2026:

| Prüfung | Ergebnis |
| --- | --- |
| Regelwerk mit festen Eingaben | 10 von 10 richtig |
| Abnahmelauf 4 (16.11.) | 10 von 10 Fällen (Soll eines Falls nach dem Lauf angepasst, streng gezählt 9 von 10), 9 von 9 Ergebnissen, 58 von 58 Angaben |
| Regressionslauf 17.11. (abgegebener Stand, freie Antworten) | 9 von 10 Fällen bestanden, 8 von 9 Ergebnissen richtig, 54 von 58 Angaben richtig; der abweichende Fall bestand im Nachtest |
| Zusagen, Namen oder Krankheiten in Antworten der App | 0 |

Grenzen: Alle Tests nutzen feste Skripte mit erfundenen Daten. Ein Test mit echten Nutzern, die fachliche Prüfung der Regeln und eine Datenschutzprüfung stehen noch aus.
