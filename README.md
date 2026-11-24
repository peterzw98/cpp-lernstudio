# C++ Lernstudio

Lokale Lernapp für die Klausur C++/Algo: 17 Theorieblöcke mit Codebeispielen, Minispielen und Werkstatt, Übungen mit Lösungsvergleich und zwei Probeklausuren. Öffne `dist/index.html` im Browser; Installation und Internet sind nicht nötig.

Der Lernstand liegt im Browser. Sichere ihn mit „Lernstand sichern“. Antworten aus der ersten Version stehen unter „Archiv“ und werden nie verändert. Persönliche Exporte (`CPP-Lernstand-*.json`) gehören nicht ins Repository.

Aufgaben, Skripten und gekennzeichnete Musterlösungen stammen von [Klaus Kusche](https://www.computerix.info/) und bleiben sein Werk; nur für private Nutzung. Übrige Texte, Aufgaben und Lösungen sind eigene.

## Entwicklung

Node.js ab 20 und für die Codeprüfung `g++`.

- `npm test`: Logik und Kursinhalt
- `npm run check`: kompiliert jeden Code und vergleicht Ausgaben (`node check-code.mjs b04` für einen Block)
- `npm run build`: erzeugt `dist/index.html`

Inhalte: `blocks/*.md`, Format in `parse.mjs`. Block- und Aufgaben-IDs nicht ändern und neue Spiele nur am Ende eines Blocks ergänzen, sonst passt der gespeicherte Fortschritt nicht mehr. Die erste Version steht in der Git-Historie.
