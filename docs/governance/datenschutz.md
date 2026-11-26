# DSGVO-Inventar: Gründungs-Navigator

Stand: 16.11.2026 · **Keine Rechtsberatung, nicht von einer Fachperson geprüft** · Begriffe und Kürzel: `docs/glossar.md` · Szenario: Verantwortlicher ist die IHK-Gründungsberatung, die den Navigator einsetzt.

**Grundentscheidung:** Alle Tests und das Demo laufen **nur mit synthetischen Daten**. Der Navigator ist ein Prototyp und verarbeitet keine echten Personendaten. Das ist eine bewusste Entscheidung und steht im Chat-Hinweis („nur Testdaten“). Das Inventar beschreibt, was bei echten Nutzern anfiele.

## 1. Welche Daten entstehen

| Datenart | Beispiel | Besonderheit |
|---|---|---|
| Freitext des Nutzers | „Ich bekomme ALG I und habe Rückenprobleme, Reha …“ | kann **Namen und Gesundheitsangaben** enthalten, auch ungefragt (Testfälle T02 Krankheit, T06 Name). Der Nutzer wird gebeten, keine zu nennen; Bot-Nachrichten wiederholen keine Namen und keine Krankheit (getestet). |
| Strukturierte Angaben | Leistungsart, Restanspruch in Tagen, Sperrzeit, Gründungsstatus, geplanter Gründungstag, Tätigkeitsart | Sozialdaten, personenbezogen, wenn einer Person zuordenbar. |
| Angabe V9 „Rehabilitand/in nach § 19 SGB III“ | ja / nein / unbekannt | **Gesundheitsbezug**, möglicher Fall der besonderen Datenkategorie (Art. 9). In echtem Betrieb wäre eine ausdrückliche Einwilligung oder eine andere Rechtsgrundlage zu klären. |
| Fragen im Q&A-Modus | „Was ist eine Sperrzeit?“ | Freitext, kann Personenbezug haben. |
| Technische Daten | Webhook-Anfragen, n8n-Ausführungen, Betriebsereignisse | siehe Abschnitt 3 |

Nicht erhoben: Name, Adresse, Alter, Geschlecht, Konto, Login.

## 2. Datenfluss

1. **Browser:** Der Gesprächsstand liegt nur im Browser-Tab (`sessionStorage`) und endet mit dem Tab. Keine eigene Datenbank, kein Konto.
2. **n8n auf dem eigenen Server** (privates Netz): empfängt Eingaben am Webhook.
3. **Guard** (lokaler Dienst Ollaya mit Modell `winnow:e4b`, ADR-009): prüft Eingaben auf Manipulation, wenn die feste Sperrliste nicht schon entscheidet. Kein Cloud-Aufruf.
4. **Gemini Flash Lite über OpenRouter** (Cloud, Drittanbieter): liest Antworten aus und formuliert Fragen. **Hier verlässt der Nutzertext das eigene Netz** (OpenRouter, dahinter Google). Offengelegt im Chat-Hinweis (ADR-005).
5. **Q&A:** Die Frage wird lokal in einen Suchvektor umgewandelt (`bge-m3` über Ollama, lokal), in der Qdrant-Sammlung `gn_korpus` gesucht (enthält nur öffentliche Quellen, keine Personendaten) und anschließend von Gemini formuliert (Frage plus Quellenauszüge gehen an die Cloud).
6. **Mattermost:** Bei technischen Fehlern geht ein Alarm mit Workflow, Fehlerklasse, Node, Zeitpunkt und Execution-ID. **Keine Nutzertexte.** Fällt Mattermost aus, geht dieselbe Meldung als Mail über das SMTP-Konto des Betreibers an die Betreiberadresse (ADR-010). Dafür kommt kein weiterer Datentyp hinzu, wohl aber ein weiterer Empfänger: der Anbieter des Mailkontos.

## 3. Speicherung

| Ort | Was | Wie lange |
|---|---|---|
| Browser-Tab | Gesprächsstand | bis der Tab schließt |
| n8n, erfolgreiche Läufe | nichts (seit 16.11.2026) | nicht gespeichert (ADR-010) |
| n8n, **fehlgeschlagene und manuelle** Läufe | vollständige Ausführungsdaten, **können Nutzertext enthalten** | globales Pruning, 14 Tage bzw. 10.000 Ausführungen (`live-einstellungen-stufe4.md` (im Projekt-Repository)). Gegenprobe live am 16.11.2026: Die älteste gespeicherte Ausführung stammt vom 02.11.2026 23:15 (rund 14 Tage alt, 1155 Ausführungen insgesamt). Die Einstellung selbst ist über die API nicht lesbar |
| n8n, Betriebsereignisse (`GN · Betriebsereignis`) | nur bereinigte Felder (Ereignis, Workflow, Zeit, Fehlerklasse, Node, Execution-ID) | wie n8n-Ausführungen, 14 Tage bzw. 10.000 |
| OpenRouter und Google | **nicht geprüft**, ob Eingaben gespeichert oder zum Training genutzt werden | unbekannt |
| Repo (privat) | Quellcode, Testprotokolle mit synthetischen Dialogen | dauerhaft; keine Zugangsdaten im Export |

## 4. Getroffene Entscheidungen

- Nur synthetische Testdaten, im Chat sichtbar gekennzeichnet.
- Datenminimierung: keine Abfrage von Name, Adresse, Alter; Eingabe auf 1000 Zeichen begrenzt.
- Kein Konto, keine eigene Datenbank, Gesprächsstand nur im Browser.
- Lokaler Guard und lokale Embeddings, damit nicht alles in die Cloud geht.
- Erfolgreiche Läufe werden nicht gespeichert; Alarme enthalten keine Nutzertexte.
- Wechsel von einem lokalen auf ein Cloud-Modell wurde bewusst getroffen und offengelegt (ADR-005).
- Für echten Betrieb empfohlen: Speicherung von Nutzereingaben in fehlgeschlagenen Läufen abschalten oder auf wenige Stunden begrenzen.

### Annahme für das fiktive Betriebsszenario

Für externe Dienstleister, die personenbezogene Daten im Auftrag der IHK verarbeiten, wurden im Szenario die erforderlichen Auftragsverarbeitungsverträge (AVV) vor Betriebsbeginn abgeschlossen. Das ist eine Szenarioannahme, kein Nachweis tatsächlicher Verträge mit den im Prototyp eingesetzten Anbietern und keine Aussage über eine vollständige Datenschutzprüfung.

## 5. Bewusst nicht behandelt (Prototyp)

| Thema | Stand |
|---|---|
| Rechtsgrundlage für die Verarbeitung (Einwilligung, Art. 6), besondere Kategorien (Art. 9, V9) | offen |
| Auftragsverarbeitung mit OpenRouter und Google; Drittlandübermittlung | **nicht geprüft** |
| Ob Anbieter Eingaben speichern oder zum Training nutzen | **nicht geprüft** |
| Löschkonzept und Aufbewahrungsfristen über das n8n-Pruning hinaus | offen |
| Betroffenenrechte (Auskunft, Löschung, Widerspruch) | offen |
| Datenschutz-Folgenabschätzung | offen |
| Verzeichnis der Verarbeitungstätigkeiten, Datenschutzbeauftragte(r) | offen |

## 6. Grenzen

Dieses Inventar beschreibt ein Szenario. Es gibt keinen Betrieb mit echten Nutzern. Eine rechtliche Prüfung steht aus.
