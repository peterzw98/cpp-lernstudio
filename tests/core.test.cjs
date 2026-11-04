const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = {CppCore: {}, JSON, Date};
const corePath = path.join(__dirname, '..', 'core.js');
if (fs.existsSync(corePath)) vm.runInNewContext(fs.readFileSync(corePath, 'utf8'), context);
const core = context.CppCore;
const course = {version: 1, title: 'Testkurs', stages: [
  {id: 'tag-01', title: 'Referenzen', tasks: [{id: 'q1', prompt: 'Erkläre &'}, {id: 'q2', prompt: 'Schreibe Code'}]},
  {id: 'tag-02', title: 'Kopien', tasks: [{id: 'q3', prompt: 'Kopiere'}]}
]};
const materials = [{id: 'words', title: 'Original', source: 'https://computerix.info/a.pdf', base64: 'JVBERi0xLjQK', pages: 1}];
const clone = value => JSON.parse(JSON.stringify(value));

test('nur tatsächlich eingegebene Antworten zählen als bearbeitet', () => {
  assert.equal(typeof core.createState, 'function', 'Zustandskern fehlt');
  const state = core.createState(course);
  state.answers.q1 = 'Eine Referenz verweist auf das Original.';
  state.answers.q2 = '   ';
  assert.deepEqual(clone(core.stageProgress(course.stages[0], state)), {answered: 1, total: 2, completed: false});
  assert.equal(state.completed['tag-01'], undefined);
});

test('Export und Import erhalten Antworten, Notizen, Sicherheit und Fortschritt', () => {
  const state = core.createState(course);
  state.answers.q1 = '<script>alert(1)</script>\nint& x = a;';
  state.notes['tag-01'] = 'Noch eine Frage zu const.';
  state.confidence['tag-01'] = 'unsicher';
  state.completed['tag-01'] = true;
  state.activeStageId = 'tag-02';
  const backup = core.makeExport(course, materials, state, '2026-11-04T15:00:00.000Z');
  const restored = core.readExport(JSON.parse(JSON.stringify(backup)), course);
  assert.deepEqual(clone(restored), clone(state));
  assert.equal(backup.course.stages[0].tasks[0].prompt, 'Erkläre &');
  assert.equal(backup.materials[0].base64, 'JVBERi0xLjQK');
  assert.equal(backup.assessment, 'ungraded');
});

test('ungültige und fremde Dateien werden abgewiesen ohne den Zustand zu verändern', () => {
  const state = core.createState(course);
  state.answers.q1 = 'Bleibt erhalten';
  const before = JSON.stringify(state);
  assert.throws(() => core.readExport({format: 'anderes-programm', version: 1, state}, course));
  const backup = core.makeExport(course, materials, state);
  backup.state.answers.q1 = {html: 'kein Text'};
  assert.throws(() => core.readExport(backup, course));
  assert.equal(JSON.stringify(state), before);
});

test('unbekannte Schlüssel aus Importen gelangen nicht in den Anwendungszustand', () => {
  const state = core.createState(course);
  const backup = core.makeExport(course, materials, state);
  backup.state.answers = JSON.parse('{"q1":"Hallo","__proto__":{"polluted":true},"fremd":"Nein"}');
  const restored = core.readExport(backup, course);
  assert.deepEqual(Object.keys(restored.answers), ['q1']);
  assert.equal({}.polluted, undefined);
});

test('eine neue Exportversion wird nicht stillschweigend als alte eingelesen', () => {
  const backup = core.makeExport(course, materials, core.createState(course));
  backup.version = 99;
  assert.throws(() => core.readExport(backup, course));
});

test('ein Export eines anderen Kurses darf die Antworten nicht ersetzen', () => {
  const backup = core.makeExport(course, materials, core.createState(course));
  backup.course.stages[0].tasks[0].id = 'anderer-kurs';
  assert.throws(() => core.readExport(backup, course));
});

