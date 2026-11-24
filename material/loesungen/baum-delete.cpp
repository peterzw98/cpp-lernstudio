// Übung zu Bäumen: Worte zählen (Grundversion + getFirst / getNext + remove)
// Remove-Variante "klassisch"
//
// Aufruf: baum-delete
//
// Klaus Kusche, 2018

#include <iostream>
#include <string>
// für isalpha
#include <cctype>

using namespace std;

// Klasse für einen Baumknoten
class Node
{
  public:
    // jeder darf das Wort und die Anzahl auslesen
    string getWord() const { return word; }
    int getCnt() const { return cnt; }
    
  // Der Rest von "Node" soll nur innerhalb von "Tree" verwendbar sein
  // wir machen daher alles andere privat (==> keiner kann darauf zugreifen)
  // und erklären Tree zum Freund (==> aber Tree darf alles)
  friend class Tree;
  // die Ausgabe-Operatoren müssen auch auf die Member zugreifen können,
  // gehören aber zu keiner Klasse
  // wir schreiben gleich zwei Ausgabe-Operatoren:
  // einen für ein Knoten-Objekt, der nur diesen einen Knoten ausgibt
  friend ostream &operator<<(ostream &outfile, const Node &nodeObj);
  // ... und einen für einen Knoten-Pointer,
  // der den gesamten (Teil-) Baum ab diesem Knoten ausgibt
  // (bzw. nichts ausgibt, wenn er als Pointer den nullptr bekommt)
  friend ostream &operator<<(ostream &outfile, const Node *node);

  private:
    // Normaler Konstruktor:
    // Im neuen Knoten wird das angegebene Wort gespeichert
    // und die Anzahl seiner Vorkommen auf 1 gesetzt
    // Bei Binärbäumen werden neue Knoten immer als Blätter eingefügt,
    // daher haben neue Knoten beim Anlegen nie Söhne
    Node(const string &w) : word(w), cnt(1), left(nullptr), right(nullptr) {}
    // Konstruktor zum Kopieren eines Baumes:
    // Alle Member-Werte werden als Parameter angegeben
    Node(const string &w, int c, Node *l, Node *r) :
      word(w), cnt(c), left(l), right(r) {}
    // Baumknoten soll man weder kopieren noch zuweisen können,
    // nur die Pointer darauf werden kopiert und zugewiesen
    Node(const Node &node) = delete;  
    Node &operator=(const Node &node) = delete;  

    // Achtung: Das remove ändert das Wort in einem Knoten nachträglich
    // ==> kein const mehr!
    string word;          // Nutzdaten: Ein Wort
    int cnt;              // ... und die Anzahl seiner Vorkommen
    Node *left, *right;   // Pointer auf die Söhne
};

// Klasse für einen Baum
class Tree
{
  // wir erlauben dem Ausgabe-Operator für Bäume den Zugriff auf "root"
  friend ostream &operator<<(ostream &outfile, const Tree &tree);

  public:
    // Konstruktor:
    // Ein neuer Baum hat noch keine Knoten
    Tree() : root(nullptr) {}
    // Copy-Konstruktor: Baum rekursiv kopieren (d.h. alle Knoten kopieren)
    Tree(const Tree &orig) : root(copyRec(orig.root)) {}
    // Destruktor: Alle Knoten des Baumes rekursiv löschen
    ~Tree() {
      delRec(root);
    }
    // Die Zuweisung ganzer Bäume (würde Kopieren erfordern) bleibt verboten
    Tree &operator=(const Tree &tree) = delete;

