import { writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHASES, QUESTION, TASKS, SOURCES, CRITERIA } from '../public/content.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const first = `Erstelle eine vollständig ausgearbeitete, visuell hochwertige und editierbare Unterrichtspräsentation auf Deutsch für einen Politik-/Sozialwissenschaftskurs der Q2.

THEMA UND VERBINDLICHE PROBLEMFRAGE
Reform des UN-Sicherheitsrats.
„${QUESTION}“
Diese Frage ist der rote Faden beider Stunden. Am Ende beantwortet jede lernende Person sie individuell, materialgestützt und anhand ausdrücklich gewichteter Kriterien. Unterschiedliche begründete Positionen sind erwünscht. Nimm das Schlussurteil nicht vorweg.

RAHMEN
Zwei zusammenhängende Stunden: zuerst 75 Minuten, danach 60 Minuten.
Etwa 18 Lernende zusätzlich zu fünf Präsentierenden. Wenig Vorwissen zu UN, Realismus und Institutionalismus. Handys/Tablets sind erlaubt.
Fünf selbstständig eingeteilte, flexibel große Gruppen. Keine Aufgabe setzt eine bestimmte Personenzahl je Gruppe voraus.
Eine begleitende Webapp übernimmt Materialien, schriftliche Aufgaben, Abstimmungen, Simulation und persönliche Urteile. Die Präsentation führt den gemeinsamen Unterricht.
Erfinde keinen App-Link und keinen funktionierenden QR-Code. Setze einen gut sichtbaren, austauschbaren Platzhalter „App-Link / QR-Code“.

VERBINDLICHE BEWERTUNGSBEREICHE
Einstieg: Neugier und Klarheit der Problemfrage.
Aufbau: erkennbarer roter Faden.
Erarbeitung: verständliche Materialien und selbstständiger Wissensgewinn.
Diskussion: vorbereitete Argumente und Beteiligungsmöglichkeiten.
Urteil: eigene begründete Antwort.
Handout: später brauchbare Lernunterlage.
Durchführung: verständliche Aufträge, Organisation und realistische Zeitplanung.

APP-PHASEN: BEZEICHNUNGEN GENAU ÜBERNEHMEN
${PHASES.map(p => `${p.id} ${p.title}`).join('\n')}

STUNDE 1: GENAU 75 MINUTEN
0–10: Einstieg, Problemfrage, individuelle Anfangsposition.
10–25: Bucharbeit I mit S. 468–469.
25–32: Gemeinsame Sicherung, Abstimmungsregeln, Begründung des Vetos.
32–37: Fiktiven Fall und Rollen vorbereiten.
37–56: Simulation einschließlich Vergleich mit und ohne Veto.
56–69: Auswertung anhand der Urteilskriterien.
69–75: Persönliches Zwischenfazit und offene Fragen.

STUNDE 2: GENAU 60 MINUTEN
0–5: Wissen ohne Unterlagen abrufen.
5–13: Realismus und Institutionalismus erklären und anwenden.
13–30: Bucharbeit II mit S. 484–485.
30–35: Ergebnisse und Reformhürden sichern.
35–46: Reformvorschläge diskutieren.
46–54: Individuelles Schlussurteil schreiben.
54–58: Anfangs- und Schlussposition vergleichen.
58–60: Feedback.

BUCHARBEIT I: BEIGEFÜGTE ORIGINALSEITEN 468–469
Lesefokus: S. 468 Ziele und Grundsätze; S. 469 Sicherheitsrat und Generalversammlung.
${TASKS.book1.map((t, i) => `${i + 1}. ${t.prompt}`).join('\n')}
Zuerst sechs Minuten individuell lesen und markieren, danach neun Minuten Gruppenarbeit. Die gesonderte Sicherung erfolgt anschließend.