test('der Korrekturexport enthält Original-PDFs, aber keine entbehrlichen Vorschaubilder', () => {
  const withPreview = [{...materials[0], previews:['data:image/webp;base64,AAAA'], previewPaths:['vorschau/1.webp']}];
  const backup = core.makeExport(course, withPreview, core.createState(course));
  assert.equal(backup.materials[0].base64, 'JVBERi0xLjQK');
  assert.equal(backup.materials[0].previews, undefined);
  assert.equal(backup.materials[0].previewPaths, undefined);
  assert.equal(withPreview[0].previews.length, 1);
});

const questionCourse = {
  version: 1, title: 'Fragen zu Referenzen', subtitle: 'Zum Weiterlernen',
  stages: [{
    id: 'neu-01', date: '2026-11-16', title: 'Referenzen vertiefen', topic: 'Grundlagen', minutes: 60,
    intro: 'Bearbeite die Frage in eigenen Worten.', goals: ['Referenzen erklären'], resourceIds: ['words'],
    tasks: [{id: 'neu-frage-01', kind: 'text', title: 'Was verändert sich?', prompt: 'Erkläre int& wert.', original: false}],
    wrapup: 'Fragen festhalten.'
  }]
};
const questionPayload = value => ({format: 'cpp-lernstudio-questions', version: 1, course: clone(value)});

test('Fragenpakete erhalten Frageinhalte beim Export und Import ohne Antworten oder PDFs', () => {
  assert.equal(typeof core.makeQuestionPack, 'function', 'Fragenexport fehlt');
  assert.equal(typeof core.readQuestionPack, 'function', 'Fragenimport fehlt');
  const pack = core.makeQuestionPack(questionCourse, '2026-11-04T16:00:00.000Z');
  assert.equal(pack.format, 'cpp-lernstudio-questions');
  assert.equal(pack.exportedAt, '2026-11-04T16:00:00.000Z');
  assert.equal(pack.state, undefined);
  assert.equal(pack.materials, undefined);
  const restored = core.readQuestionPack(JSON.parse(JSON.stringify(pack)), ['words']);
  assert.equal(restored.stages[0].tasks[0].prompt, 'Erkläre int& wert.');
  assert.deepEqual(clone(restored.stages[0].resourceIds), ['words']);
  pack.course.stages[0].tasks[0].prompt = 'Geändert';
  assert.equal(questionCourse.stages[0].tasks[0].prompt, 'Erkläre int& wert.');
});

test('Fragenimport übernimmt nur bekannte Felder und hält Frageinhalte als einfachen Text', () => {
  assert.equal(typeof core.readQuestionPack, 'function', 'Fragenimport fehlt');
  const pack = questionPayload(questionCourse);
  pack.course.stages[0].tasks[0].prompt = '<script>alert(1)</script>\nint& wert';
  pack.course.stages[0].tasks[0].html = '<button>fremd</button>';
  pack.course.secret = 'fremd';
  const restored = core.readQuestionPack(pack, ['words']);
  assert.equal(restored.secret, undefined);
  assert.equal(restored.stages[0].tasks[0].html, undefined);
  assert.equal(restored.stages[0].tasks[0].prompt, '<script>alert(1)</script>\nint& wert');
  delete pack.course.stages[0].intro;
  delete pack.course.stages[0].topic;
  delete pack.course.stages[0].goals;
  const defaults = core.readQuestionPack(pack, ['words']);
  assert.equal(defaults.stages[0].intro, '');
  assert.equal(defaults.stages[0].topic, 'Lernen');
  assert.deepEqual(clone(defaults.stages[0].goals), []);
});

