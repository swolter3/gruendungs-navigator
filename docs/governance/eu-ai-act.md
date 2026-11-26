# EU AI Act: Einstufung des Gründungs-Navigators

Stand: 16.11.2026 · **Keine Rechtsberatung, nicht von einer Fachperson geprüft** · Team: Marcel Jahn und Sebastian Wolter (Gruppe 2) · Begriffe und Kürzel: `docs/glossar.md`

## 1. Das System in einem Absatz

Ein Chat-Assistent fragt Arbeitslose mit ALG I nach den Voraussetzungen für den Gründungszuschuss. Eine KI (Gemini Flash Lite über OpenRouter) liest die Antworten aus und formuliert Fragen; ein festes Regelwerk ohne KI berechnet das Ergebnis (formal erfüllt, ausgeschlossen, unklar, Jobcenter). Der Q&A-Agent beantwortet Begriffsfragen nur aus ausgewählten amtlichen Quellen. Im Szenario des Business Cases setzt eine IHK-Gründungsberatung das System als Vorprüfung vor dem Beratungsgespräch ein. Die Entscheidung über den Zuschuss trifft weiter die Agentur für Arbeit (Ermessensleistung). Das System sagt nie „bewilligt“.

## 2. Einstufung

**Ergebnis: begrenztes Risiko mit Transparenzpflicht, mit einem Grenzfall zu „Hochrisiko“. Die Einstufung ist unsicher und muss rechtlich geprüft werden.**

Maßgeblich ist die Funktion, nicht die Absicht.

| Prüfung | Aussage | Beleg / Quelle |
|---|---|---|
| Verbotene Praktiken (Art. 5) | Nicht berührt. Keine unterschwellige Beeinflussung, kein Social Scoring, keine biometrische Erkennung, keine Emotionserkennung. | Systembeschreibung `docs/architektur.md` |
| Hochrisiko nach Anhang III Nr. 5 a | **Grenzfall.** Der Anhang nennt KI-Systeme, die von Behörden oder in deren Auftrag genutzt werden, um die Anspruchsberechtigung für wesentliche öffentliche Unterstützungsleistungen zu bewerten. Der Navigator bewertet formal, ob der Gründungszuschuss infrage kommt. | EU-Verordnung 2024/1689, Anhang III Nr. 5 a (Text über artificialintelligenceact.eu gelesen am 16.11.2026) |
| Warum wir **nicht** von Hochrisiko ausgehen | (1) Betreiber im Szenario ist eine Kammer als Beratungsstelle, keine Behörde, die über die Leistung entscheidet. (2) Das Ergebnis ist eine Vorprüfung („formal“), keine Entscheidung; die Agentur entscheidet im Ermessen. (3) Der Nutzer bestätigt jede Angabe und kann alles ändern. (4) Wir sehen das System als **vorbereitende Aufgabe** („preparatory task to an assessment“) im Sinn von Art. 6 Abs. 3 Buchstabe d. Die Ausnahme gilt nach dem Text nicht, wenn das System Profiling natürlicher Personen vornimmt; der Navigator erstellt kein Profil, sondern prüft feste Voraussetzungen (nicht rechtlich geprüft). | Art. 6 Abs. 3 (Ausnahme vom Hochrisiko, wenn kein erhebliches Risiko und kein wesentlicher Einfluss auf das Entscheidungsergebnis, u. a. bei einer „engen Verfahrensaufgabe“; Buchstaben a bis d im Amtstext-Spiegel gelesen; die Profiling-Klausel nicht im Wortlaut geprüft) |
| Warum es trotzdem unsicher bleibt | Wäre das System **im Auftrag der Agentur** im Einsatz, wäre Nr. 5 a naheliegend. Ob der Gründungszuschuss als „wesentliche öffentliche Unterstützungsleistung“ zählt, ist nicht geklärt. Wer die Ausnahme in Art. 6 Abs. 3 nutzt, muss die Bewertung dokumentieren; dieses Dokument ist dafür der Entwurf. | offen: Rechtsprüfung |
| Transparenz (Art. 50) | Das System interagiert direkt mit Menschen. Nutzer müssen erkennen können, dass sie mit einer KI sprechen. Umgesetzt: Die erste Chat-Nachricht nennt die KI („Ich bin der Gründungs-Navigator, ein KI-Assistent der IHK-Gründungsberatung.“), dazu die Hinweise „Orientierung, keine Rechtsauskunft“, „Cloud-KI“, „nur Testdaten“. | Art. 50 Abs. 1, gilt ab 2. August 2026 nach Art. 113 (artificialintelligenceact.eu, gelesen am 20.11.2026); Begrüßung `app/1-start.html` |
| KI-Kompetenz (Art. 4) | Betreiber müssen für ausreichende KI-Kompetenz sorgen. Im Szenario: Berater lesen die Grenzen des Navigators (Glossar, Evaluationsbericht, Betriebskennzahlen). Keine Schulung erfolgt. | Business Case, Kennzahlen im Betrieb |
| Sprachmodell | Gemini ist ein KI-Modell mit allgemeinem Verwendungszweck. Die Pflichten dafür liegen beim Anbieter des Modells, nicht bei uns. Wir nutzen es nachgelagert. | ADR-005 |

