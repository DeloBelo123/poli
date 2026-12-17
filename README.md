# Veto-Labor

Lokale Unterrichts-App für zwei Q2-Stunden zur Frage: **Sollte das Vetorecht im UN-Sicherheitsrat abgeschafft werden?**

## Start

Node.js ab Version 22 muss installiert sein. Im Projektordner:

```sh
npm install
npm start
```

Danach **http://localhost:4173** öffnen. Auf diesem Mac kann auch `Starten.command` doppelt angeklickt werden. Der Server bleibt offen, solange das Terminalfenster läuft. Mit Ctrl+C beenden.

## Unterricht durchführen

1. Die Moderation startet über **`?type=1`** (z. B. `http://localhost:4173/?type=1`). Das legt automatisch einen echten, leeren Kursraum an (bzw. öffnet den zuletzt moderierten Raum auf diesem Gerät) und zeigt die Moderationsansicht mit QR-Code.
2. QR-Code über **QR anzeigen** in der Moderationsleiste an die Tafel beamen. Lernende scannen ihn und landen direkt in der Lernenden-Ansicht (`?room=CODE&type=2`) auf ihrem iPad. Die App zeigt einen Link zur lokalen WLAN-Adresse an. Alle Geräte müssen denselben erreichbaren Rechner verwenden. Schul-WLANs können Verbindungen zwischen Geräten blockieren. Eine Veröffentlichung im Internet wurde nicht eingerichtet.
3. Lernende scannen den QR-Code (oder geben den Raumcode auf der Startseite ein) und sind sofort anonym im Raum — kein Name, keine Anmeldung nötig. Die Tischgruppe (A–E) wählen sie erst in P2 über den Gruppen-Button; sie wird für die Simulation den ständigen Ratsmitgliedern zugeordnet.
4. In der Moderation die nächste Phase auswählen und **jetzt freigeben** drücken. Auswahl allein öffnet zunächst eine Vorschau.
5. In P2/P6 erscheinen die Original-Buchseiten, Aufgaben und Gruppenantworten. Die Lösungen über **Sicherung freigeben** erst nach der Bearbeitung öffnen. Gruppenbeiträge lassen sich gezielt am Beamer teilen.
6. In P3 verhandeln die Gruppen. Pro Delegation wird eine Stimme gespeichert. Die Stimmen bleiben bis zur Freigabe blind. **Abstimmung freigeben** zeigt den Vergleich mit/ohne Veto. Runde 2 ermöglicht eine erneute Verhandlung und Abstimmung.
7. Mit **Steuerung** den Timer bedienen und den Arbeitsstand prüfen. **Gesprächspause** pausiert alle Abgaben.
8. Eine separat erstellte Präsentation kann daneben verwendet werden; die Moderation schaltet die passenden App-Phasen bewusst frei. Der QR-Code in der Moderationsleiste (**QR anzeigen**) kann jederzeit erneut an die Tafel gebeamt werden.
9. In P7 schreiben die Lernenden ihr persönliches Urteil. Die Anfangs- und Schlussverteilungen können anonym gemeinsam verglichen werden.
10. Am Ende von P7 öffnen die Lernenden ihre Lernübersicht. Über den Druckdialog kann die Übersicht als PDF gespeichert werden. Das separat in OpenDesign erstellte Handout kann zusätzlich verwendet werden.

**Demo:** „Das Labor erkunden“ legt einen klar gekennzeichneten Demoraum mit 18 Beispielteilnehmenden und einer Modellabstimmung an. Die Demo öffnet alle Phasen für die Vorschau. Für den Unterricht einen neuen echten Kursraum erstellen.

## Speicherung

- Räume, Gruppenantworten und persönliche Abgaben werden in `.data/rooms.json` gespeichert und nach einem Neustart wieder geladen.
- Der Moderationszugang und der jeweilige Lernendenzugang liegen im lokalen Browserspeicher. Zum Fortsetzen denselben Browser verwenden. Ein Einladungslink verleiht keine Moderationsrechte.
- Unabgegebene Textentwürfe bleiben zusätzlich auf dem jeweiligen Gerät gespeichert.
- Der Kursdatenexport ist der Moderation vorbehalten. Er enthält Antworten, aber keine Zugangsschlüssel.
- Diese erste Fassung ist für die lokale Nutzung vorbereitet. Es gibt keine Cloud-Anmeldung und kein externes Backend.

## Unterrichtsphasen

| Phase | Inhalt | Zeit |
|---|---|---|
| P1 | Einstieg und Position | Einheit 1, 0–10 |
| P2 | Bucharbeit I, S. 468–469, Sicherung | 10–32 |
| P3 | Sicherheitsrat: Rollen und Simulation | 32–56 |
| P4 | Auswertung und Zwischenfazit | 56–75 |
| P5 | Wiederabruf und Theorie | Einheit 2, 0–13 |
| P6 | Bucharbeit II, S. 484–485, Reformen | 13–35 |
| P7 | Diskussion und Urteil | 35–58 |

Die fünf Lernendengruppen sind nicht an eine feste Personenzahl gebunden. Die zehn gewählten Ratssitze werden transparent mit sieben Ja-, zwei Nein-Stimmen und einer Enthaltung modelliert. Die Rolleninteressen und Noria sind ausdrücklich fiktive didaktische Annahmen.

## OpenDesign

`docs/01-prompt-praesentation.txt` zuerst mit den vier Originalseiten aus `public/assets/book/` an OpenDesign geben. Anschließend im gleichen Chat `docs/02-prompt-handout.txt` verwenden. `docs/unterrichtsvertrag.json` hält gemeinsame Phasennamen, Zeiten und Aufgaben fest. `docs/make-prompts.mjs` regeneriert die Promptdateien aus diesen App-Inhalten.

## Aufbau und Prüfen

Frontend: HTML, CSS und JavaScript ohne Buildschritt. Backend: Node.js HTTP-Server, Live-Aktualisierung über Server-Sent Events, atomare lokale JSON-Speicherung. QR-Codes: `qrcode`.

```sh
npm run check
npm test
```

Die Tests prüfen den Unterrichtsablauf mit 18 Lernenden, flexible Gruppengrößen, Zugriffsgrenzen, Phasensperren, blinde Stimmen, Veto/Enthaltung/Mindestmehrheit, gemeinsame Buchantworten, privaten Urteilsexport und Wiederaufnahme nach neuem Laden des Servers.

Fachliche Quellen stehen in der App unter **Wissen & Quellen** und in `public/content.mjs`.
