# Gründungs-Navigator – Scope (Sprint 1)

Team: Marcel Jahn und Sebastian Wolter (Gruppe 2) · Stand: 16.11.2026 · Status: gültig (gebauter Umfang)

## Geschäftsproblem

Arbeitslose mit ALG I, die gründen wollen, wissen oft nicht, ob sie formal für den Gründungszuschuss infrage kommen und was ihr nächster Schritt ist (Annahme, nicht gemessen). Die Informationen sind öffentlich, aber verstreut und nicht auf die eigene Lage zugeschnitten. Die Agentur klärt das im Beratungsgespräch; der Navigator gibt diese Orientierung schon vorher, sofort und ohne Termin. Wer es zu spät klärt, riskiert Formfehler: Er gründet, bevor der Antrag gestellt ist, oder sein Restanspruch, der mit jedem Tag Arbeitslosengeld sinkt, fällt bis zum Gründungstag unter 150 Tage. Dann ist die Förderung in der Regel verloren – typisch fünfstellig (Beispiel: rund 13.500 € bei 1.800 € ALG I im Monat). Wer formal ausgeschlossen ist, schreibt außerdem den Businessplan für den Zuschuss umsonst.

## Für wen?

Arbeitslose mit ALG-I-Anspruch, die eine hauptberufliche Selbständigkeit planen und noch **nicht** gegründet haben.

## Was macht es?

1. **Geführtes Interview (Kern, USP):** Ein Chat-Assistent fragt die nötigen Angaben im Gespräch ab – eine Frage nach der anderen, in Alltagssprache. Welche Frage als Nächstes kommt, bestimmt fester Code; die KI formuliert und liest die Antworten aus (Details: `arbeit/spec/04-interview-ablauf.md` (im Projekt-Repository)).
2. **Übersicht der erfassten Angaben:** „Das haben wir verstanden“ zeigt während des Chats, welche Angaben bereits erfasst sind und welche noch fehlen. Erkannte Angaben lassen sich direkt korrigieren. Vor der Auswertung bestätigt der Nutzer seine Angaben oder prüft sie im Formular.
3. **Formular als Alternative:** Dieselben Angaben ohne Chat – auch als barrierearme Variante.
4. **Rückfragen im Chat:** Begriffe sind anklickbar und zeigen eine feste Erklärung mit Quelle. Allgemeine Fragen beantwortet ein getrennter Q&A-Agent nur aus ausgewählten amtlichen Quellen, mit Quellenangabe. Er ändert keine Angaben und kein Ergebnis.
5. Ein festes Regelwerk (ohne KI) ermittelt:
   - die zuständige Stelle,
   - den Status: formal erfüllt / ausgeschlossen / unklar – jeweils mit Begründung,
   - Warnungen (z. B. „nicht vor dem Antrag gründen“, „Restanspruch wird knapp“),
   - einen persönlichen Fahrplan mit den nächsten Schritten.

## Was macht es ausdrücklich nicht?

- Gibt keine rechtsverbindliche Auskunft und keine Bewilligungsprognose. Maßgeblich ist die Agentur für Arbeit (Ermessensleistung).
- Nutzt keine KI für die Bewertung. Die KI führt das Gespräch und liest aus; der Nutzer bestätigt jede Angabe.
- Ist kein offener Chat: beantwortet keine Fragen außerhalb des Gründungszuschusses.

## Außerhalb des Scopes

1. Einstiegsgeld / Grundsicherung – nur Verweis aufs Jobcenter, keine Prüfung.
2. Andere Förderprogramme (KfW, Landesprogramme, Coaching).
3. Antrag, Businessplan oder Tragfähigkeitsunterlagen erstellen.
4. Speicherung von Nutzerdaten, Nutzerkonten, Anbindung an Systeme der BA.
5. Konkrete Adressen der zuständigen Stellen (kein Wohnort abgefragt).

## Erste Erfolgskennzahlen (Entwurf)

Gemessen auf 10 synthetischen Testfällen (Mindestzahl der Capstone-Evaluation; Ausbau auf ca. 20, falls Zeit bleibt):

- **Primär:** Bei bestätigten Angaben ist das Ergebnis (Zuständigkeit + Status) in **100 %** der Fälle richtig.
- **Sekundär:** Am Ende des Interviews stimmen **≥ 90 %** der erkannten Angaben mit den Soll-Werten überein.
- **Nicht bereit, wenn:** auch nur **ein** Fall „formal erfüllt“ ausgibt, der laut Regelwerk ausgeschlossen ist.

## Quellen

- § 93 SGB III, BA-Seite „Gründungszuschuss beantragen“
- Regelwerk: claude.ai-Sheet „Gründungszuschuss – Regelwerk“
- Anforderungen: `arbeit/spec/CAPSTONE-REQUIREMENTS.md` (im Projekt-Repository)