## 3. Wenn das System doch als Hochrisiko gilt: was wäre schon da, was fehlt

Die Pflichten für Hochrisiko-Systeme (u. a. Risikomanagement, Daten-Governance, technische Dokumentation, Protokolle, Transparenz gegenüber Betreibern, menschliche Aufsicht, Genauigkeit und Robustheit) sind hier nur grob eingeordnet.

| Pflicht (sinngemäß) | Stand im Projekt |
|---|---|
| Risikomanagement | Teilweise: Fehlermodi und Gegenmaßnahmen (Evaluationsbericht, Befundliste), Business-Case-Risiken. Kein formales Risikomanagementsystem. |
| Daten und Daten-Governance | Teilweise: nur synthetische Testdaten, Quellen für den Q&A-Agenten mit Quelle und Abrufdatum, aber noch nicht fachlich geprüft. |
| Technische Dokumentation | Weitgehend: Architektur, ADR-001 bis 010, Testprotokolle, Glossar. |
| Protokollierung | Bewusst eingeschränkt: Erfolgreiche Läufe werden nicht gespeichert (Datenschutz, ADR-010); bereinigte technische Ereignisse und Fehlerläufe schon. Für Hochrisiko wäre das **zu prüfen**. |
| Menschliche Aufsicht | Teilweise: Nutzer bestätigt, Berater prüft Stichprobe (geplant, nicht gebaut), Agentur entscheidet. Siehe Responsible-AI-Checkliste. |
| Genauigkeit und Robustheit | Gemessen im Evaluationsbericht (Ergebnis 9 von 9, Felder 58 von 58 in Lauf 4, synthetisch) mit Grenzen. |

## 4. Grenzen und offene Punkte

- **Rechtliche Einordnung ungeprüft.** Mindestens eine Rückfrage an eine Fachperson, ob der Navigator im Szenario unter Anhang III Nr. 5 a fällt.
- Geltungsdaten der Pflichten nicht gegen das Amtsblatt geprüft. Die Seite artificialintelligenceact.eu nennt für Anhang-III-Hochrisiko den 2. Dezember 2027 (Abruf 16.11.2026). Hier nicht weiter verwendet.
- Der Navigator wird nicht in einem echten Betrieb eingesetzt. Alle Aussagen gelten für das Szenario.

## Quellen

| Quelle | Verwendung | Abruf |
|---|---|---|
| EU-Verordnung 2024/1689 (KI-Verordnung), Anhang III, über https://artificialintelligenceact.eu/annex/3/ | Nr. 5 a | 16.11.2026 |
| dieselbe Verordnung, Art. 6, über https://artificialintelligenceact.eu/article/6/ | Abs. 3 Ausnahme | 16.11.2026 |