    // zähle das Wort "word":
    // Wenn es schon im Baum vorhanden ist, erhöhe seinen Zähler um 1
    // sonst füge einen neuen Knoten für word in den Baum ein
    void count(const string &word) {
      if (root == nullptr) {
        // der Baum ist bisher leer
        // ==> neuen Knoten erzeugen, er wird neue Wurzel
        root = new Node(word);
      } else {
        Node *ptr;  // der Knoten, den wir uns gerade anschauen
        ptr = root; // oben mit der Wurzel anfangen
        for (;;) {  // und den Baum durchlaufen
          if (ptr->word < word) {
            // zu zählendes Wort muss rechts vom aktuellen Knoten sein
            if (ptr->right == nullptr) {
              // rechts gibt es noch keine Knoten
              // ==> neuen Knoten erzeugen
              // ... und rechts an den aktuellen Knoten hängen
              ptr->right = new Node(word);
              return;  // fertig!
            } else {
              // im nächsten Schleifendurchlauf beim rechten Sohn weitersuchen
              ptr = ptr->right;  
            }
          } else if (ptr->word > word) {
            // dasselbe für links
            if (ptr->left == nullptr) {
              ptr->left = new Node(word);
              return;
            } else {
              ptr = ptr->left;
            }
          } else {
            // ptr->word == word: Wort ist schon im Baum, ptr zeigt darauf
            // Zählerstand erhöhen
            ++(ptr->cnt);
            return;  // fertig!
          }
        } 
      }
    }

    // liefert einen Pointer auf den sortierordnungsmäßig kleinsten Knoten
    // im Baum (oder nullptr, wenn der Baum leer ist)
    Node *getFirst() const {
      if (root == nullptr) {
        return nullptr;
      }

      Node *nodePtr;
      // der sortierordnungsmäßig kleinste ist der am weitesten links
      // ==> gehe immer wieder nach links,
      //     bis der aktuelle Knoten keinen linken Sohn mehr hat:
      //     dann ist er der kleinste
      for (nodePtr = root; nodePtr->left != nullptr; nodePtr = nodePtr->left) {}
      return nodePtr;
    }

    // liefert einen Pointer auf den kleinsten Knoten im Baum,
    // der größer als das Wort "word" ist (d.h. auf den Nachfolger von word)
    // (oder nullptr, wenn es keinen Knoten größer word im Baum gibt)
    Node *getNext(const string &word) const {
      // Pointer auf den gesuchten Knoten:
      // Am Anfang kennen wir noch keinen Knoten größer Word
      Node *result = nullptr;
      // Pointer auf den aktuellen Knoten:
      // Wir beginnen oben im Baum
      Node *nodePtr = root;

      // Steige im Baum nach unten, bis du "unten rausfällst"
      while (nodePtr != nullptr) {
        if (nodePtr->word > word) {
          // der aktuelle Knoten ist größer Word:
          // Er ist ein Kandidat für das Ergebnis ==> merken
          result = nodePtr;
          // Aber es könnte Knoten links vom aktuellen Knoten geben,
          // die auch größer word, aber kleiner als der aktuelle Knoten sind
          // ==> links vom aktuellen Knoten weitersuchen
          nodePtr = nodePtr->left;
        } else {
          // der aktuelle Knoten ist kleinergleich word
          // ==> falls es überhaupt noch einen Knoten größer word gibt,
          // muss er rechts vom aktuellen Knoten sein
          nodePtr = nodePtr->right;
        }
      }

      // returniert den zuletzt gefundenen = kleinsten Knoten größer word
      // (oder den Anfangswert nullptr,
      // wenn die Schleife keinen Knoten größer word gefunden hat)
      return result;
    }