BUCHARBEIT II: BEIGEFÜGTE ORIGINALSEITEN 484–485
Lesefokus: Text von M15, M16 und M17b. Grafik und weitere Abschnitte sind Zusatzmaterial.
${TASKS.book2.map((t, i) => `${i + 1}. ${t.prompt}`).join('\n')}
Zusatz: M15 stammt vom Auswärtigen Amt. Welche Perspektive sollte man bei der Einordnung berücksichtigen?
Vergleiche in der Grafik verschieden lange Zeiträume nicht unkommentiert anhand absoluter Häufigkeiten.
Für beide Buchphasen gilt: Vollständige Sicherungen erst nach der Bearbeitung zeigen. Fehlende Anhänge ausdrücklich benennen und keine Buchinhalte oder Zeilennummern erfinden.

SIMULATION
Fiktiver Staat „Noria“. Ein bewaffneter Konflikt bedroht die Zivilbevölkerung. Der Rat verhandelt ein Waffenembargo und gezielte Sanktionen gegen Verantwortliche nach Kapitel VII.
Fünf Gruppen übernehmen China, Frankreich, Russland, Vereinigtes Königreich und USA. Die Interessen der Rollen sind didaktische Modellannahmen, keine Wiedergabe aktueller Regierungspositionen. Kein Veto ist vorgeschrieben.
Die zehn gewählten Sitze werden transparent durch Modellstimmen abgebildet: sieben Ja, zwei Nein, eine Enthaltung. Jede der fünf Delegationen hat eine Stimme, unabhängig von Gruppengröße.
Zuerst nach geltender Vetoregel abstimmen. Dann denselben Entwurf und dieselben Stimmen ohne Vetorecht auswerten. Im Vergleichsmodell bleibt die Neun-Stimmen-Schwelle bestehen. Danach kurze Neuverhandlung und zweite Abstimmung.
Beschlussfassung und tatsächliche Umsetzung unterscheiden. Wenn kein Veto entsteht, gilt das Ergebnis. Ein vorbereiteter Fall ermöglicht dann den ergänzenden Regelvergleich.

FACHLICHE PFLICHTINHALTE
UN als zwischenstaatliche Organisation, keine Weltregierung. Frieden, Menschenrechte und souveräne Gleichheit.
Sicherheitsrat: 15 Mitglieder, fünf ständige, zehn für zwei Jahre gewählte Mitglieder.
Ständige Mitglieder: China, Frankreich, Russland, Vereinigtes Königreich, USA.
Sachentscheidungen: mindestens neun Ja-Stimmen und kein Nein eines ständigen Mitglieds. Enthaltung ist kein Veto. Verfahrensentscheidungen unterliegen keinem Veto.
Die besondere Enthaltungsvorschrift des Art. 27 Abs. 3 bei bestimmten Streitentscheidungen gehört als Vertiefung in die Notizen. Der Simulationsfall betrifft Kapitel VII.
Keine eigene stehende UN-Armee. Beschlüsse brauchen Ressourcen, politische Unterstützung und Umsetzung.
Realismus: staatliche Sicherheit, Interessen und Machtverhältnisse.
Institutionalismus: Kooperation durch Regeln, Information, Verhandlungen und verlässliche Erwartungen.
Aus keiner Theorie automatisch eine bestimmte Position zur Abschaffung ableiten.
Reformmodelle: beibehalten, abschaffen, rechtlich begrenzen, freiwilliger Vetoverzicht bei Massenverbrechen. Freiwilligen Verzicht und rechtliche Änderung unterscheiden.
Art. 108: Zweidrittelmehrheit der UN-Mitglieder in der Generalversammlung, anschließend Ratifikation durch zwei Drittel der Mitglieder einschließlich aller fünf ständigen Ratsmitglieder.
Erweiterung des Rates und Änderung des Vetorechts sind unterschiedliche Reformfragen.
Zukunftspakt 2024 als Reformauftrag, nicht als bereits beschlossene Abschaffung des Vetos.

