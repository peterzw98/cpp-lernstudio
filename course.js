window.CPP_COURSE = {
  version: 1,
  title: "C++ Lernstudio",
  subtitle: "Dein Lernweg vom 4. bis 15. November 2026",
  stages: [
    {
      id: "tag-01", date: "2026-11-04", title: "Referenzen sicher verstehen", topic: "Grundlagen", minutes: 75,
      intro: "Du hast einfache Schleifen und Klassen bereits aufgebaut. Heute festigst du die Übergabe von Daten an Funktionen. Lies im Referenz-Zettel zuerst die Referenzparameter und die Übersicht über Funktionsparameter; die spezielle Array-Referenz-Syntax kann warten.",
      goals: ["Wert, Referenz und Pointer bei Parametern unterscheiden", "Rückgabewert und Veränderung eines Arguments auseinanderhalten", "const für lesende Parameter begründen"],
      resourceIds: ["words", "references"],
      tasks: [
        { id: "tag-01-a", kind: "text", title: "Verstehen: Was verändert das Original?", prompt: "Erkläre mit eigenen Worten den Unterschied zwischen int x, int& x und int* x als Funktionsparameter. Kann eine void-Funktion eine Variable des Aufrufers verändern? Begründe deine Antwort.", hint: "Denke getrennt über die Parameter und den Rückgabewert nach.", original: false },
        { id: "tag-01-b", kind: "code", title: "Originalübung 1: Struktur und zwei Funktionen", prompt: "Öffne die vollständige Originalaufgabe „Worte sortieren“. Bearbeite heute nur die dort beschriebene Struktur sowie verkehrt und tausche als Referenz-Variante. Entscheide, welche Parameter const sein können. Schreibe hier deinen Code hinein; das vollständige Sortierprogramm folgt in Etappe 2.", original: true },
        { id: "tag-01-c", kind: "text", title: "Prüfen: Zwei Elemente ausprobieren", prompt: "Teste beide Funktionen mit zwei Elementen. Notiere Eingabewerte, erwartetes Ergebnis und beobachtetes Ergebnis. Warum muss tausche seine Argumente verändern können, während verkehrt sie nur liest? Falls du den Code noch nicht ausgeführt hast, schreibe das dazu.", original: false }
      ],
      wrapup: "Du bist bereit für die nächste Etappe, wenn du die beiden Funktionen selbst schreiben und ihre Parametertypen erklären kannst. Offene Fragen darfst du hier im Antwortfeld notieren."
    },
    {
      id: "tag-02", date: "2026-11-05", title: "Worte sortieren fertigstellen", topic: "Grundlagen", minutes: 90,
      intro: "Heute setzt du die Funktionen aus Etappe 1 zum vollständigen Programm zusammen. Die Originalaufgabe bleibt die maßgebliche Aufgabenstellung; die Lernfragen helfen dir nur beim Aufteilen.",
      goals: ["Die Referenz-Variante der Originalübung vervollständigen", "Pointerparameter und ihre Aufrufe anwenden", "&, *, . und -> am eigenen Code erklären"],
      resourceIds: ["words", "references"],
      tasks: [
        { id: "tag-02-a", kind: "text", title: "Vorbereiten: Übergabe und Zugriff", prompt: "Welche Stellen ändern sich, wenn du die Referenzparameter deiner beiden Hilfsfunktionen durch Pointerparameter ersetzt? Beschreibe den Aufruf und den Zugriff auf ein Struktur-Member.", original: false },
        { id: "tag-02-b", kind: "code", title: "Originalübung 1: Vollständiges Programm", prompt: "Vervollständige die Originalübung mit Prüfung der Befehlszeile, Befüllen des Struktur-Arrays, Sortierschleifen und Ausgabe. Zeige zuerst deine Referenz-Variante. Ergänze danach die Pointer-Varianten der zwei Hilfsfunktionen und die passenden Aufrufe; gemeinsamen Code musst du hier nicht doppelt einfügen.", original: true },
        { id: "tag-02-c", kind: "text", title: "Prüfen: Reihenfolge und ursprüngliche Position", prompt: "Prüfe bereits sortierte Wörter, umgekehrte Reihenfolge und gleiche Wörter. Stimmen sowohl Sortierreihenfolge als auch die zu jedem Wort gespeicherte ursprüngliche Position? Notiere außerdem, was bei fehlenden oder zu vielen Argumenten passiert.", original: false }
      ],
      wrapup: "Die Etappe ist geschafft, wenn beide Übergabevarianten funktionieren und du ihre Unterschiede ohne Vorlage erläutern kannst."
    },
    {
      id: "tag-03", date: "2026-11-06", title: "Referenzen zurückgeben", topic: "Grundlagen", minutes: 100,
      intro: "In der nächsten Originalübung liefert eine Suchfunktion eine Referenz auf gespeicherte Daten. Lies dazu den Abschnitt „Referenzen als Returnwert“. Bearbeite zunächst die Grundversion der Aufgabe.",
      goals: ["Eine Referenz auf ein vorhandenes Element zurückgeben", "Die Lebensdauer des zurückgegebenen Elements beachten", "Arraybelegung und Kapazität unterscheiden"],
      resourceIds: ["count", "references"],
      tasks: [
        { id: "tag-03-a", kind: "text", title: "Verstehen: Was kommt aus suche zurück?", prompt: "Was ist der Unterschied zwischen einem Wert als Rückgabe und einer Referenz als Rückgabe? Warum ist eine Referenz auf eine lokale Hilfsvariable als Ergebnis problematisch? Beziehe deine Erklärung auf die Suchfunktion der Originalaufgabe.", original: false },
        { id: "tag-03-b", kind: "code", title: "Originalübung 2: Zahlen zählen", prompt: "Implementiere die vollständige Grundversion von „Zahlen zählen“ mit den beiden Strukturen, suche, drucke und dem Hauptprogramm. Beachte die Vorgaben zum Anlegen eines bisher unbekannten Wertes und zur Kapazitätsprüfung. Die Zusatzaufgabe zum sortierten Einfügen und eine STL-Lösung gehören heute nicht zum Tagesziel.", original: true },
        { id: "tag-03-c", kind: "text", title: "Prüfen: Neue und bekannte Werte", prompt: "Teste wiederholte Zahlen, eine einzelne Zahl und die Kapazitätsgrenze. Notiere mindestens einen vollständigen Test mit erwarteten und beobachteten Häufigkeiten. Erkläre, an welcher Stelle der gespeicherte Zähler tatsächlich erhöht wird.", original: false }
      ],
      wrapup: "Du solltest am Ende erklären können, welches gespeicherte Element die zurückgegebene Referenz bezeichnet und wie lange dieses Element existiert."
    },
    {
      id: "tag-04", date: "2026-11-07", title: "Ein eigenes Array verwalten", topic: "Dynamische Daten", minutes: 90,
      intro: "Heute beginnt Übung 10 der aktuellen Webseite. Ihr PDF heißt historisch uebung13.pdf. Du baust die Grundfunktionen der Array-Klasse auf; die weiteren Teile der vollständigen Aufgabe folgen an den nächsten Tagen. Lies zuerst die kurzen Notizen zu new/delete und Initialisierungslisten.",
      goals: ["Dynamischen Speicher passend anfordern und freigeben", "Member mit einer Initialisierungsliste aufbauen", "Grenzen beim lesenden und schreibenden Zugriff prüfen"],
      resourceIds: ["array", "allocation", "initializers"],
      tasks: [
        { id: "tag-04-a", kind: "text", title: "Verstehen: Wer besitzt den Speicher?", prompt: "Beschreibe den Zusammenhang zwischen Objekt, Pointer-Member und dynamischem Array. Welche Arbeit gehört in den Konstruktor, welche in den Destruktor? Worin unterscheiden sich new/delete und new[]/delete[]?", original: false },
        { id: "tag-04-b", kind: "code", title: "Originalübung 10: Die Grundfunktionen", prompt: "Implementiere aus der Originalaufgabe zunächst nur die Member, den Größen-Konstruktor, Destruktor, getSize, getVal und setVal. Beachte die im PDF geforderten Rückgaben bei ungültigen Indizes. Deklariere lesende Methoden sinnvoll const. Weitere Operatoren und Kopieroperationen sind noch offen.", original: true },
        { id: "tag-04-c", kind: "code", title: "Eigener Test: Gültige und ungültige Indizes", prompt: "Schreibe ein kleines eigenes Test-main für diese Teilversion. Prüfe das erste und letzte gültige Element, ungültige Indizes und ein Array der Größe null. Setze einen Wert, bevor du ihn ausliest. Kopiere die Klasse heute noch nicht; das vollständige Website-main benötigt spätere Teile. Notiere erwartete Ergebnisse als Kommentare.", original: false }
      ],
      wrapup: "Du kannst zeigen, wo das Array entsteht und freigegeben wird. Wenn das noch unklar ist, nutze den morgigen Puffer."
    },
    {
      id: "tag-05", date: "2026-11-08", title: "Wiederholen und aufholen", topic: "Rückblick", minutes: 60,
      intro: "Heute kommt kein neues Thema hinzu. Du nutzt die Zeit, um die ersten Etappen ohne Vorlage abzurufen oder eine offene Teilaufgabe fertigzustellen.",
      goals: ["Bekannten Code ohne Vorlage schreiben", "const an verschiedenen Stellen erklären", "Eine konkrete offene Frage festhalten"],
      resourceIds: ["words", "count", "array", "references"],
      tasks: [
        { id: "tag-05-a", kind: "code", title: "Ohne Vorlage: Funktion und kleine Klasse", prompt: "Schreibe eine Tauschfunktion mit Referenzparametern und deine einfache Zählerklasse neu. Der Zähler soll einen Startwert übernehmen, sich erhöhen lassen und einen lesenden Getter besitzen. Prüfe deine Lösung erst nach dem eigenen Versuch mit deinem bisherigen Code.", original: false },
        { id: "tag-05-b", kind: "text", title: "Verstehen: Die beiden const-Stellen", prompt: "Erkläre const an einem Referenzparameter und const hinter einer Methode. Welche Änderung wird jeweils eingeschränkt? Verwende Beispiele aus deinem eigenen Code.", original: false },
        { id: "tag-05-c", kind: "text", title: "Dein Puffer: Was ist noch offen?", prompt: "Welche Teilaufgabe aus den Originalübungen hast du heute nachgearbeitet? Notiere, was nun funktioniert und welche Frage noch offen ist. Kennzeichne, ob du selbst getestet oder nur den Code durchgesehen hast.", original: false }
      ],
      wrapup: "Ein offener Punkt darf in die nächste Lerneinheit wandern. Bevor du weitergehst, solltest du erklären können, was deine Referenzen und dein Array-Pointer bezeichnen."
    },
    {
      id: "tag-06", date: "2026-11-09", title: "Objekte unabhängig kopieren", topic: "Dynamische Daten", minutes: 90,
      intro: "Lies im Zettel zu dynamischen Daten den Teil zum Copy-Konstruktor. Du ergänzt heute deine bisherige Array-Klasse. Die Kenntnisse zu Objektkopien wurden bisher noch nicht abschließend geprüft.",
      goals: ["Eine kopierte Adresse von kopierten Daten unterscheiden", "Einen Copy-Konstruktor für eigenen Speicher schreiben", "Die Unabhängigkeit zweier Objekte nachweisen"],
      resourceIds: ["array", "dynamic"],
      tasks: [
        { id: "tag-06-a", kind: "text", title: "Verstehen: Was soll eine Kopie teilen?", prompt: "Zeichne oder beschreibe zwei Array-Objekte vor und nach dem Kopieren. Was würde bei einer bloßen Kopie des Pointer-Members passieren? Welche Eigenschaft muss deine gewünschte unabhängige Kopie haben?", original: false },
        { id: "tag-06-b", kind: "code", title: "Originalübung 10: Copy-Konstruktor", prompt: "Ergänze in deiner Array-Klasse den geforderten Copy-Konstruktor. Trage hier die aktuelle Klassendeklaration und die neue Implementierung ein, damit die Lösung zusammen mit den Membern überprüfbar ist. Orientiere dich an der vollständigen Originalaufgabe.", original: true },
        { id: "tag-06-c", kind: "code", title: "Eigener Test: Die Kopie ändern", prompt: "Lege ein kleines Original an und setze alle seine Elemente. Erzeuge eine Kopie mit dem Copy-Konstruktor und ändere anschließend einen Wert der Kopie. Zeige mit deinem Test, dass das Original unverändert bleibt. Prüfe zusätzlich eine Kopie eines Arrays der Größe null.", original: false }
      ],
      wrapup: "Du solltest deine beiden Objekte mit zwei getrennten Datenbereichen erklären und die unterschiedlichen Lebensdauern bedenken können."
    },
    {
      id: "tag-07", date: "2026-11-10", title: "Bestehende Objekte zuweisen", topic: "Dynamische Daten", minutes: 120,
      intro: "Heute bearbeitest du die Zuweisung von Array auf Array. Lies dazu den Abschnitt zum operator= im Zettel zu dynamischen Daten. Die Originalaufgabe legt fest, wann neuer Speicher nötig ist.",
      goals: ["Kopier-Konstruktion und Zuweisung unterscheiden", "Vorhandenen Speicher und unterschiedliche Größen berücksichtigen", "Selbstzuweisung und unabhängige Daten prüfen"],
      resourceIds: ["array", "dynamic"],
      tasks: [
        { id: "tag-07-a", kind: "text", title: "Verstehen: Neu anlegen oder schon vorhanden?", prompt: "Was unterscheidet Array b = a; von b = a;, wenn b im zweiten Fall bereits existiert? Beschreibe, was der Zuweisungsoperator über den bisherigen Zustand des linken Objekts berücksichtigen muss.", original: false },
        { id: "tag-07-b", kind: "code", title: "Originalübung 10: Array auf Array zuweisen", prompt: "Implementiere den Zuweisungsoperator von Array auf Array. Beachte Selbstzuweisung, Größenänderungen und die Vorgabe, bei ohnehin gleicher Größe keinen neuen Speicher anzulegen. Entscheide Rückgabetyp, Parametertyp und Rückgabe anhand der üblichen Zuweisungsfunktionalität. Die Zuweisung einer einzelnen Zahl folgt später.", original: true },
        { id: "tag-07-c", kind: "text", title: "Prüfen: Vier wichtige Fälle", prompt: "Dokumentiere deine Tests für gleiche Größen, unterschiedliche Größen, leere Arrays und Selbstzuweisung a = a. Prüfe außerdem, ob eine spätere Änderung des rechten Objekts das linke Objekt unbeabsichtigt mitändert. Füge bei Bedarf den Testcode hier hinzu.", original: false }
      ],
      wrapup: "Eine funktionierende Zuweisung ist mehr als das Kopieren der Werte. Deine Erklärung sollte auch den bisherigen Speicher des Zielobjekts abdecken."
    },
    {
      id: "tag-08", date: "2026-11-11", title: "Vergleichen und addieren", topic: "Operatoren", minutes: 90,
      intro: "Auf der Grundlage deiner Array-Klasse kommen heute zwei Operatoren hinzu. Die vollständige Originalaufgabe enthält weitere Operatoren; die sind damit nicht erledigt, sondern bleiben für einen späteren Lernblock gespeichert.",
      goals: ["Vergleich und Erzeugen eines Ergebnisobjekts unterscheiden", "Passende Parameter, Rückgabetypen und const wählen", "Die vorgegebene Behandlung unterschiedlicher Längen anwenden"],
      resourceIds: ["array", "dynamic"],
      tasks: [
        { id: "tag-08-a", kind: "text", title: "Verstehen: Was verändert der Operator?", prompt: "Vergleiche ==, + und =: Was liefert der jeweilige Operator zurück, und welches Objekt darf oder soll er verändern? Begründe deine Wahl von const für die heutigen lesenden Operationen.", original: false },
        { id: "tag-08-b", kind: "code", title: "Originalübung 10: == und + für zwei Arrays", prompt: "Implementiere heute nur == und + mit zwei Array-Objekten. Lies die Regeln für Gleichheit und für verschieden lange Arrays im Original-PDF genau. Bei + hat das Ergebnis gemäß Aufgabe die Länge des kürzeren Arrays. Halte die übrigen Operatoren als später offen fest.", original: true },
        { id: "tag-08-c", kind: "text", title: "Prüfen: Inhalt, Länge und Unabhängigkeit", prompt: "Notiere Tests für gleiche und unterschiedliche Inhalte, verschiedene Längen und leere Arrays. Zeige bei einer Addition die beiden Operanden vor und nach dem Aufruf sowie das Ergebnis. Welche Belege zeigen, dass die Operanden unverändert bleiben?", original: false }
      ],
      wrapup: "Du kannst unterscheiden, wann ein Ergebnisobjekt entsteht und wann ein bereits existierendes Objekt geändert wird. Die weiteren Teile von Übung 10 bleiben als Original erhalten."
    },
    {
      id: "tag-09", date: "2026-11-12", title: "Vererbung mit Zahlenlosen", topic: "Vererbung", minutes: 120,
      intro: "Beginne die Originalübung „Zahlenlose“. Nutze die Notizen zu virtual, static und Initialisierungslisten gezielt als Nachschlagehilfe. Falls Vererbung noch neu für dich ist, nimm dir zunächst die beiden Klassen dieser Etappe vor.",
      goals: ["Basisklasse und abgeleitete Klasse aufbauen", "Objektweite und klassenweite Daten unterscheiden", "Zugriffsrechte, abstrakte Methoden und Basiskonstruktoren verwenden"],
      resourceIds: ["lots", "virtual", "static", "initializers"],
      tasks: [
        { id: "tag-09-a", kind: "text", title: "Verstehen: Was gehört zu wem?", prompt: "Lies Teile a und b der Originalaufgabe. Welche Daten gehören zu einem einzelnen Los, welche zur ganzen Klasse? Welche Zugriffsrechte sind jeweils gefordert? Erkläre außerdem, weshalb Los selbst nicht direkt als Objekt erzeugbar sein soll.", original: false },
        { id: "tag-09-b", kind: "code", title: "Originalübung 7: Los und ZahlenLos", prompt: "Implementiere die Teile a) Los und b) ZahlenLos vollständig nach dem Original-PDF. Berücksichtige die Initialisierungslisten, benötigte Definitionen klassenweiter Member sowie virtuelle und rein virtuelle Methoden. Beachte die Windows-Hinweise zur Größe der Zufallszahlen im Aufgabenblatt.", original: true },
        { id: "tag-09-c", kind: "text", title: "Prüfen: Konstruktion und Methode", prompt: "Beschreibe deinen Testaufbau für ein ZahlenLos. Welche Klasse initialisiert welche Member? Notiere, wie du die Methode zur Ziehung aufrufst und wie du gewinnRang mit nachvollziehbaren Zahlen überprüfst. Falls du heute nur einen Teil geschafft hast, benenne ihn genau.", original: false }
      ],
      wrapup: "Du kannst an deinem Code zeigen, wo die Basisklasse konstruiert wird und welche Daten pro Objekt beziehungsweise pro Klasse existieren."
    },
    {
      id: "tag-10", date: "2026-11-13", title: "Vererbung anwenden und prüfen", topic: "Vererbung", minutes: 100,
      intro: "Du vervollständigst heute „Zahlenlose“ mit der Statistikklasse und dem Testprogramm. Die kurze Schleife für erste Tests ist eine Lernhilfe; die vollständige Originalvorgabe bleibt im PDF erhalten.",
      goals: ["Eine überschreibende Methode mit der Basismethode kombinieren", "Abgeleitete Objekte über Basisklassen-Pointer verwenden", "Das Löschen der Objekte und ihre Destruktoren nachvollziehen"],
      resourceIds: ["lots", "virtual", "static", "allocation"],
      tasks: [
        { id: "tag-10-a", kind: "text", title: "Verstehen: Aufruf durch einen Basispointer", prompt: "Ein Los-Pointer zeigt auf ein ZahlenLosStat-Objekt. Wie wird entschieden, welche gewinnRang-Methode ausgeführt wird? Welche Rolle spielt der Destruktor beim Löschen über diesen Pointer? Erkläre es an deiner Klassenhierarchie.", original: false },
        { id: "tag-10-b", kind: "code", title: "Originalübung 7: Statistik und Hauptprogramm", prompt: "Ergänze c) ZahlenLosStat und d) das Hauptprogramm der Originalaufgabe. Rufe in der überschreibenden Methode die passende Basismethode auf. Für die ersten eigenen Tests darfst du die Schleife auf zehn Durchläufe verkürzen; kennzeichne diese Änderung. Trage deinen aktuellen Code ein.", original: true },
        { id: "tag-10-c", kind: "text", title: "Prüfen: Stimmen die Statistiken?", prompt: "Notiere die Anzahl deiner Testdurchläufe und die beobachteten Statistiken. Welche Beziehungen zwischen Aufrufszähler und Statistik-Array sollten gelten? Beschreibe, welche Ausgaben beim Löschen auftreten und welche Destruktoren daran beteiligt sind.", original: false }
      ],
      wrapup: "Die Vererbung soll sich am Verhalten des Programms zeigen. Nutze die Ausgaben und Statistiken als Belege und notiere verbleibende Abweichungen."
    },
    {
      id: "tag-11", date: "2026-11-14", title: "Ein Stack aus Listenknoten", topic: "Listen", minutes: 90,
      intro: "Heute beginnst du die Algo-Übung „Stack als Liste“. Zeichne vor dem Programmieren zwei oder drei Knoten mit ihren Pointern. Das vollständige Eingabeprogramm ist Zusatz, wenn nach den Grundoperationen noch Zeit bleibt.",
      goals: ["Listenkopf und Verkettung nachvollziehen", "Einen Stack mit push und pop aufbauen", "Leeren Stack und sichere Löschreihenfolge berücksichtigen"],
      resourceIds: ["stack", "allocation", "references"],
      tasks: [
        { id: "tag-11-a", kind: "text", title: "Vorbereiten: Zeichne die Verkettung", prompt: "Beschreibe oder skizziere einen leeren Stack und einen Stack mit drei Wörtern. Welche Pointer müssen sich bei push und bei pop ändern? Welche Informationen brauchst du noch, bevor du einen Knoten löschst?", original: false },
        { id: "tag-11-b", kind: "code", title: "Original-Algoübung 2: Knoten, push und pop", prompt: "Implementiere nach dem vollständigen Original-PDF die Knotenklasse, die Stack-Klasse mit ihrem Konstruktor sowie push und pop. Beachte die geforderte Sichtbarkeit der Knotenklasse und die Rückgaben bei einem leeren Stack. Die Ein- und Ausgabeschleifen kannst du ergänzen, wenn noch Zeit bleibt.", original: true },
        { id: "tag-11-c", kind: "text", title: "Prüfen: Reihenfolge und leerer Stack", prompt: "Speichere drei Wörter und entnimm sie wieder. Notiere die Reihenfolge und das Ergebnis eines zusätzlichen pop-Aufrufs. Erkläre mit deinem Code, wie du vermeidest, nach dem Löschen eines Knotens noch auf dessen Member zuzugreifen.", original: false }
      ],
      wrapup: "Wenn der Einstieg zu viel Zeit braucht, verschiebe ihn zugunsten sicherer Speicherverwaltung. Der folgende Sonntag bleibt als Puffer verfügbar."
    },
    {
      id: "tag-12", date: "2026-11-15", title: "Rückblick und Übergabe zur Korrektur", topic: "Rückblick", minutes: 60,
      intro: "Heute planst du kein neues Thema ein. Du rufst die wichtigsten Bausteine ohne Vorlage ab, arbeitest einen offenen Punkt nach und sammelst deine Fragen für die gemeinsame Korrektur.",
      goals: ["Wissen ohne Vorlage abrufen", "Eigene Sicherheit anhand von Beispielen einschätzen", "Offene Fragen und überprüfbaren Code weitergeben"],
      resourceIds: ["words", "count", "array", "lots", "stack"],
      tasks: [
        { id: "tag-12-a", kind: "code", title: "Ohne Vorlage: Drei bekannte Bausteine", prompt: "Schreibe eine Referenz-Tauschfunktion, Konstruktor/Destruktor/Copy-Konstruktor deiner Array-Klasse und eine kleine Vererbung mit Basiskonstruktor und virtueller Methode auf. Bearbeite nur die Teile, die du in den bisherigen Etappen schon kennengelernt hast. Kennzeichne unfertige Stellen.", original: false },
        { id: "tag-12-b", kind: "text", title: "Rückblick: Was geht bereits selbstständig?", prompt: "Ordne die Themen Referenzen, const, dynamische Arrays, Kopieroperationen, Operatoren, Vererbung und Listen für dich ein: erklären / mit Hilfe schreiben / selbstständig schreiben / noch nicht bearbeitet. Nenne je ein konkretes Beispiel statt nur einer allgemeinen Einschätzung.", original: false },
        { id: "tag-12-c", kind: "text", title: "Für die Korrektur: Deine offenen Fragen", prompt: "Welchen offenen Punkt hast du heute nachgearbeitet? Welche Fehler bleiben, und welche Stellen soll ich besonders prüfen? Beschreibe, welche Programme du tatsächlich ausgeführt hast. Speichere anschließend deinen Lernstand über die Exportfunktion und gib mir diese Datei zur Korrektur.", original: false }
      ],
      wrapup: "Der Export ist deine Übergabe zur gemeinsamen Korrektur. Er bedeutet keine automatische fachliche Bewertung. Weitere Operatoren, Bitoperationen, Templates, Bäume und Backtracking folgen in späteren Lernblöcken."
    }
  ]
};