    // sucht und entfernt den Knoten mit dem Wort "word"
    // liefert dessen count wenn vorhanden
    // oder 0 wenn es keinen Knoten word gibt
    int remove(const string &word) {
      // Pointer auf den Knoten, den wir uns gerade anschauen
      Node *cur = root;
      // Pointer auf den Vater von cur (nullptr, wenn cur die Wurzel ist)
      Node *father = nullptr;
      // Ging der letzte Schritt nach links?
      bool leftSon = false;

      for (;;) {
        if (cur == nullptr) {
          // wir sind unten aus dem Baum rausgefallen (oder der Baum war leer)
          // ohne einen Knoten mit Wort word gefunden zu haben
          return 0;
        } else if (cur->word < word) {
          // wir müssen word rechts vom Knoten cur suchen
          father = cur;
          cur = father->right;
          leftSon = false;
        } else if (cur->word > word) {
          // wir müssen word links vom Knoten cur suchen
          father = cur;
          cur = father->left;
          leftSon = true;
        } else {
          // cur ist der gesuchte Knoten word ==> löschen
          break;
        }
      }

      // An dieser Stelle gilt:
      // Knoten cur ist der zu löschende Knoten

      // da der Knoten cur gelöscht oder mit anderen Daten überschrieben wird,
      // müssen wir uns seinen Zählerstand für den Returnwert merken
      int retVal = cur->cnt;

      // Prüfung auf den "schwierigen" Fall
      if ((cur->left != nullptr) && (cur->right != nullptr)) {
        // Knoten cur hat zwei Söhne und kann daher nicht entfernt werden
        // ==> wir müssen seine Daten durch Daten eines anderen Knotens ersetzen
        //     und dann den anderen Knoten löschen
        // wir nehmen dafür den größten Knoten links von cur
        // (alternativ könnten wir den kleinsten Knoten rechts von cur nehmen)
        // cur2 soll auf unseren "Ersatzknoten" zeigen
        Node *cur2 = cur->left;
        // wir brauchen auch dessen Vaterknoten
        Node *father2 = cur;
        // cur2 auf größten Knoten links von cur stellen:
        // Vom linken Sohn von cur so lange nach rechts,
        // bis es keinen rechten Sohn mehr gibt
        while (cur2->right != nullptr) {
          father2 = cur2;
          cur2 = father2->right;
        }
        // kopiere die Nutzdaten vom Knoten cur2 in den Knoten cur
        cur->word = cur2->word;
        cur->cnt = cur2->cnt;
        // ... und hänge cur2 aus dem Baum
        if (father2 == cur) {
          // cur2 hängt direkt links an cur
          cur->left = cur2->left;
        } else {
          // cur2 hängt rechts an father2
          father2->right = cur2->left;
        }

        delete cur2;      // zu löschenden Knoten freigeben
      } else {
        // cur zeigt auf den zu löschenden Knoten
        // und der zu löschende Knoten ist ein "einfacher" Fall:
        // Er hat keinen oder nur einen Sohn, nicht zwei
        // Speichere diesen Sohn (oder nullptr wenn kein Sohn) in son
        Node *son = (cur->left != nullptr) ? cur->left : cur->right;
        // Lass den Pointer im Vater (bzw. in root, wenn cur die Wurzel ist)
        // statt auf cur auf dessen Sohn zeigen
        // bzw. ersetze ihn durch den nullptr,
        // wenn cur keine Söhne hat
        if (father == nullptr) {
          root = son;
        } else if (leftSon) {
          father->left = son;
        } else {
          father->right = son;
        }

        delete cur;      // zu löschenden Knoten freigeben
      }
      return retVal;
    }

  private:
    Node *root;  // Zeiger auf die Wurzel (den obersten Knoten)

    // alle rekursiven Hilfsfunktionen
    // werden mit einem Pointer auf den zu bearbeitenden Teilbaum aufgerufen
    // ==> sie brauchen weder "root",
    // noch rufen sie eine Methode für den ganzen Baum auf
    // ==> sie brauchen kein "this"
    // ==> aus Performance-Gründen "static" deklarieren!

    // rekursive Baum-Kopier-Funktion:
    // liefert einen Pointer auf eine exakte Kopie
    // des Knotens ptr incl. seiner Unterbäume
    // liefert den nullptr, wenn ptr der nullptr ist
    static Node *copyRec(const Node *ptr) {
      if (ptr == nullptr) {
        // die Kopie eines leeren Teilbaumes ist ein leerer Baum
        return nullptr;
      } else {
        // die Kopie ist ein neuer Knoten mit denselben Nutzdaten,
        // an dem links und rechts Kopien der Unterbäume des Originals hängen
        return new Node(ptr->word, ptr->cnt,
                        copyRec(ptr->left), copyRec(ptr->right));
      }
    }

