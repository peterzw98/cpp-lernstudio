# Lädt zusätzliche Unterlagen und Musterlösungen von computerix.info (private Nutzung).
import hashlib
import json
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parent.parent
base = 'https://www.computerix.info/'
pdfs = [
    ('script-cpp', 'Skriptum C++', 'Lesestoff', 'skripten/stoff-c++.pdf'),
    ('script-algo', 'Skriptum Algorithmen', 'Lesestoff', 'skripten/prog-alg.pdf'),
    ('backtracking', 'Folien Backtracking', 'Lesestoff', 'skripten/backtrack.pdf'),
    ('operators', 'Operator Overloading', 'Lesestoff', 'skripten/operover.pdf'),
    ('templates', 'Templates', 'Lesestoff', 'skripten/templates.pdf'),
    ('exceptions', 'Exceptions', 'Lesestoff', 'skripten/exceptions.pdf'),
    ('strings', 'C++-Strings', 'Lesestoff', 'skripten/cpp-strings.pdf'),
    ('copy', 'Copy-Konstruktor', 'Lesestoff', 'skripten/copykonstr.pdf'),
    ('array-stats', 'Übung 6 · Array-Klasse mit Statistiken', 'Aufgabe', 'infprog1/aik8/uebung8.pdf'),
    ('fraction', 'Übung 8 · Bruchrechnen', 'Aufgabe', 'infprog1/uebung18.pdf'),
    ('string-class', 'Übung 9 · String-Klasse', 'Aufgabe', 'aikprog3/uebung12.pdf'),
    ('lotto', 'Übung 11 · Beliebig viele Zähler', 'Aufgabe', 'infprog1/uebung19a.pdf'),
    ('measure', 'Übung 12 · Messreihen', 'Aufgabe', 'dhge-prog-cpp/messw.pdf'),
    ('adder', 'Übung 13 · Addition mit Gedächtnis', 'Aufgabe', 'aikprog3/uebung22.pdf'),
    ('fraction-x', 'Übung 22 · Bruchrechner mit Fehlerprüfung', 'Aufgabe', 'infprog1/uebung22.pdf'),
    ('frequent', 'Übung 24 · Template-Funktion häufigstes', 'Aufgabe', 'aikprog3/uebung23b.pdf'),
    ('pairs', 'Übung 26 · Template-Klassen Paare und Arrays', 'Aufgabe', 'aikprog3/uebung23a.pdf'),
    ('sorted-list', 'Algo-Übung 4 · Sortierte Liste', 'Aufgabe', 'dhge-prog-algo/sorted-list.pdf'),
    ('tree', 'Algo-Übung 9 · Binärer Baum', 'Aufgabe', 'dhge-prog-algo/baum.pdf'),
    ('knapsack', 'Algo-Übung 19 · Rucksack packen', 'Aufgabe', 'dhge-prog-c/rucksack.pdf'),
    ('colors', 'Algo-Übung 20 · Graph färben', 'Aufgabe', 'infprog3/angabe-colors.pdf'),
]
sources = '''aikprog3/sortwords-ref.cpp aikprog3/sortwords-ptr.cpp aikprog3/count.cpp aikprog3/array.cpp aikprog3/array-main.cpp
dhge-prog-cpp/lose.cpp infprog1/aik8/array.cpp infprog1/bruch.cpp aikprog3/strings.cpp infprog1/lotto.cpp dhge-prog-cpp/messw.cpp
aikprog3/adder.cpp aikprog3/adder-tmpl.cpp infprog1/bruch-xcpt.cpp aikprog3/haeufigstes.cpp aikprog3/paar.cpp dhge-prog-algo/list-stack.cpp
dhge-prog-algo/sorted-list.cpp dhge-prog-algo/baum.cpp dhge-prog-algo/baum-delete.cpp dhge-prog-c/rucksack.c
dhge-prog-c/rucksack-opt.c infprog3/colors.c'''.split()


def get(path):
    with urlopen(Request(base + path.replace('+', '%2B'), headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as response:
        return response.read()


manifest = json.loads((root / 'materials.json').read_text('utf8'))
known = {item['id'] for item in manifest}
for key, title, kind, path in pdfs:
    if key in known:
        continue
    data = get(path)
    assert data.startswith(b'%PDF-'), path
    target = f'material/{key}.pdf'
    (root / target).write_bytes(data)
    manifest.append({'id': key, 'title': title, 'type': kind, 'path': target, 'source': base + path,
                     'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
(root / 'materials.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', 'utf8')

out = root / 'material' / 'loesungen'
out.mkdir(exist_ok=True)
names = {}
for path in sources:
    name = path.split('/')[-1]
    if path == 'infprog1/aik8/array.cpp':
        name = 'array-abgel-basis.cpp'
    raw = get(path)
    try:
        text = raw.decode('utf8')
    except UnicodeDecodeError:
        text = raw.decode('cp1252')
    (out / name).write_text(text.replace('\r\n', '\n'), 'utf8', newline='\n')
    names[name] = base + path
(out / 'quellen.json').write_text(json.dumps(names, indent=2) + '\n', 'utf8')
print(len(manifest), 'PDFs,', len(names), 'Lösungen')
