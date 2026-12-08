import test from 'node:test';
import assert from 'node:assert/strict';
import '../core.js';
import {loadCourse} from '../build.mjs';
import {parseBlock, shown} from '../parse.mjs';

const core = globalThis.CppCore, course = await loadCourse();
const learn = course.blocks.filter(block => !block.exam);
const fresh = () => core.createState(course);
const finish = (state, block, rating = 'sitzt') => {
  for (const game of core.games(block)) core.record(state, game, true);
  for (const task of block.tasks) { state.answers[task.id] = 'Antwort'; state.compared[task.id] = true; state.ratings[task.id] = rating; }
  state.done[block.id] = true;
};

test('jeder Block lehrt, spielt, übt und hat Lösungen', () => {
  assert.equal(learn.length, 17);
  for (const block of learn) {
    assert.ok(block.minutes >= 60 && block.minutes <= 90, block.id);
    assert.ok(block.sections.length >= 4, block.id);
    assert.ok(block.sections.some(section => section.items.some(item => item.type === 'merke')), block.id);
    assert.ok(block.sections.flatMap(section => section.items).filter(item => item.type === 'code').length >= 4, block.id);
    for (const task of block.tasks) assert.ok(task.solution && task.checklist.length >= 3 && task.minutes > 0, task.id);
  }
});
test('Probeklausuren haben die Punkte der Checkliste', () => {
  const totals = course.blocks.filter(block => block.exam).map(block => core.examResult(block, fresh()).max);
  assert.deepEqual(totals, [187, 240]);
});
test('richtige Antworten gelten, falsche nicht', () => {
  for (const block of course.blocks) for (const game of core.games(block)) {
    if (game.kind === 'predict') { assert.ok(core.judge(game, ` ${game.answer}\n`)); assert.ok(!core.judge(game, game.answer + '0')); }
    else if (game.kind === 'gap') { assert.ok(core.judge(game, game.answers.map(list => ' ' + list[0] + ' '))); assert.ok(!core.judge(game, game.answers.map(() => 'falsch!'))); assert.ok(game.answers.every(list => list.every(text => !/^\[|^$/.test(text))), game.id); }
    else {
      const right = game.options.findIndex(option => option.right), wrong = game.options.findIndex(option => !option.right);
      const answer = option => game.kind === 'bug' ? {line: game.line, option} : option;
      assert.ok(core.judge(game, answer(right))); assert.ok(!core.judge(game, answer(wrong)));
      if (game.kind === 'bug') assert.ok(!core.judge(game, {line: game.line + 1, option: right}));
    }
  }
});
test('Wiederholen bringt keine zusätzlichen XP', () => {
  const state = fresh(), game = core.games(learn[0])[0];
  core.record(state, game, false);
  assert.equal(core.training(course, state).length, 1);
  core.record(state, game, true); core.record(state, game, true);
  assert.equal(core.xp(course, state), 5);
  assert.equal(core.training(course, state).length, 0);
  core.record(state, game, false);
  assert.equal(core.xp(course, state), 5);
  assert.equal(core.training(course, state).length, 1);
});
test('Abschluss erst nach allen Spielen und verglichenen Pflichtübungen', () => {
  const state = fresh(), block = learn.find(item => item.tasks.some(task => task.required));
  for (const game of core.games(block)) core.record(state, game, true);
  assert.equal(core.progress(block, state).ready, false);
  for (const task of block.tasks.filter(item => item.required)) { state.answers[task.id] = 'Versuch'; state.compared[task.id] = true; }
  assert.equal(core.progress(block, state).ready, true);
  assert.equal(core.stars(block, state), 0);
  state.done[block.id] = true;
  assert.equal(core.stars(block, state), 2);
});
test('voller Stand erreicht alle XP, Sterne und 100 Prozent', () => {
  const state = fresh();
  for (const block of course.blocks) { finish(state, block); for (const task of block.tasks) state.checks[task.id] = task.checklist.map(() => true); }
  assert.equal(core.xp(course, state), core.maxXp(course));
  assert.equal(core.rank(course, state).name, 'Klausur-Profi');
  assert.ok(core.readiness(course, state).every(area => area.percent === 100));
  assert.ok(course.blocks.every(block => core.stars(block, state) === 3));
  assert.deepEqual(core.badges(course, state).filter(badge => !badge.earned).map(badge => badge.title), ['Aus Fehlern gelernt']);
  assert.equal(core.examResult(course.blocks.at(-1), state).grade, 1);
});
test('Export und Import erhalten alles', () => {
  const state = fresh(); finish(state, learn[3], 'wackelt'); state.notes.b04 = '<b>Notiz</b>'; state.exams.p1 = 5; state.active = 'b04';
  state.updatedAt = new Date().toISOString();
  const again = core.readExport(JSON.parse(JSON.stringify(core.makeExport(course, state))), course);
  assert.deepEqual(JSON.parse(JSON.stringify(again)), JSON.parse(JSON.stringify(state)));
});
test('fehlerhafte Importe werden abgewiesen, fremde Schlüssel ignoriert', () => {
  const good = JSON.parse(JSON.stringify(core.makeExport(course, fresh())));
  for (const change of [p => { p.version = 1; }, p => { p.state.answers = []; }, p => { p.state.answers['b04-u1'] = 5; }, p => { p.state.games['b01-g1'] = {tries: 0}; }, p => { p.state.ratings['b04-u1'] = 'super'; }, p => { p.state.exams.p1 = 'x'; }]) {
    const bad = structuredClone(good); change(bad);
    assert.throws(() => core.readExport(bad, course));
  }
  assert.throws(() => core.readExport(null, course));
  const odd = JSON.parse(JSON.stringify(good).replace('"answers":{}', '"answers":{"__proto__":{"x":1},"fremd":"a"}'));
  assert.deepEqual(Object.keys(core.readExport(odd, course).answers), []);
});
test('Archiv liest alte Stände ohne sie zu ändern', () => {
  const old = {course: {stages: [{id: 'tag-01', title: 'E1', tasks: [{id: 'a', title: 'T', prompt: 'P'}, {id: 'constructor', title: 'X', prompt: 'P'}]}]}, state: {schemaVersion: 1, answers: {a: '<script>'}, notes: {'tag-01': 'N'}}};
  const before = JSON.stringify(old);
  assert.deepEqual(core.readArchive(old).map(item => item.answer), ['<script>', 'N']);
  assert.equal(JSON.stringify(old), before);
  assert.throws(() => core.readArchive({}));
});
test('gemischte Runde bevorzugt offene Fehler', () => {
  const state = fresh(), games = core.games(learn[0]);
  games.forEach((game, i) => core.record(state, game, i !== 2));
  assert.equal(core.mix(course, state, 3, () => .5)[0].game.id, games[2].id);
});
test('C++-Felder: Klammern schließen und automatisch einrücken', () => {
  // | markiert die Schreibmarke; type liefert den Text nach dem Tastendruck.
  const type = (text, key) => {
    const at = text.indexOf('|'), value = text.replace('|', ''), change = core.codeKey(value, at, at, key);
    if (!change) return null;
    const out = value.slice(0, change.from) + change.text + value.slice(change.to);
    return out.slice(0, change.caret) + '|' + out.slice(change.caret);
  };
  assert.equal(type('int main() |', '{'), 'int main() {|}');
  assert.equal(type('int main() {|}', 'Enter'), 'int main() {\n  |\n}');
  assert.equal(type('  if (x) {|}', 'Enter'), '  if (x) {\n    |\n  }');
  assert.equal(type('    a = 1;|', 'Enter'), '    a = 1;\n    |');
  assert.equal(type('class K {\n  public:|', 'Enter'), 'class K {\n  public:\n    |');
  assert.equal(type('  x = 1;\n  |', '}'), '  x = 1;\n}|');
  assert.equal(type('{ a; |}', '}'), '{ a; }|');
  assert.equal(type('int f() {\n  return 0;\n  |\n}', '}'), 'int f() {\n  return 0;\n}|');
  assert.equal(type('if (a) {\n  if (b) {\n    x;\n    |\n}', '}'), 'if (a) {\n  if (b) {\n    x;\n  }|\n}');
  assert.equal(type('f(|)', '{'), 'f({|})');
  assert.equal(type('|abc', '{'), null);
  assert.equal(type('x = {|}', 'Backspace'), 'x = |');
  assert.equal(type('x|', 'Tab'), 'x  |');
  assert.equal(type('x|', 'a'), null);
});
test('Parser versteckt Prüfcode und meldet Fehler', () => {
  assert.equal(shown('a\n//HIDE\nb\n//SHOW\nc'), 'a\nc');
  assert.throws(() => parseBlock('id: x\n'));
});
test('kein sichtbarer Kursinhalt verrät Markierungen', () => {
  const text = JSON.stringify(course.blocks.map(({checks, ...block}) => block));
  for (const mark of ['//HIDE', '//SHOW', '//!BUG']) assert.ok(!text.includes(mark), mark);
});
test('jeder Punkt der Klausur-Checkliste kommt vor', () => {
  const text = JSON.stringify(course.blocks.map(({checks, ...block}) => block));
  for (const topic of ['->', 'Referenz-Returnwert', 'Default', 'Initialisierungsliste', 'Copy-Konstruktor', 'clone', 'Destruktor', 'Get-Methode', 'Klassenweite', '*this', 'rein virtuell', 'Vaterkonstruktor', 'Vater::methode()', 'friend class', 'delete[]', 'Selbstzuweisung', 'Typumwandlung', 'operator[]', 'operator>>', 'operator<<', 'unär', '+=', 'throw', 'cerr', 'template <class T>', 'Array von T', 'C++-Strings', 'Rucksack', 'Geldwechseln', 'Adjazenzmatrix', 'Adjazenzliste', 'balanciert', 'Queue', 'Stack', 'Inorder', '1u <<', 'Zwei Söhne', 'elementweise'].map(item => item.toLowerCase())) assert.ok(text.toLowerCase().includes(topic), topic);
});
test('Fragenkatalog: alle 33 Fragen mit Quelle oder klarer Kennzeichnung', () => {
  const all = core.questions(course);
  assert.equal(all.length, 33);
  assert.equal(new Set(all.map(item => item.id)).size, 33);
  assert.deepEqual(course.catalog.sections.map(section => section.questions.length), [8, 4, 6, 8, 7]);
  assert.deepEqual(course.catalog.sections.at(-1).questions.map(item => item.id), [
    'bs-505', 'bs-503', 'bs-502', 'bs-506', 'bs-504', 'bs-507', 'bs-508'
  ]);
  for (const item of all) {
    assert.ok(['folien', 'hergeleitet', 'fehlt'].includes(item.basis), item.id);
    if (item.basis === 'fehlt') assert.ok(!item.points.length && item.extra, item.id);
    else assert.ok(item.points.length && item.points.every(point => /Kap\. [1235], S\. \d+/.test(point.s)), item.id);
    if (item.basis === 'hergeleitet') assert.ok(item.extra, item.id);
  }
});
test('BS-Abbildungen sind den Fragen zugeordnet und offline eingebettet', () => {
  const questions = core.questions(course);
  const illustrated = questions.filter(item => item.figures?.length);
  assert.deepEqual(illustrated.map(item => item.id), [
    'bs-111', 'bs-108', 'bs-110', 'bs-105', 'bs-201', 'bs-304', 'bs-503', 'bs-502', 'bs-504'
  ]);
  for (const item of illustrated) {
    for (const figure of item.figures) {
      assert.ok(figure.alt.trim(), item.id);
      assert.match(figure.source, /^Kap\. [1235], S\. \d+$/);
      assert.match(figure.src, /^data:image\/webp;base64,/);
      const bytes = Buffer.from(figure.src.split(',')[1], 'base64');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', item.id);
    }
  }
});
test('Katalogfortschritt bleibt erhalten; BS-Antworttexte fehlen in Export und Import', () => {
  const state = fresh();
  const progress = {shown: true, rating: 'sitzt'};
  state.catalog['bs-104'] = {...progress, answer: 'Alter BS-Antworttext'};
  const payload = JSON.parse(JSON.stringify(core.makeExport(course, state)));
  assert.deepEqual(payload.state.catalog['bs-104'], progress);
  assert.deepEqual(core.readExport(payload, course).catalog['bs-104'], progress);
  assert.equal(core.openQuestions(course, core.readExport(payload, course)).length, core.questions(course).length - 1);
  payload.state.catalog['bs-104'].answer = 'Antwort aus altem Export';
  assert.deepEqual(core.readExport(payload, course).catalog['bs-104'], progress);
  delete payload.state.catalog;
  assert.deepEqual(Object.keys(core.readExport(payload, course).catalog), []);
  payload.state.catalog = {'bs-104': {shown: 5, rating: null}};
  assert.throws(() => core.readExport(payload, course));
});
