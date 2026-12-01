/* Prüfbare Logik: Zustand, Fortschritt, XP, Abzeichen, Export. */
globalThis.CppCore = (() => {
  const FORMAT = 'cpp-lernstudio', VERSION = 2, RATINGS = ['sitzt', 'wackelt', 'nochmal'];
  const games = block => block.sections.flatMap(section => section.items.filter(item => item.type === 'game'));
  const dict = () => Object.create(null);
  const questions = course => course.catalog.sections.flatMap(section => section.questions);
  // Offene Katalogfragen: noch nie gesehen oder nicht sicher.
  const openQuestions = (course, state) => questions(course).filter(item => state.catalog[item.id]?.rating !== 'sitzt');
  function createState(course) {
    return {schemaVersion: VERSION, active: course.blocks[0].id, games: dict(), answers: dict(), compared: dict(), ratings: dict(), checks: dict(), done: dict(), notes: dict(), exams: dict(), catalog: dict(), updatedAt: null};
  }
  function validateState(input, course) {
    if (!input || input.schemaVersion !== VERSION) throw new Error('Dieser Lernstand hat ein unbekanntes Format.');
    for (const key of ['games', 'answers', 'compared', 'ratings', 'checks', 'done', 'notes', 'exams']) {
      if (!input[key] || typeof input[key] !== 'object' || Array.isArray(input[key])) throw new Error('Der Lernstand ist unvollständig.');
    }
    const state = createState(course);
    const has = (key, id) => Object.hasOwn(input[key], id);
    const need = ok => { if (!ok) throw new Error('Der Lernstand enthält einen ungültigen Wert.'); };
    const text = (value, limit) => { need(typeof value === 'string' && value.length <= limit); return value; };
    const flag = value => { need(typeof value === 'boolean'); return value; };
    for (const block of course.blocks) {
      if (has('done', block.id)) state.done[block.id] = flag(input.done[block.id]);
      if (has('notes', block.id)) state.notes[block.id] = text(input.notes[block.id], 50000);
      if (has('exams', block.id)) { const start = input.exams[block.id]; need(Number.isFinite(start)); state.exams[block.id] = start; }
      for (const game of games(block)) if (has('games', game.id)) {
        const entry = input.games[game.id];
        need(entry && Number.isInteger(entry.tries) && entry.tries > 0);
        state.games[game.id] = {tries: entry.tries, solved: flag(entry.solved), first: flag(entry.first), open: flag(entry.open)};
      }
      for (const task of block.tasks) {
        if (has('answers', task.id)) state.answers[task.id] = text(input.answers[task.id], 150000);
        if (has('compared', task.id)) state.compared[task.id] = flag(input.compared[task.id]);
        if (has('ratings', task.id)) { need(RATINGS.includes(input.ratings[task.id])); state.ratings[task.id] = input.ratings[task.id]; }
        if (has('checks', task.id)) {
          const list = input.checks[task.id];
          need(Array.isArray(list) && list.length <= 60);
          state.checks[task.id] = task.checklist.map((_, i) => list[i] === true);
        }
      }
    }
    // Ältere Stände kennen den Fragenkatalog noch nicht.
    if (input.catalog !== undefined) {
      need(input.catalog && typeof input.catalog === 'object' && !Array.isArray(input.catalog));
      for (const item of questions(course)) if (Object.hasOwn(input.catalog, item.id)) {
        const entry = input.catalog[item.id];
        need(entry && typeof entry === 'object');
        state.catalog[item.id] = {answer: text(entry.answer, 50000), shown: flag(entry.shown), rating: entry.rating ?? null};
        need(entry.rating == null || RATINGS.includes(entry.rating));
      }
    }
    if (course.blocks.some(block => block.id === input.active)) state.active = input.active;
    if (input.updatedAt != null) { need(typeof input.updatedAt === 'string' && Number.isFinite(Date.parse(input.updatedAt))); state.updatedAt = input.updatedAt; }
    return state;
  }
  const norm = text => String(text).replace(/\s+/g, ' ').trim();
  const tight = text => String(text).replace(/\s+/g, '').replace(/;$/, '');
  function judge(game, answer) {
    if (game.kind === 'predict') return norm(answer) === norm(game.answer);
    if (game.kind === 'gap') return game.answers.every((list, i) => list.some(option => tight(option) === tight(answer[i] ?? '')));
    const right = game.options.findIndex(option => option.right);
    return game.kind === 'bug' ? answer.line === game.line && answer.option === right : answer === right;
  }
  // Erster Versuch zählt 10 XP, spätere 5; gelöst bleibt gelöst.
  function record(state, game, correct) {
    const old = state.games[game.id];
    const entry = old ? {...old} : {tries: 0, solved: false, first: false, open: false};
    entry.tries++;
    if (correct && entry.tries === 1) entry.first = true;
    entry.solved = entry.solved || correct;
    entry.open = !correct;
    state.games[game.id] = entry;
    return entry;
  }
  const hasAnswer = (state, task) => (state.answers[task.id] || '').trim().length >= 3;
  const taskDone = (state, task) => hasAnswer(state, task) && state.compared[task.id] === true;
  function progress(block, state) {
    const all = games(block), required = block.tasks.filter(task => task.required);
    const solved = all.filter(game => state.games[game.id]?.solved).length;
    const attempted = all.filter(game => state.games[game.id]).length;
    const tasks = required.filter(task => taskDone(state, task)).length;
    return {games: all.length, solved, attempted, required: required.length, tasks, ready: attempted === all.length && tasks === required.length, done: state.done[block.id] === true};
  }
  function stars(block, state) {
    const now = progress(block, state);
    if (!now.done) return 0;
    const confident = block.tasks.filter(task => task.required).every(task => state.ratings[task.id] === 'sitzt');
    return 1 + (now.solved === now.games ? 1 : 0) + (now.solved === now.games && confident ? 1 : 0);
  }
  function xp(course, state) {
    return course.blocks.reduce((sum, block) => sum
      + games(block).reduce((part, game) => part + (state.games[game.id]?.solved ? state.games[game.id].first ? 10 : 5 : 0), 0)
      + block.tasks.reduce((part, task) => part + (taskDone(state, task) ? task.required ? 20 : 10 : 0), 0), 0);
  }
  const maxXp = course => course.blocks.reduce((sum, block) => sum + games(block).length * 10 + block.tasks.reduce((part, task) => part + (task.required ? 20 : 10), 0), 0);
  const RANKS = ['Pointer-Neuling', 'Speicher-Pilot', 'Klassen-Architekt', 'Klausur-Profi'];
  function rank(course, state) {
    const max = maxXp(course), value = xp(course, state), limits = [0, .2, .5, .8].map(part => Math.ceil(max * part));
    const index = limits.filter(limit => value >= limit).length - 1;
    return {name: RANKS[index], xp: value, max, floor: limits[index], next: limits[index + 1] ?? null, nextName: RANKS[index + 1] ?? null};
  }
  function training(course, state) {
    return course.blocks.flatMap(block => [
      ...games(block).filter(game => state.games[game.id]?.open).map(game => ({block, game})),
      ...block.tasks.filter(task => ['wackelt', 'nochmal'].includes(state.ratings[task.id])).map(task => ({block, task}))
    ]);
  }
  // Gemischte Runde: offene Fehler zuerst, dann bereits gespielte Spiele.
  function mix(course, state, count = 8, random = Math.random) {
    const played = course.blocks.flatMap(block => games(block).filter(game => state.games[game.id]).map(game => ({block, game, key: (state.games[game.id].open ? -1 : 0) + random()})));
    return played.sort((a, b) => a.key - b.key).slice(0, count);
  }
  function points(task, state) {
    return task.checklist.reduce((sum, row, i) => sum + (state.checks[task.id]?.[i] ? row.points : 0), 0);
  }
  function examResult(block, state) {
    const max = block.tasks.reduce((sum, task) => sum + task.checklist.reduce((part, row) => part + row.points, 0), 0);
    const value = block.tasks.reduce((sum, task) => sum + points(task, state), 0);
    const scaled = value / max * 240;
    // Checkliste: 100 von 240 = 4,0 und 200 = 1,0; dazwischen lineare Schätzung.
    const grade = scaled < 100 ? null : Math.max(1, Math.round((4 - (scaled - 100) * .03) * 10) / 10);
    return {value, max, grade};
  }
  // Wie viel der Spiele und Pflichtübungen eines Klausurbereichs sitzt.
  function readiness(course, state) {
    return course.areas.map(area => {
      let got = 0, all = 0;
      for (const block of course.blocks.filter(item => area.blocks.includes(item.id))) {
        for (const game of games(block)) { all++; if (state.games[game.id]?.solved && !state.games[game.id].open) got++; }
        for (const task of block.tasks.filter(item => item.required)) { all += 3; if (taskDone(state, task)) got += ({sitzt: 3, wackelt: 1.5}[state.ratings[task.id]] || 0); }
      }
      return {...area, percent: all ? Math.round(got / all * 100) : 0};
    });
  }
  function badges(course, state) {
    const every = course.blocks.flatMap(block => games(block).map(game => [game, state.games[game.id]]));
    const solved = kind => every.filter(([game, entry]) => entry?.solved && (!kind || game.kind === kind)).length;
    const learn = course.blocks.filter(block => !block.exam), exams = course.blocks.filter(block => block.exam);
    const doneIds = ids => ids.every(id => state.done[id]);
    return [
      ['🌱', 'Angefangen', 'Löse dein erstes Minispiel', solved() >= 1],
      ['🐞', 'Kammerjäger', 'Löse 10 Bugjagden', solved('bug') >= 10],
      ['🔮', 'Menschlicher Compiler', 'Sage 10 Ausgaben richtig voraus', solved('predict') >= 10],
      ['🧩', 'Lückenfüller', 'Löse 10 Lückencodes', solved('gap') >= 10],
      ['🔍', 'Angaben-Leser', 'Erkenne 15 Konzepte', solved('pick') >= 15],
      ['🎯', 'Auf Anhieb', 'Löse 25 Spiele im ersten Versuch', every.filter(([, entry]) => entry?.first).length >= 25],
      ['🔁', 'Aus Fehlern gelernt', 'Löse 5 Spiele, die zuerst falsch waren', every.filter(([, entry]) => entry?.solved && !entry.first).length >= 5],
      ['⭐', 'Drei Sterne', 'Hole in einem Block alle drei Sterne', learn.some(block => stars(block, state) === 3)],
      ['🧹', 'Kein Speicherleck', 'Schließe Block 4 und 5 ab', doneIds(['b04', 'b05'])],
      ['🧬', 'Stammbaum', 'Schließe Block 9, 10 und 12 ab', doneIds(['b09', 'b10', 'b12'])],
      ['🌳', 'Waldläufer', 'Schließe Block 14 ab', doneIds(['b14'])],
      ['🧭', 'Pfadfinder', 'Schließe Block 15 und 16 ab', doneIds(['b15', 'b16'])],
      ['🏔️', 'Halbzeit', 'Schließe 8 Blöcke ab', learn.filter(block => state.done[block.id]).length >= 8],
      ['🥊', 'Endgegner', 'Bearbeite eine Probeklausur', exams.some(block => state.done[block.id])],
      ['🏆', 'Klausurbereit', 'Schätze eine Probeklausur auf mindestens 2,0 ein', exams.some(block => { const result = examResult(block, state); return state.done[block.id] && result.grade !== null && result.grade <= 2; })]
    ].map(([icon, title, text, earned]) => ({icon, title, text, earned}));
  }
  function makeExport(course, state, now = new Date().toISOString()) {
    const asked = course.blocks.flatMap(block => block.tasks.map(task => ({id: task.id, block: block.title, title: task.title, prompt: task.prompt}))).concat(questions(course).map(item => ({id: item.id, block: course.catalog.title, prompt: item.q})));
    return {format: FORMAT, version: VERSION, exportedAt: now, hinweis: 'Antworten sind ungeprüft; Punkte und Sterne sind Selbsteinschätzung.', questions: asked, state: validateState(state, course)};
  }
  function readExport(payload, course) {
    if (!payload || payload.format !== FORMAT || payload.version !== VERSION) throw new Error('Bitte wähle einen Export dieser App-Version. Ältere Exporte kannst du im Archiv öffnen.');
    return validateState(payload.state, course);
  }
  // Liest alten Browserstand oder alte Exportdatei nur zum Anzeigen.
  function readArchive(input) {
    const state = input?.state, stages = input?.course?.stages;
    if (!state || state.schemaVersion !== 1 || !Array.isArray(stages) || typeof state.answers !== 'object' || !state.answers) throw new Error('Das ist kein Lernstand der alten Version.');
    const list = [];
    for (const stage of stages) {
      if (!Array.isArray(stage?.tasks)) continue;
      for (const task of stage.tasks) {
        const answer = Object.hasOwn(state.answers, task?.id) ? state.answers[task.id] : '';
        if (typeof answer === 'string' && answer.trim()) list.push({stage: String(stage.title), title: String(task.title), prompt: String(task.prompt), answer});
      }
      const note = state.notes && Object.hasOwn(state.notes, stage.id) ? state.notes[stage.id] : '';
      if (typeof note === 'string' && note.trim()) list.push({stage: String(stage.title), title: 'Deine Notiz', prompt: '', answer: note});
    }
    return list;
  }
  // Editor-Hilfe für C++-Felder: liefert die Ersetzung {from, to, text, caret} oder null (Taste normal verarbeiten).
  function codeKey(value, start, end, key) {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const indent = value.slice(lineStart, start).match(/^[ \t]*/)[0];
    const before = value.slice(lineStart, start), next = value[end];
    const edit = (text, caret = start + text.length, from = start, to = end) => ({from, to, text, caret});
    if (key === 'Tab') return edit('  ');
    if (key === '{') return next === undefined || /[\s);}]/.test(next) ? edit('{}', start + 1) : null;
    if (key === '}') {
      if (start === end && next === '}') return edit('', start + 1, start, start);
      // Klammern schon ausgeglichen und die nächste Zeile schließt: leere Zeile entfernen statt doppelt schließen.
      // shortcut: zählt auch Klammern in Strings und Kommentaren mit, reicht für Übungscode.
      const lineEnd = value.indexOf('\n', start), count = char => value.split(char).length - 1;
      if (start === end && /^[ \t]*$/.test(before) && lineEnd >= 0 && /^[ \t]*$/.test(value.slice(start, lineEnd))
        && /^[ \t]*\}/.test(value.slice(lineEnd + 1)) && count('{') === count('}')) {
        const brace = value.indexOf('}', lineEnd + 1), removed = lineEnd - lineStart + 1;
        return edit('', brace + 1 - removed, lineStart, lineEnd + 1);
      }
      if (/^[ \t]+$/.test(before)) return edit(indent.slice(0, -2) + '}', lineStart + indent.length - 1, lineStart);
      return null;
    }
    if (key === 'Enter') {
      const opens = /\{\s*$/.test(before) || /^\s*(public|private|protected):\s*$/.test(before) ? '  ' : '';
      if (opens && start === end && next === '}') return edit('\n' + indent + '  \n' + indent, start + indent.length + 3);
      return edit('\n' + indent + opens);
    }
    if (key === 'Backspace' && start === end && value[start - 1] === '{' && next === '}') return edit('', start - 1, start - 1, start + 1);
    return null;
  }
  return {codeKey, games, questions, openQuestions, createState, validateState, judge, record, hasAnswer, taskDone, progress, stars, xp, maxXp, rank, training, mix, points, examResult, readiness, badges, makeExport, readExport, readArchive};
})();
