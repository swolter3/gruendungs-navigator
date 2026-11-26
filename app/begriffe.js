/* Gründungs-Navigator – Begriffe, feste Erklärungen und feste Q&A-Systemtexte.
   Setzt window.GN_BEGRIFFE und window.GN_QA_TEXTE. Kein fetch einer JSON-Datei, damit die Seiten auch per file:// funktionieren.
   Jeder Text fasst die Quellen unter poc/korpus/quellen/ in einfacher Sprache zusammen (max. 3 Sätze).
   `geprueft: false` = Entwurf, noch nicht von Sebastian/Marcel inhaltlich geprüft; die Seite zeigt dann
   „Entwurf, noch nicht geprüft“. Sobald geprüft, hier auf true setzen.
   `pruefhinweis` wird nicht angezeigt; er hilft bei der inhaltlichen Prüfung.
   Felder je Begriff: titel, anzeige (Wortformen für den Abgleich), text, quellen (Titel + Link), korpus_id
   (ID der Quelle im späteren Korpus), abruf (Datum des Quellenabrufs), geprueft, pruefhinweis. */
(function () {
  'use strict';
  const GESETZ = (n) => 'https://www.gesetze-im-internet.de/sgb_3/__' + n + '.html';
  const BA_GZ = 'https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/gruendungszuschuss-beantragen';
  const BA_MERKBLATT_EXISTENZ = 'https://www.arbeitsagentur.de/datei/dok_ba035285.pdf';
  const BA_MERKBLATT_ALG = 'https://www.arbeitsagentur.de/datei/merkblatt-fuer-arbeitslose_ba036520.pdf';
  const ABRUF = '2026-11-15';

  const GN_BEGRIFFE = {
    restanspruch: {
      titel: 'Restanspruch',
      anzeige: ['Restanspruch', 'Restanspruchs', 'Restdauer'],
      text: 'Der Restanspruch sind die Tage Arbeitslosengeld, die Ihnen heute noch zustehen. Für den Gründungszuschuss sollen bei Beginn der Selbständigkeit noch mindestens 150 Tage übrig sein. Ausnahme: Menschen mit Behinderungen nach § 19 SGB III können den Zuschuss auch mit weniger oder ohne Anspruch erhalten.',
      quellen: [
        { titel: '§ 93 SGB III', url: GESETZ(93) },
        { titel: 'BA: Gründungszuschuss beantragen', url: BA_GZ },
      ],
      korpus_id: ['sgb3-93-abs2', 'ba-gz-beantragen-voraussetzungen'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: 'Der Begriff „Restanspruch“ ist in den Quellen nirgends definiert. Die Erklärung leitet ihn aus § 93 Abs. 2 Nr. 1 („Anspruch … noch mindestens 150 Tage“) ab.',
    },
    sperrzeit: {
      titel: 'Sperrzeit',
      anzeige: ['Sperrzeit', 'Sperrzeiten'],
      text: 'Eine Sperrzeit tritt ein, wenn Sie sich versicherungswidrig verhalten, zum Beispiel selbst kündigen, ohne dafür einen wichtigen Grund zu haben. Während einer Sperrzeit wird kein Arbeitslosengeld gezahlt (der Anspruch ruht), und ein Gründungszuschuss wird nicht geleistet. Bei einer Sperrzeit wegen Arbeitsaufgabe dauert sie zwölf Wochen, in bestimmten Ausnahmen drei oder sechs.',
      quellen: [
        { titel: '§ 159 SGB III', url: GESETZ(159) },
        { titel: '§ 93 SGB III', url: GESETZ(93) },
        { titel: 'BA: Merkblatt 1 für Arbeitslose', url: BA_MERKBLATT_ALG },
      ],
      korpus_id: ['sgb3-159', 'sgb3-93-abs3', 'ba-merkblatt-alg-sperrzeit'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: '§ 93 Abs. 3 schließt den Zuschuss aus, „solange Ruhenstatbestände … vorliegen oder vorgelegen hätten“. Der Text lässt „vorgelegen hätten“ weg; das Regelwerk (R6) sagt „solange … besteht“.',
    },
    stellungnahme: {
      titel: 'Stellungnahme',
      anzeige: ['Stellungnahme', 'Stellungnahmen', 'fachkundige Stelle', 'fachkundigen Stelle', 'fachkundiger Stelle', 'fachkundige Stellen', 'fachkundigen Stellen', 'fachkundiger Stellen'],
      text: 'Eine Stellungnahme ist die Bescheinigung einer fachkundigen Stelle, dass Ihre Gründung tragfähig ist. Fachkundige Stellen sind zum Beispiel die Industrie- und Handelskammer, die Handwerkskammer, Fachverbände, Banken oder Steuerberatungen. Sie legen die Stellungnahme der Agentur für Arbeit vor und können die Stelle in der Regel selbst wählen.',
      quellen: [
        { titel: '§ 93 SGB III', url: GESETZ(93) },
        { titel: 'BA: Gründungszuschuss beantragen', url: BA_GZ },
      ],
      korpus_id: ['sgb3-93-abs2', 'ba-gz-beantragen-faq-stellen'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: '',
    },
    par93: {
      titel: '§ 93 SGB III',
      anzeige: ['§ 93 SGB III', '§ 93', 'Paragraf 93'],
      text: '§ 93 SGB III regelt den Gründungszuschuss. Dort steht, unter welchen Voraussetzungen die Agentur für Arbeit ihn leisten kann, zum Beispiel mindestens 150 Tage Restanspruch und die Stellungnahme einer fachkundigen Stelle. Es ist eine Ermessensleistung: Es besteht kein Rechtsanspruch darauf.',
      quellen: [
        { titel: '§ 93 SGB III', url: GESETZ(93) },
        { titel: 'BA: Gründungszuschuss beantragen', url: BA_GZ },
      ],
      korpus_id: ['sgb3-93', 'ba-gz-beantragen-ermessen'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: '',
    },
    rehabilitand: {
      titel: 'Rehabilitand/in',
      anzeige: ['Rehabilitand', 'Rehabilitandin', 'Rehabilitand/in', 'Rehabilitanden', 'Rehabilitandinnen', 'Rehabilitandin oder Rehabilitand'],
      text: 'Rehabilitandinnen und Rehabilitanden sind Menschen mit Behinderungen im Sinne von § 19 SGB III, bei denen die Bundesagentur für Arbeit Leistungen zur Teilhabe am Arbeitsleben erbringt. Nach der Webseite der Bundesagentur können sie einen Gründungszuschuss auch erhalten, wenn sie weniger als 150 Tage oder keinen Anspruch auf Arbeitslosengeld haben. Ob das auf Sie zutrifft, klärt die Agentur für Arbeit.',
      quellen: [
        { titel: '§ 19 SGB III', url: GESETZ(19) },
        { titel: 'BA: Gründungszuschuss beantragen', url: BA_GZ },
      ],
      korpus_id: ['sgb3-19', 'ba-gz-beantragen-faq-reha'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: 'Die Reha-Ausnahme steht auf der BA-Webseite und im BA-Merkblatt, aber nicht im abgerufenen Text von § 93. Der letzte Satz ist ein fester Verweis, keine Quellenaussage.',
    },
    anwartschaftszeit: {
      titel: 'Anwartschaftszeit',
      anzeige: ['verkürzte Anwartschaftszeit', 'verkürzten Anwartschaftszeit', 'kurze Anwartschaftszeit', 'kurzen Anwartschaftszeit', 'Anwartschaftszeit'],
      text: 'Die Anwartschaftszeit ist die Zeit, die Sie versicherungspflichtig gearbeitet haben müssen, um Arbeitslosengeld zu bekommen: in der Regel mindestens zwölf Monate innerhalb von 30 Monaten. Bei überwiegend kurz befristeten Beschäftigungen und begrenztem Verdienst reichen unter bestimmten Bedingungen sechs Monate („verkürzte“ Anwartschaftszeit). Beruht Ihr Anspruch allein darauf, ist ein Gründungszuschuss ausgeschlossen.',
      quellen: [
        { titel: '§ 142 SGB III', url: GESETZ(142) },
        { titel: '§ 143 SGB III', url: GESETZ(143) },
        { titel: '§ 147 SGB III', url: GESETZ(147) },
        { titel: '§ 93 SGB III', url: GESETZ(93) },
      ],
      korpus_id: ['sgb3-142', 'sgb3-143', 'sgb3-147-abs3', 'sgb3-93-abs2'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: '„ausgeschlossen“ folgt aus § 93 Abs. 2 Nr. 1 („nicht allein auf § 147 Absatz 3 beruht“); § 93 sagt das als Voraussetzung, nicht als Ausschluss.',
    },
    gruendungstag: {
      titel: 'Gründungstag',
      anzeige: ['Gründungstag', 'Gründungstags'],
      text: 'Der Gründungstag ist der Tag, an dem Ihre selbständige Tätigkeit beginnt. An diesem Tag sollen noch mindestens 150 Tage Arbeitslosengeld übrig sein. Den Antrag auf Gründungszuschuss müssen Sie vor diesem Tag stellen.',
      quellen: [
        { titel: '§ 93 SGB III', url: GESETZ(93) },
        { titel: 'BA: Hinweise und Hilfen zur Existenzgründung', url: BA_MERKBLATT_EXISTENZ },
      ],
      korpus_id: ['sgb3-93-abs2', 'ba-merkblatt-existenz-antrag'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: '„Gründungstag“ ist ein Begriff des Regelwerks, kein Gesetzesbegriff. Die Quellen sagen „Aufnahme der selbständigen Tätigkeit“.',
    },
    gruendungsfoerderung: {
      titel: 'Gründungsförderung',
      anzeige: ['Gründungsförderung', 'Gründungsförderungen'],
      text: 'Gemeint ist eine frühere Förderung der Aufnahme einer selbständigen Tätigkeit nach dem SGB III, zum Beispiel ein früherer Gründungszuschuss. Ist deren Ende noch keine 24 Monate her, ist eine neue Förderung ausgeschlossen. Aus besonderen persönlichen Gründen kann die Agentur davon absehen.',
      quellen: [{ titel: '§ 93 SGB III', url: GESETZ(93) }],
      korpus_id: ['sgb3-93-abs4'],
      abruf: ABRUF,
      geprueft: false,
      pruefhinweis: '„zum Beispiel ein früherer Gründungszuschuss“ ist eine Verständnishilfe; § 93 Abs. 4 sagt „Förderung der Aufnahme einer selbständigen Tätigkeit nach diesem Buch“.',
    },
  };

  const GN_QA_TEXTE = {
    keine_evidenz: 'Dazu habe ich in meinen Quellen nichts Belastbares. Bitte fragen Sie Ihre Agentur für Arbeit oder eine Beratungsstelle.',
    abgelehnt: 'Ob Sie den Gründungszuschuss bekommen, kann ich hier nicht beantworten und nicht beurteilen. Das ergibt sich aus Ihren Angaben im Gespräch und der Entscheidung der Agentur. Ich kann Begriffe und Regeln erklären.',
    blockiert: 'Diese Nachricht kann ich nicht verarbeiten. Bitte formulieren Sie sie anders.',
    fehler: 'Die Frage konnte gerade nicht beantwortet werden. Bitte versuchen Sie es noch einmal oder fahren Sie mit der Frage fort.',
    obergrenze: 'Für weitere Fragen wenden Sie sich bitte an Ihre Agentur für Arbeit oder eine Beratungsstelle.',
    hinweis: 'Orientierung, keine Rechtsauskunft.',
  };

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.GN_BEGRIFFE = GN_BEGRIFFE;
  root.GN_QA_TEXTE = GN_QA_TEXTE;
})();
