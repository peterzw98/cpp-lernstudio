# Konzept: C++ Lernstudio mit Theorieblöcken

Stand: 24.11.2026. „(Meine Wahl)“ markiert Entscheidungen, die du nicht selbst getroffen hast.

## Wozu

Du schreibst am 19.12.2026 die Klausur C++/Algo. Die bisherige App hat dich verloren, weil die Theorie fehlte und du sie dir selbst zusammengoogeln musstest. Du hast bis Originalübung 10 (Etappe 6) gearbeitet.

## Ziele

- Die App lehrt die Theorie selbst, in Blöcken von 60–90 Minuten.
- Codebeispiele erklären jedes Konzept, möglichst anhand der Übungsaufgaben des Professors.
- Falschen Code finden und berichtigen, spielerisch.
- Nach jedem Block eine Übung: Pflicht oder optional.
- Jede Aufgabe hat eine Lösung, mit der du deine Antwort vergleichst.

Regel für alle Inhalte: Eine Aufgabe verlangt nichts, was nicht vorher in diesem oder einem früheren Block erklärt wurde.

Nicht-Ziele: Compiler in der App, automatische Benotung, Server, Konten. Auch nicht: alles, was die Klausur-Checkliste als „nicht gefordert“ nennt.

Es wäre misslungen, wenn die Theorie nur aufs Skript verweist, Beispielcode nicht kompiliert oder alte Antworten verschwinden.

## Wege (gewählt: A)

- **A, gewählt:** Bestehende Offline-App umbauen. Lässt die meiste Zeit für Inhalte.
- B: zusätzlich Code ausführen. Braucht einen lokalen Server.
- C: erst Block 1 als Probe. Früheres Feedback, spätere Fertigstellung.

## Aufbau eines Blocks

Ein Block hat 4–6 Abschnitte, danach die Übung.

1. **Warum brauche ich das?** Kurze Einordnung mit Klausurbezug.
2. **Erklärung** in einfacher Sprache, Speicherbilder als Textskizze.
3. **Beispielcode:** vollständig, kommentiert, mit Ausgabe. Wo es passt, Schritt für Schritt aus der Übung des Professors entwickelt.
4. **Minispiel** zum Abschnitt (siehe unten).
5. **Merkkasten:** Formulierung in der Angabe → Sprachkonstrukt → Code. Genau das prüft die Klausur.

Damit die Übungen noch etwas abfragen, zeigt die Theorie Teile der Originalaufgabe oder eine verwandte Aufgabe, nie die komplette Lösung der anschließenden Pflichtübung. (Meine Wahl)

Zeit: 60–90 Minuten gelten für Theorie und Minispiele. Übungen haben eine eigene Zeitangabe.

## Minispiele

Alle werten sofort und offline aus und erklären die richtige Antwort.

| Spiel | Ablauf |
|---|---|
| **Bugjagd** | Fehlerhafte Codezeile anklicken, dann aus 3 Korrekturen wählen |
| **Was kommt raus?** | Ausgabe des Codes vorhersagen und eintippen |
| **Lückencode** | 1–3 fehlende Stellen eintippen |
| **Konzept erkennen** | Formulierung aus einer Angabe → richtiges Konstrukt wählen |

Der frei geschriebene Korrekturcode kommt zusätzlich in den Übungen vor und wird per Lösungsvergleich geprüft; freien C++-Code kann die App nicht zuverlässig bewerten.

Punkte (meine Wahl): 10 XP beim ersten Versuch, 5 XP bei späteren, 20 XP für eine bearbeitete Pflichtübung, 10 XP für eine optionale. Keine XP fürs Öffnen von Lösungen. Jedes Spiel und jede Aufgabe zählt nur einmal. Vier Ränge: Pointer-Neuling, Speicher-Pilot, Klassen-Architekt, Klausur-Profi. Keine Serien oder Strafen: Ein Pausentag soll nicht wieder die Motivation kosten.

Falsch gelöste Spiele landen unter **„Nochmal üben“** und verschwinden dort nach einer richtigen Antwort.

## Übung und Lösungsvergleich

- Markierung „Pflicht“ oder „Optional“, Pflicht zuerst.
- Ein Block ist abschließbar, wenn alle Minispiele beantwortet und alle Pflichtübungen verglichen sind. Optionale zählen nicht.
- „Lösung vergleichen“ wird nach einer eigenen Eingabe frei. Auch „Ich komme nicht weiter“ samt Begründung zählt als Eingabe.
- Vergleich: eigene Antwort und Musterlösung nebeneinander, am Handy untereinander. Zusätzlich Punkte-Checkliste, typische Fehler und Erklärung.
- Selbsteinschätzung: *sitzt / wackelt / nochmal*. „Wackelt“ und „nochmal“ erscheinen unter „Nochmal üben“.
- Lösungen des Professors unverändert und mit Quelle. Eigene Lösungen sind als eigene gekennzeichnet.

## Blockplan

