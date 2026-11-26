# Business Case und ROI – Entwurf (Gesprächsstand)

Stand: 16.11.2026 · Entwurf, im Gespräch mit Sebastian entwickelt · **Szenario, keine Messung im Betrieb.** Annahmen sind frei gesetzt, leicht optimistisch und als solche gekennzeichnet. Quelle der Anforderung: S3-Deck (Nutzen- und ROI-Annahmen vor der Abgabe abschließen), IHK-Vorlage Kapitel 5. Rechnung mit Code (Treiberformeln unten), eine Variable je Sensitivität.

## Entscheidungen

| Nr. | Entscheidung | Datum | Von |
|---|---|---|---|
| E1 | Annahmen werden frei gesetzt und leicht optimistisch gewählt, aber je Zahl als **gemessen / geschätzt / Annahme** gekennzeichnet. | 16.11.2026 | Sebastian |
| E2 | Betreiber war zuerst ein Coaching-Anbieter (Online-Netzwerk mit nebenberuflichen Coaches). **Ersetzt durch E10.** | 16.11.2026 | Sebastian |
| E3 | Rolle des Navigators: **Filter und Vorqualifizierung vor dem Berater.** Hauptwert: gesparte Beraterzeit am Anfang eines Falls. Zwei Zeitquellen: (a) bei geeigneten Fällen entfällt das Abfragen der Voraussetzungen, (b) bei ausgeschlossenen Fällen entfällt das Erstgespräch. Risiko: falsch Ausgeschlossene. | 16.11.2026 | Sebastian |
| E4 | Größe im Szenario: **40 Interessenten pro Monat** (480 im Jahr), Annahme; entspricht einer regionalen Kammer. | 16.11.2026 | Sebastian |
| E5 | Online-Netzwerk mit variablen Kosten und nebenberuflichen Coaches. **Aus dem Szenario genommen mit E10**; bleibt als Skalierungsoption (Kapitel 6). | 16.11.2026 | Sebastian |
| E6 | Zwei getrennte **Zusatzposten**, nicht im Basisfall: (1) Antragsvorbereitung (15 min je geeignetem Fall), (2) **mehr Interessenten durch den rund um die Uhr erreichbaren Chat**, +15 %. Die Bezeichnung „Lead-Effekt“ wird nicht verwendet. | 16.11.2026 | Sebastian |
| E7 | Idee, nicht bewertet und nicht im ROI: Der Navigator ist abstrakt ein wiederverwendbares System für **geführtes Ausfüllen von Formularen**. Mit extern pflegbaren Regeln und Texten könnten weitere Prozesse bedient werden. Heute nicht gebaut (Befund B10). Gehört in die nächsten Schritte (Kapitel 6). | 16.11.2026 | Sebastian |
| E9 | Zwei KPIs (Erfolgskennzahlen) im Betrieb: **Anteil falsch ausgeschlossener Interessenten** (Sicherheit) und **Berater-Minuten pro Erstgespräch** (Nutzen). Ergänzend: Interessenten pro Monat, Anteil der Dialoge bis zum Ergebnis. | 16.11.2026 | Sebastian nach E8 |
| E10 | Betreiber im Szenario ist die **IHK-Gründungsberatung** (regionale Kammer, angestellte Berater, als fachkundige Stelle nach § 93 Abs. 2 SGB III bestätigt sie die Tragfähigkeit). Der Navigator ist ein Werkzeug für eine bestehende Organisation, kein Gründungspitch. | 16.11.2026 | Sebastian („go“) |
| E11 | Folge aus E10: Der Zusatzposten „mehr Interessenten“ wird **nicht in Euro** gerechnet, weil die Gründungsberatung der IHK für Gründer in der Regel kostenlos ist. Er wird als Reichweite beschrieben und über den KPI Interessenten pro Monat gemessen. | 16.11.2026 | Sebastian nach E8 |

## Annahmentabelle (Basisfall, 1 Jahr, Gesamtkosten der Kammer)

Alle Werte sind **Annahme**, außer wo „gemessen“ oder „belegt“ steht.

| Größe | Wert | Art |
|---|---|---|
| Interessenten pro Monat | 40 (480 im Jahr) | Annahme (E4) |
| Anteil, der den Navigator nutzt | 80 % | Annahme |
| Anteil mit brauchbarem Ergebnis (Chat abgeschlossen) | 80 % | Annahme (Tests: 9 von 9 Dialogen mit vorgesehenem Ergebnis abgeschlossen, nur synthetische Eingaben) |
| Anteil ausgeschlossener Fälle | 35 % | Annahme |
| Beraterzeit Erstscreening heute | 25 min | Annahme |
| Beraterzeit zum Lesen des mitgebrachten Fahrplans (ausgedruckt oder als PDF; keine automatische Übergabe) | 2 min | Annahme |
| Beraterzeit Erstgespräch bei ausgeschlossenen Fällen | 30 min | Annahme, entfällt vollständig |
| Berater-Stundensatz (angestellt, voll belastet) | 55 € | Annahme |
| Falsch ausgeschlossene Interessenten | 3 % | Annahme (gemessen: 0 von 10 Testfällen, statistisch nicht belastbar) |
| Folgekosten je falsch Ausgeschlossenem | 1 Beraterstunde (55 €) | Annahme (Klärung und Nacharbeit; entgangene Beratung nicht in Euro) |
| Laufzeit eines Dialogs | 6 bis 67 s | gemessen (Lauf 4, feste Antworten, nicht die Antwortzeit echter Nutzer) |
| Ergebnis richtig (Zuständigkeit und Status) | 9 von 9 | gemessen (Lauf 4, synthetisch; T10 ohne vorgesehenes Ergebnis); aktueller Stand der Anwendung 8 von 9 (Regressionslauf 17.11., T03 Auslesefehler ohne falsches Ergebnis) |