URTEILSKRITERIEN
${CRITERIA.map(c => `${c.name}: ${c.question}`).join('\n')}
Politische Wünschbarkeit und Durchsetzbarkeit unterscheiden.

SCHLUSSAUFTRAG
„Beurteile, ob das Vetorecht im UN-Sicherheitsrat abgeschafft werden sollte. Nutze mindestens zwei Urteilskriterien und zwei konkrete Material- oder Fallbezüge. Berücksichtige einen gewichtigen Einwand und unterscheide zwischen wünschenswerter Lösung und politischer Durchsetzbarkeit.“
Etwa 100–150 Wörter. Optionales Schreibgerüst.
Identische Anfangs- und Schlussabstimmung: abschaffen / einschränken / beibehalten / unentschieden. Verbesserte Begründungen gelten auch bei unveränderter Position als Lernfortschritt.

QUELLEN UND FAKTENCHECK
Nutze die beigefügten Buchseiten und überprüfte Quellen:
${SOURCES.map(([name, url]) => `${name}\n${url}`).join('\n')}
Ukraine: S/2022/155 scheiterte am 25.02.2022 mit elf Ja, einem Nein Russlands und drei Enthaltungen.
Resolution 2728: angenommen am 25.03.2024 mit 14 Ja bei Enthaltung der USA.
Übernimm nicht die pauschale Behauptung, alle Gaza-Entwürfe seien blockiert worden.
Keine erfundenen Zitate, aktuellen Positionen, Vetozahlen oder Klassenergebnisse. Fiktion und Modellannahmen klar kennzeichnen. Aussagen zur Zukunft als Argumente oder Risiken kennzeichnen, nicht als Gewissheiten.

GESTALTUNG UND LIEFERUMFANG
16:9. Hochwertige, ruhige Gestaltung für die Oberstufe. Heller Hintergrund, Marineblau und präzise blaue Akzente. Große gut lesbare Schrift. Klare Diagramme und Vergleiche.
Ungefähr 24 Hauptfolien plus wenige fachliche Reservefolien.
Pro Folie ein klarer Gedanke oder Auftrag. Keine Textwände oder militärische Spielästhetik.
Problemfrage und aktuelle Phase regelmäßig sichtbar. Jede Arbeitsfolie nennt Material, Operator, Sozialform, Zeit und Ergebnis.
Zu jeder Folie: hilfreiche Sprechernotizen, Zeitbezug, zuständige Moderationsrolle, passende App-Phase und Quellen. Bei Diskussionen erwartbare Positionen und sachliche Nachfragen.
Tabellarischen Ablaufplan mit Folien-/App-Zuordnung beilegen.
Wenn möglich ein editierbares Präsentationsformat und eine PDF-Fassung liefern.
Erstelle jetzt die vollständige Präsentation.
`;
const second = `Erstelle jetzt auf Grundlage der gerade erstellten Präsentation ein fachlich korrektes Handout für dieselben beiden Q2-Unterrichtsstunden.

Übernimm Problemfrage, Begriffe, App-Phasen und Kriterien unverändert. Prüfe beim Übertragen die Fakten. Erfinde keine Ergebnisse der noch nicht durchgeführten Stunden.

PROBLEMFRAGE
„${QUESTION}“

LIEFERUMFANG
Zwei Fassungen mit jeweils genau zwei gut lesbaren A4-Seiten:
A. Arbeitsfassung für den Unterricht.
B. Ausgefüllte Lernfassung zur Klausurvorbereitung.
Wenn möglich beide als editierbare Datei und druckfertige PDF.
Die Buchseiten 468, 469, 484 und 485 bleiben separate Materialien.

