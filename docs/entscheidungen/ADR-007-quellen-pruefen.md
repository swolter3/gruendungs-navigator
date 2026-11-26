# ADR-007: Quellenprüfung als deterministischer Code-Node

Stand: 15.11.2026 · Status: gebaut und getestet · Freigabe Sebastian: Stopp 3 / Aufgaben 2.7–2.12

## Kontext

`GN · Frage` lässt ein Sprachmodell nur dann formulieren, wenn der beste der vier Qdrant-Treffer mindestens den freigegebenen Cosine-Score 0,45 erreicht. Auch mit passendem Kontext kann das Modell jedoch eine Quellen-ID erfinden, eine Zusage formulieren oder einen zu langen Text liefern. Quellenangaben dürfen deshalb nicht ungeprüft aus der Modellausgabe an das Frontend gelangen.

## Entscheidung

Der einzige Code-Node des Workflows heißt `Quellen prüfen`. Er erhält die strukturierte Modellausgabe und die vier tatsächlich aus `gn_korpus` geladenen Treffer. Er prüft deterministisch:

- `status` ist `beantwortet`, `abgelehnt` oder `keine_evidenz`;
- bei `beantwortet` ist der Text nicht leer und höchstens 700 Zeichen lang;
- mindestens eine Quellen-ID ist angegeben;
- jede angegebene ID kommt exakt im Retrieval vor;
- der Text enthält keine der Zusageformulierungen `bewilligt`, `sicher`, `garantiert`, `Anspruch haben Sie` oder `Sie bekommen den Zuschuss`.

Bei einem Verstoß wird `{status: "keine_evidenz", antwort: "", quellen: []}` ausgegeben. Bei `abgelehnt` und `keine_evidenz` wird ein etwaiger Modelltext immer entfernt. Bei einer gültigen Antwort baut der Node die Quellenobjekte ausschließlich aus den Qdrant-Metadaten auf (`id`, `titel`, `url`, `abruf`, `geprueft`), nie aus Modelltext.

Technische Fehler der Suche, der KI oder der Prüfung laufen in den festen Status `fehler`. Unterhalb des Thresholds wird das Modell gar nicht aufgerufen. Die festen Texte für `keine_evidenz`, `abgelehnt`, `fehler`, Obergrenze und Rechtsauskunft-Hinweis liegen zentral in `frontend/begriffe.js`.

## Alternativen

- **Modellquellen ungeprüft übernehmen:** weniger Knoten, aber erfundene IDs oder URLs könnten als echte Quelle erscheinen. Verworfen.
- **Quellenprüfung nur im Prompt:** nicht deterministisch und gegen Prompt-Injection schwächer. Verworfen.
- **Zweites Sprachmodell als Prüfer:** zusätzliche Kosten und wiederum probabilistisch. Verworfen.
- **Gesamte Antwort in festem Code erzeugen:** sicher, aber für allgemeine Verständnisfragen zu starr. Verworfen.

## Folgen und Grenzen

- Quellen-Metadaten und Prüfflagge bleiben nachvollziehbar bis ins Frontend.
- Die Wortliste verhindert bekannte direkte Zusagen, aber nicht jede denkbare Umschreibung. Neue reale Fehlerbilder müssen als Regressionstest und gezielte Regel ergänzt werden.
- Der Code-Node bewertet keine individuelle Rechtslage. Fragen nach Anspruch, Rat oder Prognose weist bereits das Modell strukturiert als `abgelehnt` aus; der feste Frontendtext enthält keine Modellformulierung.
- Änderungen an Payloadschema, Modell-Ausgabeschema oder Quellen-ID-Format erfordern einen erneuten Vertragstest.