**Wertformel:** Fälle × Nutzung × brauchbar × (Anteil geeignet × (Screening − Lesezeit) + Anteil ausgeschlossen × Erstgespräch) ÷ 60 × Stundensatz − Fälle × Nutzung × brauchbar × Fehlausschluss × Folgekosten. Wertträger: „Interessent, bei dem der Berater das Erstscreening nicht mehr selbst macht oder das Erstgespräch ganz entfällt“. Gesparte Zeit zählt nur dann als Geld, wenn die Kammer sie für weitere Beratung nutzt (mehr Gründer je Berater, Wartezeiten kürzer).

## Kosten (Gesamtkosten)

| Posten | Betrag | Art |
|---|---|---|
| Einmalig: Einrichtung und Konfiguration (40 h × 60 €) | 2.400 € | Annahme |
| Einmalig: Inhaltsprüfung der Quellen (10 h × 70 €) | 700 € | Annahme |
| Einmalig: Datenschutz und Governance (8 h × 60 €) | 480 € | Annahme |
| Laufend: Hosting n8n und Qdrant | 180 €/Jahr | Annahme |
| Laufend: Modellkosten (Gemini, 480 Dialoge) | 5 €/Jahr | Annahme (aus OpenRouter später messbar) |
| Laufend: Server für lokalen Guard und Embeddings | 480 €/Jahr | Annahme |
| Laufend: Fachliche Pflege (3 h/Monat × 60 €) | 2.160 €/Jahr | Annahme |
| Laufend: Support und Überwachung (1 h/Monat × 40 €) | 480 €/Jahr | Annahme |
| Laufend: jährliche Governance-Prüfung (4 h × 60 €) | 240 €/Jahr | Annahme |
| **Summe einmalig / laufend / Jahr 1** | **3.580 € / 3.545 € / 7.125 €** | |

## Ergebnis (Basisfall, geschätzt)

- Fälle mit brauchbarem Ergebnis: 307, davon 108 ausgeschlossen und 200 geeignet.
- Gesparte Beraterzeit: 130 Stunden, brutto 7.167 €. Abzug Folgekosten falsch Ausgeschlossener: 507 €. **Netto-Wert: 6.660 € pro Jahr** (13,87 € je Interessent).
- **ROI Jahr 1 (mit Einmalkosten): −7 %. ROI laufend (ab Jahr 2): +88 %.**
- **Break-even:** laufend ab **21 Interessenten pro Monat**, im ersten Jahr einschließlich Einmalkosten ab **43 pro Monat**.
- **Stundensatz und Vergleich zum ersten Entwurf (Coaching-Anbieter mit Studierenden):** Der Stundensatz steigt von 25 € (Student) auf 55 € (angestellter Berater), beides Annahmen. Die Kosten steigen im ersten Jahr von 5.325 auf 7.125 € (angestellte Fachkräfte). Der bessere ROI kommt im Wesentlichen aus dem höheren Stundensatz. Bei 40 €/h wäre der ROI Jahr 1 −32 %, laufend +37 %.

## Sensitivität (ein Wert verändert, ROI Jahr 1 / laufend)

| Größe | niedrig | Basis | hoch |
|---|---|---|---|
| Interessenten pro Monat (20 / 40 / 100) | −53 % / −6 % | −7 % / +88 % | +134 % / +370 % |
| Screening-Minuten (15 / 25 / 40) | −32 % / +36 % | −7 % / +88 % | +32 % / +165 % |
| Berater-Stundensatz (40 / 55 / 75 €) | −32 % / +37 % | −7 % / +88 % | +27 % / +156 % |
| Nutzungsquote (50 / 80 / 100 %) | −42 % / +17 % | −7 % / +88 % | +17 % / +135 % |
| Fehlausschluss (0 / 3 / 8 %) | +1 % / +102 % | −7 % / +88 % | −18 % / +64 % |
| Fachpflege (1,5 / 3 / 6 h/Monat) | +10 % / +170 % | −7 % / +88 % | −28 % / +17 % |