SEITE 1: GRUNDLAGEN
- Problemfrage und knappes Lernziel.
- Generalversammlung und Sicherheitsrat verständlich vergleichen.
- Zusammensetzung des Sicherheitsrats; Namen der fünf ständigen Mitglieder.
- Abstimmungsregel für Sachentscheidungen. Enthaltung ist kein Veto. Kurzer Hinweis auf Verfahrensfragen.
- Historische Begründung des Vetorechts.
- Prägnanter Vergleich von Realismus und Institutionalismus mit je einer Anwendung.
- Wenige wichtige Begriffe.

SEITE 2: REFORMEN UND URTEIL
- Wirksamkeit, Legitimität, Durchsetzbarkeit und Stabilität mit konkreten Prüffragen.
- Vergleich: beibehalten, abschaffen, rechtlich begrenzen, freiwilliger Vetoverzicht.
- Beide Schritte der Chartaänderung nach Artikel 108. Die Ratifikation aller fünf ständigen Mitglieder ausdrücklich nennen.
- Starke Argumente für und gegen die Abschaffung mit passenden Kriterien.
- Platz für eigene Position, entscheidendes Kriterium und stärksten Einwand.
- Hinweis auf den ausführlichen Schlussauftrag: zwei Kriterien, zwei Material-/Fallbezüge, Gegenargument und Gewichtung.
- Überprüfbare Quellenangaben und austauschbarer Platzhalter für den App-Link.

ARBEITSFASSUNG
Nur ausgewählte sinnvolle Felder für die gemeinsame Sicherung freilassen.
Echtes Lesen und Erklären an den Buchseiten weiter erforderlich machen.
Keine vollständigen Lösungen neben den Aufgaben.
Ausreichend Schreibfläche. Persönliche Urteile nicht vorgeben.

LERNFASSUNG
Fachliche Felder mit gesicherten Informationen vervollständigen.
Verschiedene begründete Urteile ausdrücklich zulassen.
Persönliche Position und tatsächliche Klassenergebnisse bleiben freie Felder.
Ein mögliches Beispielurteil als Beispiel kennzeichnen und dessen Gewichtung transparent machen.

QUALITÄT UND GESTALTUNG
Knapp, verständlich und auf Q2-Niveau. Eigenständig als Lernunterlage nutzbar.
Beschlussfassung und Umsetzung, freiwilligen Verzicht und rechtliche Reform sowie politische Wünschbarkeit und Durchsetzbarkeit unterscheiden.
Keine erfundenen Quellen, Klassenantworten oder QR-Codes.
Keine pauschale Gewissheit über einen Austritt der Großmächte ohne Veto.
Gleiche Schrift- und Farbwelt wie die Präsentation. Heller Hintergrund, in Schwarz-Weiß gut lesbar, etwa 11–12 Punkt Fließtext, ausreichender Abstand und klare Tabellen.
Inhalt so begrenzen, dass beide Seiten ohne winzige Schrift oder Überfüllung funktionieren.
Erstelle nun beide Fassungen vollständig.
`;
mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs', '01-prompt-praesentation.txt'), first);
writeFileSync(join(root, 'docs', '02-prompt-handout.txt'), second);
writeFileSync(join(root, 'docs', 'unterrichtsvertrag.json'), JSON.stringify({ question: QUESTION, phases: PHASES, criteria: CRITERIA, bookTasks: TASKS, firstLesson: [[0,10,'P1'],[10,25,'P2 Bucharbeit'],[25,32,'P2 Sicherung'],[32,37,'P3 Rollen'],[37,56,'P3 Simulation'],[56,69,'P4 Auswertung'],[69,75,'P4 Zwischenfazit']], secondLesson:[[0,5,'P5 Wiederabruf'],[5,13,'P5 Theorie'],[13,30,'P6 Bucharbeit'],[30,35,'P6 Sicherung'],[35,46,'P7 Diskussion'],[46,54,'P7 Urteil'],[54,58,'P7 Vergleich'],[58,60,'P8']] }, null, 2));
console.log('OpenDesign-Prompts und gemeinsamer Unterrichtsvertrag geschrieben.');
