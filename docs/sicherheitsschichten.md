# Sicherheits- und Zuverlässigkeitsschichten

Stand 23.11.2026 · Zusammenfassung der gebauten Schichten, jeweils einem konkreten Risiko zugeordnet. Einzelheiten stehen in den verlinkten Architekturentscheidungen (ADRs); die Live-Tests im [Live-Nachweis](belege/live-nachweis-fehlerwege.md).

## Schichten

| Schicht | Risiko, das sie abdeckt | Was passiert | Geprüft |
| --- | --- | --- | --- |
| **Feste Regeln entscheiden** ([ADR-001](entscheidungen/ADR-001-regelwerk-als-code-node.md)) | Die KI gibt ein falsches oder nicht nachvollziehbares Ergebnis aus. | Das Ergebnis berechnet ein Regelwerk ohne KI, mit Regelnummer als Begründung. | Regelwerk-Test 10 von 10 |
| **Feste Fragenreihenfolge und Werteliste** ([ADR-002](entscheidungen/ADR-002-fragenreihenfolge-als-code-node.md)) | Die KI übernimmt Angaben, die die Person nicht gemacht hat (wichtigster Fehler). | Code lässt nur erlaubte Werte zu; „unbekannt“ zählt nur für die gerade gestellte Frage. | Erkannte Angaben 71 % in Lauf 1 → 100 % in Lauf 4 (41 bzw. 58 von 58); aktueller Stand 93 % (54 von 58) |
| **Angeklickte Antworten ohne KI** ([ADR-012](entscheidungen/ADR-012-structured-answers.md)) | Auslesefehler bei einfachen Antworten. | Ausgewählte Werte übernimmt Code direkt. | Automatische Prüfungen und ein kompletter Durchlauf bestanden |
| **Bestätigung durch die Person** | Ein Auslesefehler bleibt unbemerkt. | Vor dem Ergebnis sieht die Person alle Angaben und kann jede ändern. | Browser-Tests der Oberfläche |
| **Prüfung jeder Bot-Nachricht** ([ADR-004](entscheidungen/ADR-004-bot-nachricht-pruefen-als-code-node.md)) | Die KI macht eine Zusage, nennt Namen oder Krankheiten. | Bei Verstoß ersetzt Code die Nachricht durch die feste Frage. | In allen Testläufen 0 Verstöße |
| **Schutzfilter vor der KI** ([ADR-009](entscheidungen/ADR-009-injection-guard.md)) | Manipulationsversuche („Ignoriere alle Regeln …“). | Erst Sperrliste, dann lokales Modell; blockierte Nachrichten erreichen die KI nicht. Fällt der Filter aus, wird nichts verarbeitet. | Live: Angriffe blockiert, harmloser Grenzfall durchgelassen, Ausfall sicher abgefangen |
| **Antworten nur aus Quellen** ([ADR-007](entscheidungen/ADR-007-quellen-pruefen.md), [ADR-008](entscheidungen/ADR-008-retrieval-threshold.md)) | Erfundene oder falsch zitierte Erklärungen. | Unter einer Mindestähnlichkeit kommt „keine Antwort“; Code prüft, dass zitierte Quellen wirklich gefunden wurden. | Q&A-Tests; live „keine Evidenz“ beim Grenzfall |
| **Rückfragen getrennt vom Gespräch** ([ADR-006](entscheidungen/ADR-006-rueckfragen-getrennt-vom-interview.md)) | Eine Erklärung verändert Angaben oder Ergebnis. | Der Rückfrage-Teil kann den Gesprächsstand nicht schreiben. | Trennungstests |
| **Fehlerweg und Alarm** ([ADR-010](entscheidungen/ADR-010-fehler-und-betriebsereignisse.md)) | Technische Fehler bleiben unbemerkt oder Nutzerdaten landen im Alarm. | Fester Text für die Person; Alarm an Mattermost, bei dessen Ausfall per E-Mail, ohne Nutzertexte. | Live: Filter-, Such- und unbehandelter Fehler; Mattermost-Ausfall mit E-Mail |
| **Formular als Ausweg** | KI oder Filter fallen aus. | Die Angaben lassen sich weiter im Formular erfassen und auswerten. | Aufbau: Das Formular nutzt weder KI noch Filter, nur die Auswertung |
| **Menschliche Kontrolle im Betrieb** (geplant, nicht gebaut) | Jemand wird zu Unrecht abgewiesen. | Berater prüfen abgewiesene Fälle mit Zustimmung; Stopp bei mehr als einem Fehlausschluss in drei Monaten (IHK-Bericht, Kapitel 4 und 5). | – |

## Bekannte Grenzen

- Die Wortlisten erkennen nicht jede Umschreibung einer Zusage.
- Das Auslesen frei geschriebener Antworten schwankt; die Person muss Fehler in der Übersicht selbst erkennen.
- Nicht live getestet (Entscheidung Sebastian, 18.11.2026): KI-Ausfall im laufenden Betrieb und gleichzeitiger Ausfall von Mattermost und E-Mail.