Keine festen Kalendertage; die App zeigt die Tage bis zum 19.12. und einen Vorschlag von 5 Terminen pro Woche. Alle Blöcke sind jederzeit offen.

| # | Thema | Beispiele aus | Übung |
|---|---|---|---|
| 1 | Pointer, Referenzen, `const`, `.` oder `->` | C++ Ü1, Ü2 | optional |
| 2 | Klassen, Initialisierungslisten, `this`, Get/Set, Strings | Ü5 | Pflicht |
| 3 | Statische Member, `friend`, Default-Parameter | Ü7 | optional |
| 4 | `new`/`delete`, Destruktor, Copy-Konstruktor | Ü9, Ü10 | Pflicht |
| 5 | Zuweisung, Selbstzuweisung, Größenänderung | Ü10 | Pflicht |
| 6 | Operatoren I: Rechnen, Vergleich, `+=`, unär | Ü8, Ü10 | Pflicht |
| 7 | Operatoren II: `[]`, `<<`, `>>`, Typumwandlung, gemischt | Ü8, Ü11, Ü12 | optional |
| 8 | Bit-Operationen auf dynamischem Array | eigene | Pflicht |
| 9 | Vererbung I: Konstruktoren, Zugriffsrechte, Vatermethoden | Ü6, Ü7 | Pflicht |
| 10 | Vererbung II: virtuell, rein virtuell, `clone` | Ü4 (ohne Grafik), Ü7 | Pflicht |
| 11 | Einfach verkettete Listen, Stack, Queue | Algo 2–4 | Pflicht |
| 12 | Vererbung mit Listen (112-Punkte-Typ) | eigene | Pflicht |
| 13 | Exceptions und Templates | Ü21, Ü22, Ü24, Ü26 | Pflicht |
| 14 | Bäume mit Templates und Rekursion | Algo 9, 15 | Pflicht |
| 15 | Backtracking I: Rucksack, Geldwechseln | Folien, Algo 19 | optional |
| 16 | Backtracking II: Graphen, beste Lösung, Abschneiden | Algo 20 | Pflicht |
| P1 | Probeklausur C++-Teil (93 min, 187 Punkte) | eigene | Pflicht |
| P2 | Komplette Probeklausur (120 min, 240 Punkte) | eigene | Pflicht |

Die Probeklausuren sind eigene Aufgaben im Stil der Checkliste, mit Timer, Lösung und Punkteraster.

## Daten

- Neue Kursdaten liegen in einer Datei je Block; der Build setzt weiterhin eine einzige HTML-Datei zusammen.
- **Neuer Speicherschlüssel.** Der alte Stand enthält auch den alten Kurs und würde den neuen sonst überdecken. Der alte Schlüssel wird nur gelesen, nie geändert oder gelöscht.
- Alte Antworten erscheinen unter „Archiv“. Alte Exportdateien lassen sich dort ebenfalls laden.
- Damit der Browser denselben Speicher findet, bleiben beide bisherigen Dateipfade erhalten: `dist/index.html` und `C++-Lernstudio.html`. Vor dem ersten Ersetzen wird die alte HTML gesichert.
- Neuer Export enthält zusätzlich Spielergebnisse, XP, Vergleiche und Selbsteinschätzung. PDFs darin entfallen, sie liegen ohnehin in der App. (Meine Wahl)
- Der Fragenpaket-Import entfällt: Neue Inhalte kommen mit einem neuen Build. (Meine Wahl)
- Importe werden wie bisher streng geprüft; ein fehlerhafter Import ändert nichts.

## Quellen

Theorie wird aus Skripten, Folien und Zetteln von computerix.info erarbeitet, in eigenen Worten mit Kapitelangabe. Originalaufgaben und Musterlösungen kommen mit Quelle in die private App. Keine Veröffentlichung.

## Prüfung

- Jeder eigene Beispielcode, jede Musterlösung und jede Bugjagd-Korrektur kompiliert mit `g++ -Wall -Wextra`. Angezeigte Ausgaben stammen aus echten Läufen.
- Absichtlich falscher Code ist markiert und wird auf genau den behaupteten Fehler geprüft.
- Ein automatischer Test prüft: jeder Block hat Theorie, Spiele, Übung, Lösung, Quellen; IDs sind eindeutig; jedes Spiel hat eine gültige Antwort.
- Tests für Speicherung, Export/Import, Archiv, Freischaltung und XP.
- Sichtprüfung im Browser, Desktop und Handybreite, Tastaturbedienung.
- Abgleich jedes Punktes der Klausur-Checkliste mit mindestens einem Block.

## Lieferung

1. Umgebaute App mit Blöcken 1–4
2. Blöcke 5–8
3. Blöcke 9–12
4. Blöcke 13–16
5. Probeklausuren und Checklisten-Abgleich

Jede Lieferung ist nutzbar. Block-IDs und Aufgaben-IDs bleiben danach stabil, damit Fortschritt erhalten bleibt.

## Dem Umsetzer überlassen

Layoutdetails im bestehenden Stil, genaue Spielinhalte, Datenformat und Dateinamen.
