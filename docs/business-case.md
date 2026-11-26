# Business Case: Gründungs-Navigator (eine Seite)

**Szenario, keine Messung im Betrieb.** Alle Zahlen sind Annahmen oder Rechnungen daraus, außer wo „gemessen“ oder „belegt“ steht. Herleitung: `docs/belege/business-case-ausfuehrlich.md`.

**Problem und Betreiber.** Arbeitslose mit ALG I wissen möglicherweise nicht (Annahme, nicht gemessen), ob der Gründungszuschuss für sie infrage kommt und was in welcher Reihenfolge zu tun ist. Im Szenario setzt eine regionale IHK-Gründungsberatung den Navigator ein. Die IHK ist als fachkundige Stelle zugleich die Stelle, die später die Tragfähigkeit bestätigt (§ 93 Abs. 2 SGB III). Der Navigator ersetzt diese Prüfung nicht.

**Lösung.** Ein Chat-Assistent fragt die Voraussetzungen ab. Ein festes Regelwerk ohne KI bewertet die bestätigten Angaben und nennt nächste Schritte. Im Szenario bringen Interessierte den Fahrplan ausgedruckt oder als PDF ins Beratungsgespräch mit. Eine automatische Übergabe an die Beratung gibt es nicht. Wie der Prototyp mit Eingaben umgeht, steht im [Datenschutzinventar](governance/datenschutz.md). Der Navigator dient der Orientierung und ersetzt weder Beratung noch Rechtsauskunft.

**Wert (Basisfall, 40 Interessenten im Monat).** Gesparte Beraterzeit bei geeigneten Fällen (Abfragen entfällt) und bei ausgeschlossenen Fällen (Erstgespräch entfällt): rund 130 Stunden im Jahr, netto **6.660 €** nach Abzug der Folgekosten von 3 % falsch Ausgeschlossenen. Gemessen (synthetisch): Regelwerk ohne KI in 10 von 10 Testfällen richtig, Chat mit Ergebnis richtig in 9 von 9 (Lauf 4), kein falsches „formal erfüllt“.

**Kosten (Gesamtkosten).** Einmalig 3.580 €, laufend 3.545 € im Jahr (Hosting, Server für lokalen Guard, fachliche Pflege, Support, Governance). Jahr 1: 7.125 €.

| | Wert | ROI Jahr 1 | ROI laufend |
|---|---|---|---|
| Basis: nur Einsparung | 6.660 € | −7 % | +88 % |
| + Antragsvorbereitung (15 min je Fall) | 9.405 € | +32 % | +165 % |

Der 24/7-Chat (+15 % Interessenten) bringt der IHK keinen Umsatz und wird nicht in Euro gerechnet, sondern als Reichweite über den KPI (Erfolgskennzahl) „Interessenten pro Monat“ gemessen.

**Entscheidungsbedingung.** Die laufenden Kosten sind ab etwa **21 Interessenten im Monat** gedeckt, die Einmalkosten im ersten Jahr ab etwa **43**. Der Stundensatz steigt von 25 € (Student, erster Entwurf) auf 55 € (angestellter Berater) und ist neben der Interessentenzahl ein starker Hebel, beides Annahmen: Bei 40 € liegt der ROI im ersten Jahr bei −32 %, laufend bei +37 %. Empfehlung: Pilot, wenn der Fehlausschluss unter 3 % bleibt und die Interessentenzahl gemessen wird.

**Skalierung.** Bei 100.000 Interessenten im Jahr (Annahme: 5 × rund 20.000 Förderfälle laut Bundesagentur) und 25 % Anteil über Kammern wären es rund 347.000 € Wert im Jahr. Kosten über viele Kammern sind nicht modelliert; es gilt eine TCO-Obergrenze.

**Größte Risiken.** Falsch ausgeschlossene Interessenten (Gründer verpasst die Förderung); Fachpflege der Quellen (größter laufender Kostenposten); der Stundensatz und die Zusatzposten sind Annahmen ohne Datenbasis.

**KPIs im Betrieb.** Anteil falsch ausgeschlossener Interessenten (höchstens 3 % über drei Monate; Berater prüft monatlich alle Ausgeschlossenen mit Zustimmung); Berater-Minuten pro Erstgespräch (mindestens 20 gespart); ergänzend Interessenten pro Monat und Anteil Dialoge bis zum Ergebnis.

**Grenzen.** Szenario mit synthetischen Testdaten, kein Betrieb mit echten Nutzern; Antragsvorbereitung und Interessentenzuwachs ungeprüft; die Systemidee „weitere Formulare mit demselben Gerüst“ ist eine Option, kein Nutzen.
