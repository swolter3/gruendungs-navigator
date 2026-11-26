# ADR-006: Rückfragen im Chat (Begriffserklärung) getrennt vom Interview

Stand: 15.11.2026 · Status: Begriffserklärungen gebaut, Entscheidung Sebastian (Plan `arbeit/spec/07-plan-qa-agent.md` (im Projekt-Repository), Abschnitte 2, 6a, 7) · **Bedienung ersetzt durch ADR-011 (17.11.2026):** Hilfe-Buttons unter der Frage und aufklappbare Erklärung statt unterstrichener Begriffe und „Zurück zur Frage“; die Trennung vom Interview gilt unverändert.

## Kontext

Wer eine Frage im Gespräch nicht versteht („Sperrzeit?“, „Stellungnahme?“), soll das im selben Chat klären können und danach dieselbe Frage beantworten. Das Interview (`GN · Interview`) bestimmt die Reihenfolge der Fragen mit festem Code und darf dadurch nicht beeinflusst werden. Ein Erklärtext im Gesprächsstand würde bei jeder Anfrage an die KI mitgeschickt und könnte Felder oder Fragen verändern.

## Entscheidung

- **Trennung ist Architektur, nicht Prompt.** Erklärungen liegen in einem eigenen Browser-Speicher `gn_qa` (sessionStorage). Sie werden nie in `gn_stand`, nie in `stand.nachrichten` und nie in die Anfrage an `/gn/interview` geschrieben. Der Aufbau dieser Anfrage in `app/app.js` ist unverändert.
- **`app/qa.js` liest nur.** Es liest `stand.nachrichten` und `stand.fertig` und schreibt nie in `stand`. `app/app.js` ruft zwei Hooks auf: `GN_QA.nachRender(log, stand)` nach dem Rendern und `GN_QA.zuruecksetzen()` bei „Gespräch neu beginnen“.
- **Feste Begriffserklärungen brauchen kein Backend und keine KI.** Die Erklärtexte stehen fest in `app/begriffe.js` (kein `fetch`, damit die Seiten auch per `file://` laufen). Jeder Text fasst Quellen aus `korpus/quellen/` zusammen, nennt Quelle und Abrufdatum und trägt `geprueft: false`, bis Sebastian und Marcel ihn geprüft haben. Solange das so ist, steht „Entwurf, noch nicht geprüft“ in der Quellenzeile.
- **Bedienung wie in Abschnitt 6a:** unterstrichener Begriff als `<button>`, keine „?“-Schaltfläche, keine Sperre, keine Bestätigung. Auf den Klick folgt eine Bot-Blase mit der Erklärung, danach „Zurück zur Frage“ mit der aktuellen Frage. Je Begriff gibt es höchstens eine Erklärung; ein zweiter Klick springt zu ihr. In einer Bot-Nachricht wird jeder Begriff nur beim ersten Vorkommen markiert.
- **Sicher gegen Einschleusen:** Es entstehen nur DOM-Knoten über `createElement` und `textContent`, nie `innerHTML` mit Nachrichtentext. Der Abgleich der Begriffe ist eine reine Funktion ohne DOM (`findeBegriffe`, getestet in `poc/tests/offline/begriffe_test.js` (im Projekt-Repository)).
- **Platzierung im Verlauf:** Ein Eintrag mit `nach = k` steht direkt hinter der k-ten Interview-Nachricht (die feste Begrüßung zählt als erste). Beim Neuladen und nach jeder Interview-Antwort bleibt jeder Eintrag an seiner Stelle.

## Alternativen

- **Erklärung als Teil des Gesprächsstands:** einfach, aber die Erklärung ginge bei jeder Anfrage an die KI. Verworfen.
- **Erklärtexte aus einer JSON-Datei laden:** sauberere Trennung von Daten und Code, aber `fetch` scheitert bei `file://`. Verworfen (Plan Abschnitt 7).
- **„?“-Schaltfläche an der letzten Frage:** Der Plan sah sie zuerst vor; die abgenommene UI-Vorlage (6a) ersetzt sie durch unterstrichene Begriffe. Die Zuordnung Feld → Hauptbegriff (Plan 0.3) entfällt damit.
- **Absichtserkennung („Will der Nutzer erklärt haben?“):** unnötige KI-Entscheidung. Der Nutzer wählt selbst durch den Klick.

## Folgen

- Die Begriffserklärungen ändern Interview, Regelwerk und Ergebnis nicht. Die Workflows blieben für diese Änderung unverändert.
- Die Erklärtexte müssen inhaltlich geprüft werden; mehrere Texte tragen einen Prüfhinweis (siehe `app/begriffe.js`, Feld `pruefhinweis`).
- Nach Ende des Gesprächs bleibt das Eingabefeld frei (6a Punkt 4). Eine weitere Nachricht geht an das Interview und führt zu einer erneuten Zusammenfassung (im Test beobachtet).
- Die freien Rückfragen an den Q&A-Agenten nutzen dieselben Hooks und denselben Speicher. Die Trennung gilt dort unverändert (Plan Abschnitt 2).
