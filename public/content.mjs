export const QUESTION = 'Sollte das Vetorecht im UN-Sicherheitsrat abgeschafft werden?';
export const POSITIONS = [
  { id: 'abolish', label: 'Abschaffen', short: 'Abschaffen', color: '#2456d5' },
  { id: 'limit', label: 'Einschränken', short: 'Einschränken', color: '#5980df' },
  { id: 'keep', label: 'Beibehalten', short: 'Beibehalten', color: '#122b50' },
  { id: 'unsure', label: 'Noch unentschieden', short: 'Unentschieden', color: '#9da9bc' }
];
export const PHASES = [
  { id: 'P1', title: 'Einstieg und Position', short: 'Der Ausgangspunkt', lesson: 1, duration: '0–10 Min.', heading: 'Eine Mehrheit.\nUnd trotzdem kein Beschluss.', description: 'Bevor wir urteilen, schauen wir auf eine Entscheidung, die Fragen aufwirft.', task: 'Entscheide zunächst für dich. Deine Position darf sich im Verlauf verändern.' },
  { id: 'P2', title: 'Bucharbeit I', short: 'Die Spielregeln', lesson: 1, duration: '10–32 Min.', heading: 'Frieden als Ziel.\nMacht als Voraussetzung?', description: 'Erschließt an den Buchseiten, wie die UN aufgebaut ist und welche Rolle der Sicherheitsrat übernimmt.', task: 'Lies S. 468–469 zunächst selbst. Vergleicht anschließend eure Ergebnisse in der Gruppe.' },
  { id: 'P3', title: 'Sicherheitsrat', short: 'Am Verhandlungstisch', lesson: 1, duration: '32–56 Min.', heading: 'Ihr habt eine Stimme.\nUnd Verantwortung.', description: 'Verhandelt über Maßnahmen im fiktiven Staat Noria. Welche Lösung findet Unterstützung?', task: 'Vertretet eure Modellrolle, sucht einen Kompromiss und gebt eine gemeinsame Delegationsstimme ab.' },
  { id: 'P4', title: 'Auswertung', short: 'Was hat sich verändert?', lesson: 1, duration: '56–75 Min.', heading: 'Ein Beschluss\nist erst der Anfang.', description: 'Legt eure Rollen ab. Prüft, was die Abstimmungsregel verändert hat und was sie nicht lösen kann.', task: 'Haltet Beobachtungen fest und entwickelt ein vorläufiges persönliches Urteil.' },
  { id: 'P5', title: 'Wiederabruf und Theorie', short: 'Zwei Erklärungsansätze', lesson: 2, duration: '0–13 Min.', heading: 'Macht verstehen.\nKooperation erklären.', description: 'Ruft euer Wissen ab und betrachtet die Simulation mit Realismus und Institutionalismus.', task: 'Beginne ohne Unterlagen. Wende anschließend beide Erklärungsansätze auf eure Beobachtungen an.' },
  { id: 'P6', title: 'Bucharbeit II und Reformen', short: 'Die Reformwerkstatt', lesson: 2, duration: '13–35 Min.', heading: 'Eine bessere Regel.\nAber welche?', description: 'Untersucht Reformbedarf, Vorschläge und Hürden anhand von S. 484–485.', task: 'Belegt eure Aussagen am Buch und prüft einen Reformvorschlag anhand der Urteilskriterien.' },
  { id: 'P7', title: 'Diskussion und Urteil', short: 'Deine Entscheidung', lesson: 2, duration: '35–58 Min.', heading: 'Jetzt zählt\ndeine Begründung.', description: 'Wägt Argumente ab und beantwortet die Problemfrage in einem eigenen, materialgestützten Urteil.', task: 'Nutze mindestens zwei Kriterien, zwei Material- oder Fallbezüge und einen gewichtigen Einwand.' },
  { id: 'P8', title: 'Abschluss und Feedback', short: 'Was bleibt?', lesson: 2, duration: '58–60 Min.', heading: 'Was du mitnimmst.\nWas wir besser machen.', description: 'Sichere deine Ergebnisse und gib Rückmeldung zur gemeinsamen Unterrichtsarbeit.', task: 'Bewerte die sieben Bereiche und nenne einen konkreten Verbesserungsvorschlag.' }
];
export const GROUPS = [
  { id: 'china', name: 'China', code: 'CHN', letter: 'A', flag: '🇨🇳' },
  { id: 'france', name: 'Frankreich', code: 'FRA', letter: 'B', flag: '🇫🇷' },
  { id: 'russia', name: 'Russland', code: 'RUS', letter: 'C', flag: '🇷🇺' },
  { id: 'uk', name: 'Vereinigtes Königreich', code: 'GBR', letter: 'D', flag: '🇬🇧' },
  { id: 'usa', name: 'USA', code: 'USA', letter: 'E', flag: '🇺🇸' }
];
export const CRITERIA = [
  { id: 'effectiveness', name: 'Wirksamkeit', question: 'Erleichtert die Regel angemessene Entscheidungen und deren Umsetzung?', detail: 'Ein angenommener Beschluss ist noch kein erfolgreicher Schutz der Bevölkerung.' },
  { id: 'legitimacy', name: 'Legitimität', question: 'Ist die Verteilung der Entscheidungsrechte gerechtfertigt?', detail: 'Berücksichtigt Gleichheit, Repräsentation und die Perspektive betroffener Menschen.' },
  { id: 'feasibility', name: 'Durchsetzbarkeit', question: 'Welche rechtlichen Schritte und welche politische Zustimmung braucht die Reform?', detail: 'Unterscheidet einen wünschenswerten Vorschlag von seiner Realisierung.' },
  { id: 'stability', name: 'Stabilität', question: 'Welche Folgen hat die Regel für Kooperation, Akzeptanz und Eskalationsrisiken?', detail: 'Prüft auch, ob mächtige Staaten Entscheidungen mittragen würden.' }
];
export const BOOKS = {
  book1: { title: 'Ziele und Aufbau der UN', pages: [468, 469], focus: 'S. 468: Ziele und Grundsätze. S. 469: Sicherheitsrat und Generalversammlung.', materials: 'M2b und M3', reading: '6 Minuten lesen und markieren, danach 9 Minuten gemeinsam bearbeiten.' },
  book2: { title: 'Reformbedarf und Reformhürden', pages: [484, 485], focus: 'Lesefokus: Text von M15, M16 und M17b. Die Grafik und weitere Abschnitte sind Zusatzmaterial.', materials: 'M15, M16 und M17b', reading: '17 Minuten für Lesen, Belege und gemeinsame Antworten.' }
};
export const TASKS = {
  book1: [
    { key: 'goals', title: '01 / Herausarbeiten', label: 'Drei Ziele der UN', prompt: 'Formuliert drei Ziele in eigenen Worten. Nennt jeweils den zugehörigen Artikel oder Abschnitt.', placeholder: 'Ziel · eigene Erklärung · Artikel/Abschnitt' },
    { key: 'compare', title: '02 / Vergleichen', label: 'Zwei Organe im Vergleich', prompt: 'Vergleicht Sicherheitsrat und Generalversammlung hinsichtlich Mitgliedschaft und Aufgaben.', placeholder: 'Sicherheitsrat: …\nGeneralversammlung: …' },
    { key: 'tension', title: '03 / Erläutern', label: 'Gleichheit und Sonderrechte', prompt: 'Erläutert das Spannungsverhältnis zwischen souveräner Gleichheit und den besonderen Befugnissen der fünf ständigen Mitglieder. Belegt eure Erklärung mit beiden Seiten.', placeholder: 'Spannungsverhältnis …\nMaterialbeleg …' }
  ],
  book2: [
    { key: 'reasons', title: '01 / Herausarbeiten', label: 'Warum reformieren?', prompt: 'Arbeitet zwei Reformgründe heraus. Unterscheidet Entscheidungsfähigkeit und Repräsentation und nennt Materialbelege.', placeholder: 'Problem · Kategorie · Materialbeleg' },
    { key: 'procedure', title: '02 / Erklären', label: 'Der Weg zur Chartaänderung', prompt: 'Erklärt anhand von M16 die zwei Schritte einer Chartaänderung. Welche Rolle spielen die fünf ständigen Mitglieder?', placeholder: 'Erster Schritt …\nZweiter Schritt …\nBesondere Hürde …' },
    { key: 'assessment', title: '03 / Beurteilen', label: 'Was würde die Abschaffung lösen?', prompt: 'Beurteilt, welche Probleme aus M15/M17b eine Abschaffung des Vetos lösen könnte und welche bestehen blieben. Nutzt mindestens zwei Kriterien und einen gewichtigen Einwand.', placeholder: 'Kriterium 1 …\nKriterium 2 …\nEinwand und Gewichtung …' }
  ]
};
export const SOLUTIONS = {
  book1: [
    'Die UN soll Frieden und internationale Sicherheit wahren, die Achtung der Menschenrechte fördern und internationale Zusammenarbeit ermöglichen (Art. 1). Art. 2 nennt unter anderem souveräne Gleichheit und friedliche Streitbeilegung.',
    'Die Generalversammlung umfasst alle UN-Mitglieder mit je einer Stimme. Sie berät und spricht in Friedens- und Sicherheitsfragen überwiegend Empfehlungen aus. Der Sicherheitsrat hat 15 Mitglieder und die Hauptverantwortung für Frieden und internationale Sicherheit; er kann verbindliche Entscheidungen treffen.',
    'Rechtliche Gleichheit souveräner Staaten steht neben ungleichen institutionellen Befugnissen: fünf Staaten besitzen ständige Sitze und ein besonderes Blockaderecht. Die Rechtfertigung dieser Ordnung und ihre Folgen sind Gegenstand politischer Bewertung.'
  ],
  book2: [
    'Reformbedarf betrifft sowohl Blockaden der Entscheidungsfindung als auch die Repräsentation heutiger Weltregionen. Eine Abschaffung des Vetos verändert nicht automatisch die Verteilung ständiger Sitze.',
    'Art. 108 verlangt zuerst die Zustimmung von zwei Dritteln der UN-Mitglieder in der Generalversammlung. Danach müssen zwei Drittel der Mitglieder nach nationalem Verfahren ratifizieren, einschließlich aller fünf ständigen Ratsmitglieder.',
    'Begründete Urteile können unterschiedlich ausfallen. Mehrheitsentscheidungen könnten erleichtert werden. Umsetzung, Ressourcen, Akzeptanz und Repräsentationsfragen bleiben eigenständig zu prüfen. Die Kriterien müssen begründet gewichtet werden.'
  ]
};
export const ROLES = {
  china: { headline: 'Souveränität und überprüfbare Entscheidungen', interests: ['Schutz der Zivilbevölkerung durch verlässliche Hilfswege.', 'Keine unkontrollierte Ausweitung des Mandats.', 'Unabhängige Prüfung der Verantwortlichkeiten.'], redline: 'Ein offenes Mandat für militärisches Eingreifen findet eure Unterstützung nicht.', compromise: 'Gezielte Sanktionen kommen infrage, wenn Belege, Ausnahmen und eine Überprüfung festgelegt sind.' },
  france: { headline: 'Schutz und gemeinsame Handlungsfähigkeit', interests: ['Rascher Schutz der bedrohten Zivilbevölkerung.', 'Gemeinsame Reaktion auf dokumentierte Gewalt.', 'Klare, überprüfbare und zeitlich begrenzte Maßnahmen.'], redline: 'Ein Beschluss ohne konkrete Schutzwirkung reicht euch nicht.', compromise: 'Ihr unterstützt humanitäre Ausnahmen und eine Überprüfung nach 30 Tagen.' },
  russia: { headline: 'Einfluss und Schutz eines Partners', interests: ['Den Einfluss auf einen politischen Partner in Noria erhalten.', 'Hilfslieferungen ermöglichen und Leid begrenzen.', 'Eine einseitige Zuschreibung von Verantwortung vermeiden.'], redline: 'Sanktionen gegen benannte Partner ohne unabhängige Prüfung lehnt ihr zunächst ab.', compromise: 'Eine unabhängige Untersuchung, überprüfbare Auflagen und zeitlich begrenzte Maßnahmen können eure Position verändern.' },
  uk: { headline: 'Rechtsgrundlage und überprüfbare Wirkung', interests: ['Ein rechtlich klar begrenztes Mandat.', 'Zugang für humanitäre Hilfe.', 'Gezielte Maßnahmen mit Berichtspflichten.'], redline: 'Unklare Zuständigkeiten und unkontrollierte Folgen akzeptiert ihr nicht.', compromise: 'Eine kurze Laufzeit und eine unabhängige Überprüfung machen Zustimmung wahrscheinlicher.' },
  usa: { headline: 'Schutz, Handlungsspielraum und Ressourcen', interests: ['Gewalt gegen Zivilpersonen begrenzen.', 'Politischen Handlungsspielraum wahren.', 'Aufgaben und Ressourcen für die Umsetzung klären.'], redline: 'Unbegrenzte Verpflichtungen ohne Umsetzungskonzept lehnt ihr ab.', compromise: 'Gezielte Sanktionen mit klaren Ausnahmen und verbindlichen Berichten kommen infrage.' }
};
export const RESOLUTION = 'Der Sicherheitsrat stellt eine Bedrohung des Friedens fest und beschließt nach Kapitel VII ein Waffenembargo sowie gezielte Reisebeschränkungen und das Einfrieren von Vermögenswerten dokumentiert verantwortlicher Akteure in Noria. Humanitäre Lieferungen sind ausgenommen. Ein unabhängiger Bericht soll die Maßnahmen nach 30 Tagen überprüfen. Dieser Entwurf ermächtigt nicht zum Einsatz militärischer Gewalt.';
export const REFORMS = [
  { id: 'keep', title: 'Veto beibehalten', type: 'Bestehende Regel', text: 'Die fünf ständigen Mitglieder behalten ihr besonderes Blockaderecht.', opportunity: 'Kann die Mitwirkung und Zustimmung mächtiger Staaten absichern.', challenge: 'Blockaden und ungleiche Entscheidungsbefugnisse bleiben bestehen.', route: 'Keine Änderung des Vetorechts erforderlich.' },
  { id: 'abolish', title: 'Veto abschaffen', type: 'Chartaänderung', text: 'Sachentscheidungen kommen ohne besonderes Blockaderecht einzelner Staaten zustande.', opportunity: 'Mehrheitsentscheidungen können erleichtert werden.', challenge: 'Akzeptanz und Umsetzung gegen den Willen mächtiger Staaten bleiben zu prüfen.', route: 'Änderung der UN-Charta nach Art. 108; eine neue Abstimmungsregel muss festgelegt werden.' },
  { id: 'legal', title: 'Veto rechtlich begrenzen', type: 'Reformvorschlag', text: 'Ein genau festgelegter Ausnahmebereich schränkt die Nutzung des Vetos rechtlich ein.', opportunity: 'Könnte ausgewählte Blockaden verhindern und die Bindung der Großmächte teilweise erhalten.', challenge: 'Wer stellt verbindlich fest, dass ein Ausnahmefall vorliegt?', route: 'Bei Änderung der Charta-Regel ebenfalls Art. 108.' },
  { id: 'voluntary', title: 'Freiwillig verzichten', type: 'Politische Selbstverpflichtung', text: 'Vetomächte verpflichten sich politisch zur Zurückhaltung bei Massenverbrechen.', opportunity: 'Politische Veränderung ohne Änderung des Wortlauts der Charta möglich.', challenge: 'Die Verlässlichkeit einer freiwilligen Verpflichtung im Konfliktfall ist offen.', route: 'Freiwillige politische Zusage; der Verzicht ist keine rechtliche Abschaffung. Bezug: französisch-mexikanische Initiative.' }
];
export const RUBRIC = [
  ['entry', 'Einstieg', 'Der Einstieg hat mich neugierig gemacht und die Problemfrage wurde klar.'],
  ['structure', 'Aufbau', 'Ich wusste, wie die einzelnen Phasen zur Problemfrage beitragen.'],
  ['learning', 'Erarbeitung', 'Ich konnte die Materialien verstehen und habe fachlich dazugelernt.'],
  ['discussion', 'Diskussion', 'Ich konnte mich beteiligen und hatte Argumente zur Verfügung.'],
  ['judgement', 'Urteil', 'Ich kann jetzt ein eigenes begründetes Urteil formulieren.'],
  ['handout', 'Handout', 'Die Lernübersicht hilft mir beim späteren Weiterlernen.'],
  ['delivery', 'Durchführung', 'Die Gruppe hat verständlich und gut organisiert durch die Stunden geführt.']
];
export const SOURCES = [
  ['UN · Abstimmungsregeln', 'https://main.un.org/securitycouncil/en/content/voting-system'],
  ['UN-Charta · vollständiger Text', 'https://www.un.org/en/about-us/un-charter/full-text'],
  ['UN · Ukraine-Abstimmung vom 25.02.2022', 'https://dppa.un.org/en/news/this-week-in-dppa-19-25-february-2022'],
  ['UN · Resolution 2728 vom 25.03.2024', 'https://www.un.org/unispal/en/document/security-council-demands-immediate-ceasefire-in-gaza-25mar24'],
  ['UN · Generalversammlungsdebatte nach einem Veto', 'https://mandates.un.org/mandate/A/RES/76/262'],
  ['UN · Keine eigene stehende Armee', 'https://ask.un.org/faq/177270'],
  ['bpb · UN und Theorieansätze', 'https://www.bpb.de/shop/zeitschriften/izpb/569465/80-jahre-vereinte-nationen-idee-und-struktur-moeglichkeiten-und-grenzen/'],
  ['Frankreich · Freiwillige Begrenzung des Vetos', 'https://www.diplomatie.gouv.fr/fr/presse-et-ressources/decouvrir-et-informer/actualites/encadrer-l-usage-du-veto-reformer-le-conseil-de-securite']
];
export const GLOSSARY = [
  ['Resolution', 'Ein förmlicher Beschluss beziehungsweise ein förmliches Dokument eines UN-Organs. Seine Rechtswirkung hängt unter anderem von Organ, Inhalt und Rechtsgrundlage ab.'],
  ['Veto', 'Die Gegenstimme eines ständigen Sicherheitsratsmitglieds kann die Annahme einer Sachentscheidung verhindern. Eine Enthaltung ist kein Veto.'],
  ['Sanktionen', 'Maßnahmen wie Waffenembargos, Reisebeschränkungen oder das Einfrieren von Vermögenswerten. Art. 41 betrifft Maßnahmen ohne Waffengewalt.'],
  ['Souveräne Gleichheit', 'Die rechtliche Gleichheit souveräner Staaten. Sie bedeutet nicht, dass alle Staaten in jedem UN-Organ dieselben Befugnisse besitzen.'],
  ['Realismus', 'Erklärungsansatz, der staatliche Sicherheit, Interessen und Machtverhältnisse betont.'],
  ['Institutionalismus', 'Erklärungsansatz, der untersucht, wie gemeinsame Regeln, Information und verlässliche Erwartungen Kooperation ermöglichen.'],
  ['Ratifikation', 'Die völkerrechtliche Bestätigung eines Vertrags beziehungsweise einer Änderung nach dem jeweiligen nationalen Verfahren.'],
  ['Legitimität', 'Die begründete Rechtfertigung einer Ordnung oder Entscheidung. Unterschiedliche Maßstäbe und Perspektiven können zu unterschiedlichen Bewertungen führen.']
];