Am stärksten wirken Fallzahl, Screening-Minuten, Stundensatz und Pflegeaufwand. Die Aussage ist bedingt: Ab etwa 21 Interessenten pro Monat deckt der laufende Betrieb sich, wenn Fehlausschluss unter 3 % bleibt und die Fachpflege höchstens drei Stunden im Monat kostet. Die Qualitätsbedingungen (kein falsches „formal erfüllt“, Guard und Fehlerweg aktiv) gelten daneben.

## Zusatzposten (nicht im Basisfall)

| Posten | Annahme | Wirkung |
|---|---|---|
| Antragsvorbereitung (E6 Nr. 1) | 15 Minuten gespart je geeignetem Fall (200 Fälle) | +2.746 € im Jahr; Wert 9.405 €; ROI Jahr 1 **+32 %**, laufend **+165 %** (Break-even laufend ab 15, Jahr 1 ab 30 Interessenten pro Monat) |
| Mehr Interessenten durch den 24/7-Chat (E6 Nr. 2, E11) | +15 % (72 zusätzliche Gründer im Jahr) | **nicht in Euro**; zeigt Reichweite; Messung über Interessenten pro Monat vor und nach dem Start; Annahme ohne Datenbasis |

## Skalierungsszenario Deutschland (Treiberrechnung, kein Prognosewert)

Es gibt **keinen** belegten Betriebs-TCO für Deutschland, deshalb keine Gesamt-ROI-Zahl, sondern Wert je Szenario und TCO-Obergrenze.

| Größe | Wert | Art |
|---|---|---|
| Förderfälle Gründungszuschuss, Jahresdurchschnitt (Bestand) | rund 20.000 (2025), 19.800 (2019) | **belegt**: Statistik der Bundesagentur für Arbeit, zitiert in sozialpolitik-aktuell.de, Abb. IV.57 (Stand 03.09.2026), und Bundestag Drs. 19/24030. Förderfälle im Bestand, nicht Interessenten, nicht Neubewilligungen |
| Interessenten je Förderfall | Faktor 5 (100.000 im Jahr) | Annahme |
| Anteil, der über Kammern (IHK) läuft | 10 % / 25 % / 50 % | Annahme (Rest: Handwerkskammern, Steuerberater, Banken, andere Berater) |
| Wert je Interessent (Basisfall) | 13,87 € netto | Rechnung |

| Szenario | Interessenten pro Jahr | Wert netto pro Jahr (Basis) |
|---|---|---|
| 10 % über Kammern | 10.000 | rund 139.000 € |
| 25 % über Kammern | 25.000 | rund 347.000 € |
| 50 % über Kammern | 50.000 | rund 694.000 € |

**TCO-Obergrenze:** Die jährlichen Gesamtkosten dürfen höchstens so hoch sein wie der Wert in der Tabelle (ROI 0). Wie die Kosten über viele Kammern wachsen (Pflege je Kammer, Betrieb, Support), ist nicht modelliert. Die Kosten je Kammer wachsen nicht linear mit den Interessenten.

Hinweis zur Quelle: sozialpolitik-aktuell.de beschreibt Regeln des Zuschusses teils veraltet; für Regeln gilt die Bundesagentur für Arbeit. Nur die Fallzahlen werden verwendet. Die Rolle der IHK als fachkundige Stelle: IHK Berlin („Stellungnahme zum Gründungszuschuss“), Abruf 16.11.2026.

## KPIs im Betrieb (Entwurf, Schwellen sind Annahmen)

| KPI | Warum | Datenquelle und Intervall | Schwelle | Verantwortlich |
|---|---|---|---|---|
| **Anteil falsch ausgeschlossener Interessenten** | Wichtigster Fehlermodus eines Filters; verhindert ein falsches Erfolgsbild, wenn nur Zeitersparnis gemessen wird. | Berater prüft monatlich alle ausgeschlossenen Fälle, deren Nutzer zugestimmt haben (bei 40 Interessenten etwa 14) | über drei Monate (rund 40 Fälle) höchstens 3 %, also höchstens ein Fehlausschluss; jeder Fehlausschluss löst sofort eine Prüfung aus; darüber Regelwerk und Quellen prüfen und Ausschlüsse zunächst an einen Berater übergeben | fachliche Leitung der Gründungsberatung |
| **Berater-Minuten pro Erstgespräch** | Nutzen des Basisfalls. | Stichprobe von 10 Fällen pro Monat, Zeit vor und nach dem Start | mindestens 20 Minuten gespart (Annahme 23) | Leitung Gründungsberatung |
| Interessenten pro Monat (ergänzend) | Bedingung für Break-even und Reichweite. | Zähler in `GN · Betriebsereignis`, monatlich | siehe Break-even | Betrieb |
| Anteil der Dialoge bis zum Ergebnis (ergänzend) | Zeigt Abbrüche und Sackgassen (Befunde B2, B9). | Zähler, monatlich | mindestens 80 % | Betrieb |

**Grenze:** Keine der Schwellen ist gemessen. Datenschutzgrenze: Stichproben mit synthetischen oder einwilligungsbasierten Fällen, keine dauerhafte Speicherung von Nutzereingaben im Betrieb (ADR-010).
