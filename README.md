# C++ Lernstudio

Eine lokale Lernapp für die C++-Klausurvorbereitung. Die erste Ausgabe enthält zwölf Etappen mit insgesamt 36 Aufgaben: Verständnisfragen, Codefelder und eigene Testnachweise. Die Etappen ergänzen die vollständigen Originalaufgaben des Professors.

## Öffnen und lernen

Öffne `dist/index.html` direkt im Browser. Du brauchst keine Installation, keinen Server und kein Backend. Die gebündelte HTML-Datei funktioniert offline und enthält auch die PDFs.

Der Browser speichert deine Antworten lokal in seinem eigenen Profil. Sichere deinen Stand regelmäßig über den Antwortexport als JSON-Datei. Beim Wechsel des Browsers oder Computers kannst du diesen Export wieder importieren. Das Löschen von Browserdaten kann lokal gespeicherte Antworten entfernen.

Der Antwortexport enthält deine Antworten, die zugehörigen Fragen und die Original-PDFs. Du kannst diese Datei zur Durchsicht weitergeben. Die App führt C++-Code nicht aus und vergibt keine automatische Note; es gibt keinen eingebauten Compiler.

Persönliche Antworten gehören nicht ins Repository. Dateien mit dem Namen `CPP-Lernstand-*.json` sind deshalb auch in Unterordnern ausgeschlossen.

## Originalmaterial

Die App enthält fünf vollständige Originalaufgaben, sechs Lernzettel und die Klausur-Checkliste. Die Aufgaben und Lernzettel stammen von [computerix.info](https://www.computerix.info/), der Lehrseite von Klaus Kusche. Die Urheberschaft verbleibt beim Professor; das private Repository dient der persönlichen Lernorganisation. Quellen, Seitenzahlen und Prüfsummen sind in `materials.json` verzeichnet.

Die Material-IDs für Fragenpakete sind:

| ID | Material |
| --- | --- |
| `words` | C++-Übung 1: Worte sortieren |
| `count` | C++-Übung 2: Zahlen zählen |
| `array` | C++-Übung 10: Rechenoperationen auf dynamischen Arrays |
| `lots` | C++-Übung 7: Zahlenlose |
| `stack` | Algo-Übung 2: Stack als Liste |
| `references` | Referenzen |
| `initializers` | Initialisierungslisten |
| `allocation` | `new` und `delete` |
| `dynamic` | Objekte mit dynamischen Daten |
| `virtual` | Virtuelle Methoden |
| `static` | Statische Member und Methoden |
| `exam` | Klausur-Checkliste C++ und Algo |

Die aktuelle C++-Übung 10 hat auf der Website den älteren PDF-Dateinamen `uebung13.pdf`.

## Fragenpakete ergänzen

Fragenpakete lassen sich getrennt von den persönlichen Antworten importieren und exportieren. Sie verwenden das Format `cpp-lernstudio-questions` mit `version: 1` und einem `course`-Objekt. Ein Paket kann neue Etappen ergänzen. Bereits beantwortete Fragen dürfen dabei nicht nachträglich eine andere Bedeutung erhalten: Behalte ihre IDs und Inhalte bei und vergib für neue Fragen neue IDs.

Ein kleines Paket mit einer zusätzlichen Etappe:

```json
{
  "format": "cpp-lernstudio-questions",
  "version": 1,
  "course": {
    "version": 1,
    "title": "C++ Lernstudio",
    "subtitle": "Vertiefung nach dem ersten Lernblock",
    "stages": [
      {
        "id": "bonus-01",
        "date": "2026-11-16",
        "title": "Referenzen vertiefen",
        "topic": "Grundlagen",
        "minutes": 30,
        "intro": "Übertrage dein Wissen auf eine neue Funktion.",
        "goals": ["Eine passende Parameterübergabe begründen"],
        "resourceIds": ["references"],
        "tasks": [
          {
            "id": "bonus-01-a",
            "kind": "text",
            "title": "Parameter wählen",
            "prompt": "Eine Funktion soll ein großes Objekt nur lesen. Welchen Parametertyp wählst du und warum?",
            "original": false
          }
        ],
        "wrapup": "Erkläre, was const an diesem Parameter bewirkt."
      }
    ]
  }
}
```

`resourceIds` verweist auf die oben aufgeführten, bereits vorhandenen Materialien. Dieses Beispiel ergänzt eine eigene Verständnisfrage und verändert keine Originalaufgabe.

## Entwicklung

Für Änderungen am Quellcode genügt Node.js ab Version 20. Es gibt keine zusätzlichen Abhängigkeiten und keinen notwendigen Installationsschritt.

```sh
npm test
npm run build
```

Der Build erzeugt `dist/index.html`. Die Quelldateien, PDFs, WEBP-Dateien und der fertige Ordner `dist` gehören in das private Repository. Persönliche Antwortexporte, Zugangsdaten und lokale Hilfsdateien gehören nicht hinein.
