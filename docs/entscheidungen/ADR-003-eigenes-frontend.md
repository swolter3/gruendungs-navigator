# ADR-003: Eigenes Frontend statt n8n-Form

Stand: 14.11.2026 · Status: angenommen (Bauauftrag Abschnitt 8)

## Kontext

Das Produkt braucht drei Dinge:

- einen Chat mit einer Übersicht, die die erfassten Angaben laufend anzeigt,
- eine Prüfseite, die mit den erkannten Angaben vorausgefüllt ist und zugleich als Formular ohne Chat dient,
- eine Ergebnisseite.

Dazu kommen Barrierefreiheit (Labels, Fokus, `role="log"`, Dark Mode) und die Vorgabe, dass serverseitig nichts gespeichert wird.

## Entscheidung

Das Frontend besteht aus drei statischen HTML-Seiten auf Basis von `arbeit/spec/03-frontend-vorlage/` (im Projekt-Repository), einer Datei `app/app.js` ohne Framework und der unveränderten `style.css` mit wenigen Ergänzungen am Ende. Die Seiten sprechen die n8n-Webhooks direkt per `fetch` an. CORS ist im Webhook-Node auf `*` gesetzt. Lokal geöffnete Seiten senden den Origin `null`, und der Preflight ist geprüft.

Kleine Entscheidungen im Bau:

| Thema | Entscheidung | Grund |
|---|---|---|
| Gesprächsstand | `sessionStorage` (nur dieser Tab) | Bauauftrag 9; nach Schließen des Tabs ist alles weg |
| n8n-Adresse | Standard `http://localhost:5678/webhook`, per `?n8n=…` änderbar | Seiten laufen auch von einem anderen Rechner im privaten Netz |
| Stichtag | heute (Europe/Berlin), per `?stichtag=JJJJ-MM-TT` setzbar | Bauauftrag 9, stabile Tests |
| Felder auf der Prüfseite | Ein HTML-Block je Feld (`data-feld`); `app/app.js` verschiebt ihn in „Das haben wir verstanden“, „Das fehlt noch“ oder „Im Gespräch nicht gefragt“ | Kein doppeltes HTML, dieselbe Seite dient als Formular |
| Nicht gefragte Felder | eingeklappt, Wert bleibt `nicht_gefragt`, kann aber beantwortet werden | Regelwerk behandelt sie als unauffällig; Nutzer behält Kontrolle |
| V7 / V10 leer | gelten als `unbekannt` | Vorlage: „Seltene Fälle (nur ausfüllen, wenn Sie es wissen)“ |
| Bestätigen | Alle Werte bekommen `herkunft: nutzer` | Das Interview darf sie danach nie mehr überschreiben |
| Fehlende Antworten | Fehlerliste oben mit Sprunglinks, Fokus darauf | Barrierefreie Fehlermeldung (WCAG 3.3.1) |
| Dienst nicht erreichbar | Meldung, Nachricht bleibt im Eingabefeld, Stand unverändert | sichtbar und vorhersehbar scheitern |
| Neustart | „Gespräch neu beginnen“ in der Seitenbox, erst nach Bestätigung „Ja, neu beginnen“ (seit 17.11.2026, ADR-011) | sonst kein Weg zurück ohne neuen Tab; abseits der Eingabe, damit ein Fehlklick nichts löscht |

## Alternativen

- **n8n-Form-Trigger:** Er kann weder Felder vorausfüllen noch einen Chat mit einer laufend aktualisierten Übersicht der erfassten Angaben darstellen. Fehlerdarstellung und Barrierefreiheit lassen sich kaum steuern.
- **n8n-Chat-Trigger plus Form:** Damit gäbe es zwei getrennte Oberflächen ohne gemeinsamen Stand. Außerdem verlangt der Bauauftrag, kein Wort-für-Wort-Streaming zu nutzen.
- **Framework (React, Vue):** Es bringt Build-Schritt und Abhängigkeiten mit und ist für drei Seiten unnötig.

## Folgen

- Die Seiten funktionieren per Doppelklick ohne Webserver.
- CORS steht auf `*`. Für den PoC mit Testdaten ist das in Ordnung. Für echten Betrieb sollte es auf die echte Herkunft eingeschränkt werden.
- Die Logik in `app/app.js` ist nur Anzeige und Transport. Bewertung und Fragenreihenfolge bleiben in n8n.
- Stand 14.11.2026: Die Syntax von `app/app.js` ist geprüft (`node --check`), ebenso CORS mit Origin `null`. Ein Klicktest im Browser fehlt noch.