test('Fragenimport weist falsche Typen, ungültige IDs, Termine und unbekannte Quellen ab', () => {
  assert.equal(typeof core.readQuestionPack, 'function', 'Fragenimport fehlt');
  const invalidChanges = [
    pack => { pack.format = 'cpp-lernstudio'; },
    pack => { pack.version = 2; },
    pack => { pack.course.version = 2; },
    pack => { pack.course.stages[0].tasks[0].kind = 'html'; },
    pack => { pack.course.stages[0].tasks[0].prompt = {html: 'fremd'}; },
    pack => { pack.course.stages[0].tasks[0].id = 'frage mit leerzeichen'; },
    pack => { pack.course.stages[0].id = '__proto__'; },
    pack => { pack.course.stages[0].date = '2026-02-30'; },
    pack => { pack.course.stages[0].date = 'morgen'; },
    pack => { pack.course.stages[0].minutes = -1; },
    pack => { pack.course.stages[0].minutes = 181; },
    pack => { pack.course.stages[0].resourceIds = ['fremdes-pdf']; },
    pack => { pack.course.stages[0].tasks[0].prompt = 'x'.repeat(20001); },
    pack => { pack.course.stages[0].tasks = []; },
    pack => { pack.course.stages = []; }
  ];
  for (const change of invalidChanges) {
    const pack = questionPayload(questionCourse);
    change(pack);
    assert.throws(() => core.readQuestionPack(pack, ['words']));
  }
});

test('Fragenimport weist doppelte Etappen- und globale Frage-IDs ab', () => {
  assert.equal(typeof core.readQuestionPack, 'function', 'Fragenimport fehlt');
  const duplicateStage = questionPayload(questionCourse);
  duplicateStage.course.stages.push(clone(duplicateStage.course.stages[0]));
  assert.throws(() => core.readQuestionPack(duplicateStage, ['words']));
  const duplicateTask = questionPayload(questionCourse);
  const next = clone(duplicateTask.course.stages[0]);
  next.id = 'neu-02';
  duplicateTask.course.stages.push(next);
  assert.throws(() => core.readQuestionPack(duplicateTask, ['words']));
});

test('Fragenimport begrenzt Etappen- und Aufgabenzahl auch bei gültigen Einzelinhalten', () => {
  assert.equal(typeof core.readQuestionPack, 'function', 'Fragenimport fehlt');
  const tooManyStages = questionPayload(questionCourse);
  tooManyStages.course.stages = Array.from({length: 101}, (_, index) => ({
    ...clone(questionCourse.stages[0]), id: 'etappe-' + index,
    tasks: [{...clone(questionCourse.stages[0].tasks[0]), id: 'frage-' + index}]
  }));
  assert.throws(() => core.readQuestionPack(tooManyStages, ['words']));
  const tooManyTasks = questionPayload(questionCourse);
  tooManyTasks.course.stages[0].tasks = Array.from({length: 13}, (_, index) => ({
    ...clone(questionCourse.stages[0].tasks[0]), id: 'frage-' + index
  }));
  assert.throws(() => core.readQuestionPack(tooManyTasks, ['words']));
});

test('erlaubte IDs wie constructor sind im Lernstand keine geerbten Antworten oder Markierungen', () => {
  const state = core.createState({stages: [{id: 'constructor', tasks: [{id: 'toString'}]}]});
  assert.equal(state.answers.toString, undefined);
  assert.equal(state.completed.constructor, undefined);
});