    // rekursive Baum-Lösch-Funktion:
    // löscht den Knoten node und alle Knoten in seinen Unterbäumen
    static void delRec(Node *node) {
      if (node != nullptr) {
        delRec(node->left);
        delRec(node->right);
        delete node;        // Knoten erst nach seinen Unterbäumen löschen!
      }
    }
};

// Ausgabe-Operator für den einzelnen Knoten nodeObj (*kein* Pointer):
// Gibt "wort: anzahl" aus
ostream &operator<<(ostream &outfile, const Node &nodeObj)
{
  outfile << nodeObj.word << ": " << nodeObj.cnt;
  return outfile;
}

// Ausgabe-Operator für den (Teil-) Baum mit Wurzel node:
// Zeilenweise, sortierte Ausgabe des gesamten Baumes
ostream &operator<<(ostream &outfile, const Node *node)
{
  if (node != nullptr) {  // bei nullptr: Nicht zugreifen, nichts ausgeben!
    // Ausgabe in sortierter Reihenfolge:
    // Zuerst rekursiv den linken Unterbaum
    outfile << node->left;
    // ... dann die Wurzel unseres Teilbaumes (Achtung: Nicht den Pointer!) ...
    outfile << *node << endl;
    // ... und dann rekursiv den rechten Unterbaum
    outfile << node->right;
  }
  return outfile;
}

// Ausgabe-Operator für ein Tree-Objekt
ostream &operator<<(ostream &outfile, const Tree &tree)
{
  // Ausgabe für die Wurzel aufrufen
  outfile << tree.root;
  return outfile;
}

// Hilfsfunktion für main:
// Lies ein Wort (= Folge von Buchstaben) und speichere es in str
// Returnwert true bei Erfolg, false bei Dateiende oder Fehler
bool getword(string &str)
{
  char c;

  str.clear();             // str auf leer setzen
  while (cin.get(c)) {     // zeichenweise lesen bis EOF oder Fehler
    if (isalpha(c)) {      // Das Zeichen c ist ein Buchstabe (a bis z, A bis Z)
      str += c;            // ==> hänge den Buchstaben an das Ergebnis-Wort an
    } else {               // c ist kein Buchstabe
      if (!str.empty()) {  // wir hatten davor schon Buchstaben
                           // ==> das aktuelle Zeichen ist das Ende des Wortes
        return true;       // bisher gelesenes Wort zurückgeben, Erfolg
      }
      // else: Gelesenes Zeichen ist Nicht-Buchstabe *vor* dem zu lesenden Wort
      // ==> Zeichen ignorieren, weiterlesen bis ein Buchstabe kommt
    }
  }
  // Hierher kommen wir nur bei EOF oder Fehler
  // Wenn davor schon Buchstaben gelesen wurden ==> Erfolg
  // Wenn das Ergebnis noch leer ist ==> Fehler
  return !str.empty();
}

int main()
{
  Tree tree;
  string str;

  // Worte lesen und zählen bzw. im Baum speichern, bis kein Wort mehr kommt
  while (getword(str)) {
    tree.count(str);
  }

  // Baum kopieren
  Tree tree2 = tree;
  
  // Alle Einträge des kopierten Baumes durchgehen:
  // Beginne mit dem kleinsten und gehe nach jeder Ausgabe zum nächstgrößeren,
  // bis es keinen nächsten mehr gibt (oder gleich am Anfang keinen kleinsten)
  for (Node *nodePtr = tree2.getFirst();
       nodePtr != nullptr;
       nodePtr = tree2.getNext(str)) {
    // zuerst den String für das nächste getNext merken,
    // denn nach dem remove wäre der String auch weg!
    str = nodePtr->getWord();
    // entferne alle Einträge mit count == 1
    if (nodePtr->getCnt() == 1) {
      int cnt = tree2.remove(str);
      if (cnt != 1) {
        // Der gelöschte Knoten muss Zählerstand 1 gehabt haben,
        // sonst stimmt irgendetwas nicht!
        cout << "Remove von " << str << " ging schief: " << cnt << endl;
      }
    }
  }

  // Beide Bäume ausgeben
  cout << tree << endl << tree2 << endl;
  
  return 0;
}
