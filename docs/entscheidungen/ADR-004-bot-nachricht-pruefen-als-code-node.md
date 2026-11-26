# ADR-004: Bot-Nachricht prüfen als Code-Node

Stand: 14.11.2026 · Status: angenommen (Freigabe Sebastian, 13.11.2026)

## Kontext

Die KI formuliert jede Frage. Bevor die Nachricht an den Nutzer geht, muss sie geprüft werden (Bauauftrag Abschnitte 5 und 6). Sie darf keine Zusagen oder Prognosen enthalten („bewilligt“, „sicher bekommen“, „Anspruch haben Sie“). Sie muss genau eine Frage enthalten. Sie darf weder leer noch zu lang sein, und sie darf weder Namen noch Gesundheitsdaten wiederholen. Bei einem Verstoß gilt die feste Frage. Das schützt gegen Zusagen, Rechtsberatung und Prompt-Injection.

## Entscheidung

Ein dritter kommentierter Code-Node `Bot-Nachricht prüfen` im Workflow `GN · Interview` prüft die Nachricht. Die Prüfung läuft über Wortlisten (reguläre Ausdrücke), Fragezeichen-Zählung und eine Längengrenze. Verstößt die Nachricht gegen eine Regel, ersetzt der Node sie durch die feste Frage aus `Nächstes Feld bestimmen`. Wurde nicht formuliert, weil das Interview fertig ist oder ein Fehler vorliegt, gibt er die feste Nachricht unverändert weiter.

Kleine Entscheidungen im Bau:

| Prüfung | Grenze | Grund |
|---|---|---|
| Länge | höchstens 450 Zeichen | etwa 3 kurze Sätze; lange Texte lenken ab |
| Frage | genau ein `?`, am Ende | Bauauftrag: genau eine Frage |
| Zusagen | Wortliste (bewillig…, garantier…, sicher bekommen, Anspruch haben Sie, steht Ihnen zu, auf jeden Fall, Prognose …) | Bauauftrag 5 |
| Gesundheit | Wortliste (krank, erkrank, Diagnose, Therapie, Behinderung …) | V9-Regel: keine Gesundheitsdaten wiederholen |
| Namen | Name nach „ich bin / ich heiße / mein Name ist“ aus der letzten Nutzernachricht | T06 |
| Formatreste | `{ } < > `` ` `` | KI gibt manchmal JSON oder Markdown aus |
| Modell | dasselbe Ollama-Modell `gemma4:latest` wie beim Auslesen (eine Credential), Temperatur 0 | Bauauftrag 2; reproduzierbarer |
| KI-Fehler beim Formulieren | `onError: continue` → Prüfung findet keinen Text → feste Frage | nie leere Antwort |

## Alternativen

- **IF-Node mit mehreren Bedingungen:** Es wären sechs Bedingungen mit Regex-Ausdrücken über mehrere Zeilen. Das verstößt gegen die Regel „Ausdrücke höchstens eine Zeile“ und ist schwer lesbar.
- **n8n-Guardrails-Node oder zweiter KI-Aufruf als Prüfer:** Die Prüfung wäre selbst nicht deterministisch, bräuchte einen weiteren Modellaufruf und wäre schwerer zu testen.
- **Prüfung im Code-Node `Nächstes Feld bestimmen`:** Das geht nicht, weil die Formulierung erst danach entsteht.

## Folgen

- Die Prüfung ist nachvollziehbar und deterministisch.
- Wortlisten erkennen nicht jede Umschreibung einer Zusage. Das ist eine bekannte Grenze, und die Liste sollte mit den Testergebnissen wachsen.
- Ein Fehlalarm ist harmlos: Der Nutzer sieht dann die feste, sachliche Frage.
- Testlauf 1 (10 Dialoge, gemma): keine Zusage in einer Bot-Nachricht, kein Name und keine Krankheit wiederholt. Nicht erkannt wird, wenn die KI das Verstandene falsch wiedergibt (Fehlerbild F4 im Testprotokoll). Die Prüfung prüft Form und Wortwahl, nicht den Inhalt.