test('Fragenpakete ergänzen Etappen und Fragen ohne vorhandene Inhalte oder Antworten zu löschen', () => {
  assert.equal(typeof core.mergeQuestionPack, 'function', 'Zusammenführen fehlt');
  const current = clone(questionCourse);
  current.stages[0].tasks.push({id: 'alt-frage-02', kind: 'code', title: 'Bisheriger Code', prompt: 'Schreibe tausche.', original: false});
  const incoming = clone(questionCourse);
  incoming.title = 'Anderer Paketname';
  incoming.stages[0].resourceIds = ['references'];
  incoming.stages[0].tasks[0].title = 'Verständlicherer Titel';
  incoming.stages[0].tasks.push({id: 'neu-frage-02', kind: 'text', title: 'Neue Frage', prompt: 'Erkläre const.', original: false});
  incoming.stages.push({...clone(questionCourse.stages[0]), id: 'neu-02', date: '2026-11-17', tasks: [
    {id: 'neu-frage-03', kind: 'code', title: 'Neue Etappe', prompt: 'Schreibe einen Getter.', original: false}
  ]});
  const state = core.createState(current);
  state.answers['neu-frage-01'] = 'Meine Erklärung';
  state.answers['alt-frage-02'] = 'void tausche(int& a, int& b) {}';
  state.notes['neu-01'] = 'Frage dazu';
  const before = JSON.stringify({current, incoming, state});
  const merged = core.mergeQuestionPack(current, incoming, state);
  assert.deepEqual(clone(merged.stages.map(stage => stage.id)), ['neu-01', 'neu-02']);
  assert.deepEqual(clone(merged.stages[0].tasks.map(task => task.id)), ['neu-frage-01', 'alt-frage-02', 'neu-frage-02']);
  assert.deepEqual(clone(merged.stages[0].resourceIds), ['words', 'references']);
  assert.equal(merged.stages[0].tasks[0].title, 'Verständlicherer Titel');
  assert.equal(merged.title, 'Fragen zu Referenzen');
  assert.equal(core.validateState(state, merged).answers['alt-frage-02'], 'void tausche(int& a, int& b) {}');
  assert.equal(JSON.stringify({current, incoming, state}), before);
  assert.notStrictEqual(merged, current);
});

test('bereits beantwortete Fragen dürfen weder ihre Frage noch ihren Eingabetyp wechseln', () => {
  assert.equal(typeof core.mergeQuestionPack, 'function', 'Zusammenführen fehlt');
  const current = clone(questionCourse), state = core.createState(current);
  state.answers['neu-frage-01'] = 'Antwort auf die ursprüngliche Frage';
  const before = JSON.stringify({current, state});
  for (const change of [task => {task.prompt = 'Ganz andere Frage';}, task => {task.kind = 'code';}]) {
    const incoming = clone(questionCourse);
    change(incoming.stages[0].tasks[0]);
    assert.throws(() => core.mergeQuestionPack(current, incoming, state), /beantwortet/);
  }
  assert.equal(JSON.stringify({current, state}), before);
});

test('unbeantwortete Fragen können über ihre ID aktualisiert werden', () => {
  assert.equal(typeof core.mergeQuestionPack, 'function', 'Zusammenführen fehlt');
  const current = clone(questionCourse), incoming = clone(questionCourse);
  incoming.stages[0].tasks[0].prompt = 'Schreibe eine Funktion.';
  incoming.stages[0].tasks[0].kind = 'code';
  const state = core.createState(current);
  state.answers['neu-frage-01'] = '   ';
  const merged = core.mergeQuestionPack(current, incoming, state);
  assert.equal(merged.stages[0].tasks[0].prompt, 'Schreibe eine Funktion.');
  assert.equal(merged.stages[0].tasks[0].kind, 'code');
  assert.equal(merged.stages[0].tasks.length, 1);
});

test('eine Fragen-ID darf durch den Import nicht in eine andere Etappe wandern', () => {
  assert.equal(typeof core.mergeQuestionPack, 'function', 'Zusammenführen fehlt');
  const current = clone(questionCourse), incoming = clone(questionCourse);
  incoming.stages[0].id = 'neu-02';
  assert.throws(() => core.mergeQuestionPack(current, incoming, core.createState(current)), /ID|Etappe/);
});

test('auch der zusammengeführte Kurs muss die Aufgabengrenze einhalten', () => {
  assert.equal(typeof core.mergeQuestionPack, 'function', 'Zusammenführen fehlt');
  const current = clone(questionCourse), incoming = clone(questionCourse);
  current.stages[0].tasks = Array.from({length: 7}, (_, index) => ({
    ...clone(questionCourse.stages[0].tasks[0]), id: 'alt-' + index
  }));
  incoming.stages[0].tasks = Array.from({length: 6}, (_, index) => ({
    ...clone(questionCourse.stages[0].tasks[0]), id: 'neu-' + index
  }));
  assert.throws(() => core.mergeQuestionPack(current, incoming, core.createState(current)));
});
