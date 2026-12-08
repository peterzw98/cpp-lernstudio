(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const course = JSON.parse($('course-data').textContent), materials = JSON.parse($('material-data').textContent);
  const core = window.CppCore;
  const KEY = 'cpp-lernstudio.theorie.v2', OLD_KEY = 'cpp-lernstudio.plan-2026-11.v1';
  const h = value => String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  // Code zuerst abtrennen, damit * und & darin unberührt bleiben.
  const inline = text => String(text).split(/`([^`]+)`/).map((part, i) => i % 2 ? `<code>${h(part)}</code>` : h(part)).join('').replace(/(<code>.*?<\/code>)|\*\*((?:<code>.*?<\/code>|[^*])+?)\*\*|\*([^*\s<](?:[^*<]*[^*\s<])?)\*/g, (all, code, strong, em) => code || (strong ? `<strong>${strong}</strong>` : `<em>${em}</em>`));
  const lines = text => String(text).split('\n');
  const catalogDrafts = new Map();
  let state = core.createState(course), view = 'home', storageFailed = false, locked = false;
  let currentPdf = null, toastTimer, examTimer, knownBadges, knownRank, imported = null, mixRound = null, catalogOpen = false, catalogOrder = null;

  try {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      let loaded;
      try { loaded = JSON.parse(saved); state = core.validateState(loaded, course); }
      catch (error) {
        // Unlesbaren Stand erst wegsichern, dann neu beginnen.
        localStorage.setItem(KEY + '.defekt-' + Date.now(), saved);
        warn('Der gespeicherte Lernstand war nicht lesbar. Er wurde im Browser gesichert; du kannst deine letzte Exportdatei importieren.');
      }
      if (Object.keys(state.catalog).some(id => Object.hasOwn(loaded.catalog[id], 'answer'))) {
        localStorage.setItem(KEY, JSON.stringify(state));
      }
    }
  } catch (error) { locked = true; warn('Der Browser erlaubt hier kein Speichern. Sichere deinen Stand über „Lernstand sichern“.'); }

  function warn(text) { $('storage-warning').textContent = text; $('storage-warning').hidden = false; }
  function toast(text) { $('toast').textContent = text; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000); }
  function persist() {
    state.updatedAt = new Date().toISOString();
    if (!locked) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); storageFailed = false; $('storage-warning').hidden = true; $('save-status').textContent = 'Auf diesem Gerät gespeichert'; }
      catch (error) { storageFailed = true; warn('Automatisches Speichern ist nicht möglich. Bitte nutze „Lernstand sichern“.'); }
    } else storageFailed = true;
    updateSide();
    celebrate();
  }
  function celebrate() {
    const earned = core.badges(course, state).filter(badge => badge.earned), rank = core.rank(course, state).name;
    const fresh = earned.find(badge => !knownBadges.has(badge.title));
    if (rank !== knownRank && core.xp(course, state) > 0 && RANK_ORDER.indexOf(rank) > RANK_ORDER.indexOf(knownRank)) toast(`🎉 Neuer Rang: ${rank}!`);
    else if (fresh) toast(`${fresh.icon} Trophäe freigeschaltet: ${fresh.title}`);
    knownBadges = new Set(earned.map(badge => badge.title)); knownRank = rank;
  }
  const RANK_ORDER = ['Pointer-Neuling', 'Speicher-Pilot', 'Klassen-Architekt', 'Klausur-Profi'];
  const getBlock = () => course.blocks.find(block => block.id === state.active) || course.blocks[0];
  const label = block => block.exam ? '★' : block.label || String(Number(block.id.slice(1)));
  const starText = count => '★'.repeat(count) + '☆'.repeat(3 - count);
  function daysLeft() {
    const today = new Date(), exam = new Date(course.examDate + 'T00:00:00');
    return Math.round((exam - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 864e5);
  }
  function go(next, blockId) {
    view = next; if (blockId) { state.active = blockId; persist(); }
    render(); window.scrollTo({top: 0, behavior: 'instant'}); $('main').focus({preventScroll: true});
  }

  function updateSide() {
    const rank = core.rank(course, state);
    $('rank-name').textContent = rank.name; $('xp-label').textContent = `${rank.xp} XP`;
    $('xp-bar').style.width = `${rank.next ? Math.round((rank.xp - rank.floor) / (rank.next - rank.floor) * 100) : 100}%`;
    $('rank-next').textContent = rank.next ? `Noch ${rank.next - rank.xp} XP bis ${rank.nextName}` : 'Höchster Rang erreicht';
    $('train-count').textContent = core.training(course, state).length;
    const badges = core.badges(course, state);
    $('badge-count').textContent = `${badges.filter(badge => badge.earned).length}/${badges.length}`;
    $('catalog-count').textContent = `${core.questions(course).length - core.openQuestions(course, state).length}/${core.questions(course).length}`;
    $('material-count').textContent = materials.length;
    const days = daysLeft();
    $('exam-days').textContent = days > 1 ? `NOCH ${days} TAGE BIS ZUR C++-KLAUSUR` : days === 1 ? 'MORGEN IST KLAUSUR' : days === 0 ? 'HEUTE IST KLAUSUR – VIEL ERFOLG!' : 'KLAUSUR GESCHRIEBEN';
    document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('selected', button.dataset.view === view));
    $('stage-nav').replaceChildren(...course.blocks.map(block => {
      const now = core.progress(block, state), button = document.createElement('button');
      const active = view === 'block' && block.id === state.active;
      button.className = 'stage-button' + (active ? ' active' : '') + (now.done ? ' done' : '');
      if (active) button.setAttribute('aria-current', 'step');
      button.innerHTML = `<span class="stage-number">${now.done ? '✓' : label(block)}</span><span class="stage-copy"><span class="stage-title">${h(block.title)}</span><span class="stage-date">${now.done ? starText(core.stars(block, state)) : `${now.attempted}/${now.games} Spiele`}</span></span>`;
      button.addEventListener('click', () => go('block', block.id));
      return button;
    }));
  }

  // ---------- Inhalte ----------
  const KEYWORDS = new Set('alignas and auto bool break case catch char class const continue default delete do double else enum explicit extern false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename unsigned using virtual void while override string ostream istream'.split(' '));
  function paint(code) {
    return code.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(^[ \t]*#[^\n]*)|\b([A-Za-z_]\w*)\b|([&<>])/gm, (all, comment, text, pre, word, sign) =>
      comment ? `<i class="c-com">${h(comment)}</i>` : text ? `<i class="c-str">${h(text)}</i>` : pre ? `<i class="c-pre">${h(pre)}</i>` : word ? (KEYWORDS.has(word) ? `<i class="c-key">${word}</i>` : word) : sign ? h(sign) : all);
  }
  function numbered(code) { return `<pre class="code" tabindex="0"><code>${lines(paint(code)).map(row => `<span class="row">${row || ' '}</span>`).join('')}</code></pre>`; }
  function itemHtml(item) {
    if (item.type === 'p') return `<p>${inline(item.text)}</p>`;
    if (item.type === 'list') return `<ul>${item.items.map(text => `<li>${inline(text)}</li>`).join('')}</ul>`;
    if (item.type === 'code') return `<div class="code-box${item.bad ? ' is-bad' : ''}">${item.bad ? '<span class="code-tag">ABSICHTLICH FALSCH</span>' : ''}${numbered(item.code)}</div>`;
    if (item.type === 'out') return `<div class="output"><span>AUSGABE</span><pre>${h(item.text)}</pre></div>`;
    if (item.type === 'text') return `<pre class="sketch" tabindex="0">${h(item.text)}</pre>`;
    if (item.type === 'merke') return `<div class="merke"><h4>Merkkasten: Angabe → Konstrukt → Code</h4><button class="button button-light button-small recall" aria-pressed="false">Code verdecken und selbst aufsagen</button><table><tbody>${item.rows.map(row => `<tr><td>${inline(row[0])}</td><td>${inline(row[1])}</td><td><code>${h(row[2])}</code></td></tr>`).join('')}</tbody></table></div>`;
    return '';
  }
  const ICONS = {bug: '🐞', predict: '🔮', gap: '🧩', pick: '🔍'};
  // Antwortmöglichkeiten mischen, aber je Spiel immer gleich.
  function order(game) {
    let seed = [...game.id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
    const list = game.options.map((_, i) => i);
    for (let i = list.length - 1; i > 0; i--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (i + 1); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  function gameCard(game, onSolved) {
    const card = document.createElement('section');
    card.className = 'game'; card.setAttribute('aria-label', game.title);
    function draw() {
      const entry = state.games[game.id];
      const solved = entry?.solved && !entry.open;
      card.classList.toggle('solved', !!solved);
      card.innerHTML = `<div class="game-head"><span class="game-icon" aria-hidden="true">${ICONS[game.kind]}</span><div><span class="eyebrow">MINISPIEL · ${({bug: 'BUGJAGD', predict: 'AUSGABE VORHERSAGEN', gap: 'LÜCKENCODE', pick: 'KONZEPT ERKENNEN'})[game.kind]}</span><h4>${inline(game.title)}</h4></div><span class="game-xp">${entry?.solved ? `✓ ${entry.first ? 10 : 5} XP` : entry ? '5 XP' : '10 XP'}</span></div><div class="game-body"></div><div class="game-result" role="status"></div>`;
      const body = card.querySelector('.game-body'), result = card.querySelector('.game-result');
      let chosenLine = null;
      const finish = answer => {
        const correct = core.judge(game, answer);
        core.record(state, game, correct); persist();
        card.classList.toggle('solved', correct);
        card.querySelector('.game-xp').textContent = state.games[game.id].solved ? `✓ ${state.games[game.id].first ? 10 : 5} XP` : '5 XP';
        result.className = 'game-result ' + (correct ? 'right' : 'wrong');
        const truth = game.kind === 'predict' ? `<pre>${h(game.answer)}</pre>` : game.kind === 'gap' ? `<p>Richtig: ${game.answers.map(list => `<code>${h(list[0])}</code>`).join(', ')}</p>` : game.kind === 'bug' ? `<p>Zeile ${game.line + 1}: <code>${h(game.options.find(option => option.right).text)}</code></p>` : `<p><strong>${inline(game.options.find(option => option.right).text)}</strong></p>`;
        result.innerHTML = `<strong>${correct ? 'Richtig!' : 'Noch nicht.'}</strong>${truth}<p>${inline(game.explain)}</p>`;
        body.querySelectorAll('button,input,textarea').forEach(element => { element.disabled = true; });
        const again = document.createElement('button');
        again.className = 'button button-light button-small'; again.textContent = 'Nochmal'; again.addEventListener('click', draw);
        result.append(again);
        refreshStatus();
        if (onSolved) onSolved(correct);
      };
      const choices = pick => {
        const box = document.createElement('div'); box.className = 'choices';
        for (const index of order(game)) {
          const button = document.createElement('button');
          button.className = 'choice'; button.innerHTML = game.kind === 'bug' ? `<code>${h(game.options[index].text)}</code>` : inline(game.options[index].text);
          button.addEventListener('click', () => pick(index)); box.append(button);
        }
        return box;
      };
      if (game.kind === 'pick') { const ask = document.createElement('div'); ask.className = 'ask'; ask.innerHTML = game.prompt.split(/\n\n+/).map(part => `<p>${inline(part)}</p>`).join(''); body.append(ask, choices(index => finish(index))); }
      if (game.kind === 'bug') {
        body.innerHTML = '<p>1. Klicke die Zeile mit dem Fehler an.</p>';
        const code = document.createElement('div'); code.className = 'bug-code'; code.setAttribute('role', 'group'); code.setAttribute('aria-label', 'Codezeilen');
        const step = document.createElement('div');
        lines(paint(game.code)).forEach((row, index) => {
          const button = document.createElement('button');
          button.className = 'bug-line'; button.innerHTML = `<span class="num">${index + 1}</span><span>${row || ' '}</span>`;
          button.addEventListener('click', () => {
            chosenLine = index;
            code.querySelectorAll('button').forEach((other, i) => { other.classList.toggle('chosen', i === index); other.setAttribute('aria-pressed', String(i === index)); });
            step.innerHTML = `<p>2. Wie muss Zeile ${index + 1} richtig lauten?</p>`;
            step.append(choices(option => finish({line: chosenLine, option})));
          });
          code.append(button);
        });
        body.append(code, step);
      }
      if (game.kind === 'predict') {
        body.innerHTML = `${numbered(game.code)}<label>Was gibt das Programm aus?<textarea class="predict" rows="2" spellcheck="false"></textarea></label>`;
        const button = document.createElement('button'); button.className = 'button button-dark button-small'; button.textContent = 'Prüfen';
        button.addEventListener('click', () => { const value = body.querySelector('textarea').value; if (value.trim()) finish(value); });
        body.append(button);
      }
      if (game.kind === 'gap') {
        const chunks = game.code.split('[[]]');
        body.innerHTML = `<pre class="code gap-code"><code>${chunks.map((chunk, i) => paint(chunk) + (i < chunks.length - 1 ? `<input class="gap" size="${Math.min(34, Math.max(5, ...game.answers[i].map(text => text.length)) + 1)}" aria-label="Lücke ${i + 1}" autocomplete="off" autocapitalize="off" spellcheck="false">` : '')).join('')}</code></pre>`;
        const button = document.createElement('button'); button.className = 'button button-dark button-small'; button.textContent = 'Prüfen';
        button.addEventListener('click', () => { const values = [...body.querySelectorAll('input')].map(input => input.value); if (values.every(value => value.trim())) finish(values); else toast('Fülle erst alle Lücken.'); });
        body.append(button);
      }
      if (entry && !result.innerHTML) result.innerHTML = `<span class="muted">${solved ? 'Schon gelöst. Du kannst es zur Wiederholung noch einmal spielen.' : 'Zuletzt falsch. Versuch es nochmal!'}</span>`;
    }
    draw();
    return card;
  }
  function taskCard(task, block) {
    const card = document.createElement('article');
    card.className = 'task-card'; card.id = task.id;
    const code = task.kind === 'code';
    card.innerHTML = `<div class="task-heading"><span class="task-tag ${task.required ? 'must' : ''}">${task.required ? 'PFLICHT' : 'OPTIONAL'}</span><span class="task-origin">${h(task.origin || 'Eigene Übung')} · ca. ${task.minutes} Min. · ${task.required ? 20 : 10} XP</span></div><h3>${h(task.title)}</h3><div class="task-prompt">${task.prompt.split(/\n\n+/).map(part => /^- /m.test(part) ? `<ul>${lines(part).filter(row => row.startsWith('- ')).map(row => `<li>${inline(row.slice(2))}</li>`).join('')}</ul>` : `<p>${inline(part)}</p>`).join('')}</div>${task.starter ? `<details><summary>Vorgegebener Code</summary>${numbered(task.starter)}</details>` : ''}<label class="answer-label" for="in-${task.id}">${code ? 'Dein C++-Code' : 'Deine Antwort'}</label><textarea id="in-${task.id}" class="answer-input ${code ? 'code-input' : ''}" rows="${code ? 16 : 7}" spellcheck="${!code}"></textarea><div class="task-actions"><button class="button button-dark compare">Lösung vergleichen</button><button class="button button-light stuck">Ich komme nicht weiter</button><span class="muted hint"></span></div><div class="compare-box"></div>`;
    const input = card.querySelector('textarea'), button = card.querySelector('.compare');
    input.value = state.answers[task.id] || '';
    const sync = () => { button.disabled = !core.hasAnswer(state, task); card.querySelector('.hint').textContent = button.disabled ? 'Erst selbst versuchen, dann vergleichen.' : ''; };
    input.addEventListener('input', () => { state.answers[task.id] = input.value; persist(); sync(); refreshStatus(); });
    if (code) input.addEventListener('keydown', event => { // Escape verlässt das Feld, damit Tab-Einrückung die Tastaturbedienung nicht einsperrt.
      if (event.key === 'Escape') { button.focus(); return; }
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey && event.key === 'Tab' || event.isComposing) return;
      const change = core.codeKey(input.value, input.selectionStart, input.selectionEnd, event.key);
      if (!change) return;
      event.preventDefault();
      input.setSelectionRange(change.from, change.to);
      // execCommand hält Strg+Z funktionsfähig; setRangeText ist der Ersatz, falls der Browser es nicht kann.
      if (change.text || change.from !== change.to) {
        if (!document.execCommand(change.text ? 'insertText' : 'delete', false, change.text)) { input.setRangeText(change.text, change.from, change.to); input.dispatchEvent(new Event('input')); }
      }
      input.setSelectionRange(change.caret, change.caret);
    });
    card.querySelector('.stuck').addEventListener('click', () => {
      if (!input.value.includes('Ich komme nicht weiter:')) input.value += (input.value.trim() ? '\n' : '') + (code ? '// ' : '') + 'Ich komme nicht weiter: ';
      input.dispatchEvent(new Event('input')); input.focus(); input.setSelectionRange(input.value.length, input.value.length);
      toast('Schreib kurz dazu, wo es hakt. Danach kannst du die Lösung ansehen.');
    });
    const showSolution = () => {
      const total = task.checklist.reduce((sum, row) => sum + row.points, 0);
      const box = card.querySelector('.compare-box');
      const view = text => code ? numbered(text) : `<div class="solution-text">${text.split(/\n\n+/).map(part => `<p>${inline(part)}</p>`).join('')}</div>`;
      box.innerHTML = `<div class="compare-grid"><div><h4>Deine Antwort</h4>${code ? numbered(input.value) : `<pre class="sketch">${h(input.value)}</pre>`}</div><div><h4>Musterlösung <small>(eigene, geprüft)</small></h4>${view(task.solution)}</div></div>${task.originals.map(name => `<details><summary>Lösung des Professors: ${h(name)}</summary><p class="muted">Quelle: <a href="${h(course.originals[name].source)}" target="_blank" rel="noopener noreferrer">computerix.info</a> · Klaus Kusche</p>${numbered(course.originals[name].code)}</details>`).join('')}<div class="check-box"><h4>Was bringt Punkte? <span class="points"></span></h4><div class="checks"></div><h4>Typische Fehler</h4><ul>${task.mistakes.map(text => `<li>${inline(text)}</li>`).join('')}</ul><h4>Wie sicher bist du?</h4><div class="ratings"></div></div>`;
      const points = () => { box.querySelector('.points').textContent = `${core.points(task, state)} von ${total}`; };
      task.checklist.forEach((row, index) => {
        const item = document.createElement('label'); item.className = 'check';
        item.innerHTML = `<input type="checkbox"><span>${inline(row.text)}</span><b>${row.points} P</b>`;
        const box2 = item.querySelector('input'); box2.checked = !!state.checks[task.id]?.[index];
        box2.addEventListener('change', () => { const list = task.checklist.map((_, i) => !!state.checks[task.id]?.[i]); list[index] = box2.checked; state.checks[task.id] = list; persist(); points(); refreshStatus(); });
        box.querySelector('.checks').append(item);
      });
      for (const [value, text] of [['sitzt', '✓ Sitzt'], ['wackelt', '~ Wackelt'], ['nochmal', '↻ Nochmal']]) {
        const item = document.createElement('button'); item.className = 'choice rating'; item.textContent = text;
        const mark = () => box.querySelectorAll('.rating').forEach((other, i) => { const on = ['sitzt', 'wackelt', 'nochmal'][i] === state.ratings[task.id]; other.classList.toggle('chosen', on); other.setAttribute('aria-pressed', String(on)); });
        item.addEventListener('click', () => { state.ratings[task.id] = value; persist(); mark(); refreshStatus(); });
        box.querySelector('.ratings').append(item); mark();
      }
      points();
    };
    button.addEventListener('click', () => { state.compared[task.id] = true; persist(); showSolution(); refreshStatus(); });
    if (core.taskDone(state, task)) showSolution();
    sync();
    return card;
  }
  function resourceCard(material) { return `<article class="resource-card"><div class="document-icon" aria-hidden="true">PDF</div><h3>${h(material.title)}</h3><p class="resource-meta">${h(material.type)}</p><button class="button button-light button-small" data-open="${h(material.id)}">Öffnen ↗</button></article>`; }

  // ---------- Ansichten ----------
  let refreshStatus = () => {};
  function renderBlock() {
    const block = getBlock(), index = course.blocks.indexOf(block), main = $('main');
    main.innerHTML = `<section class="stage-header"><div><span class="eyebrow">${block.exam ? 'ENDGEGNER' : `BLOCK ${label(block)}`} · ${h(block.topic).toUpperCase()}</span><h1>${h(block.title)}</h1><p>${inline(block.intro)}</p></div><div class="session-badge">${block.exam ? `${block.minutes} Min. auf Zeit` : `Theorie ca. ${block.minutes} Min.`}</div></section><section class="goal-card"><div class="goal-copy"><h2>Das kannst du danach</h2><ul class="goals">${block.goals.map(goal => `<li>${inline(goal)}</li>`).join('')}</ul></div></section><div class="lesson"></div><section id="exercises"><h2 class="part-title">${block.exam ? 'Die Aufgaben' : 'Übung'}</h2></section><section class="task-card finish"><h3>Block abschließen</h3><div id="finish-status"></div><label class="answer-label" for="notes">Deine Notizen</label><textarea id="notes" class="answer-input" rows="3"></textarea><div class="task-actions"><button class="button button-dark" id="finish"></button>${index < course.blocks.length - 1 ? '<button class="button button-light" id="next">Nächster Block →</button>' : ''}</div></section>${block.resources.length ? `<section><h2 class="part-title">Originale zum Nachschlagen</h2><div class="library-grid">${block.resources.map(id => resourceCard(materials.find(item => item.id === id))).join('')}</div></section>` : ''}`;
    const lesson = main.querySelector('.lesson');
    if (block.sections.length > 1) { const toc = document.createElement('nav'); toc.className = 'toc'; toc.setAttribute('aria-label', 'Abschnitte'); block.sections.forEach((section, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}. ${section.title}`; b.addEventListener('click', () => document.getElementById(`sec-${i}`).scrollIntoView()); toc.append(b); }); lesson.append(toc); }
    block.sections.forEach((section, i) => {
      const part = document.createElement('section'); part.className = 'theory'; part.id = `sec-${i}`;
      part.innerHTML = `<h2><span>${i + 1}</span>${inline(section.title)}</h2>`;
      for (const item of section.items) { if (item.type === 'game') part.append(gameCard(item)); else part.insertAdjacentHTML('beforeend', itemHtml(item)); }
      lesson.append(part);
    });
    const list = main.querySelector('#exercises');
    if (block.exam) {
      const clock = document.createElement('div'); clock.className = 'exam-clock'; list.append(clock);
      const tick = () => {
        const start = state.exams[block.id];
        if (!start) { clock.innerHTML = '<p>Ohne Hilfsmittel, am besten auf Papier. Danach hier eintragen und vergleichen.</p>'; const b = document.createElement('button'); b.className = 'button button-dark'; b.textContent = `Timer starten (${block.minutes} Min.)`; b.addEventListener('click', () => { state.exams[block.id] = Date.now(); persist(); tick(); examTimer = setInterval(tick, 1000); }); clock.append(b); return; }
        const left = Math.round(block.minutes * 60 - (Date.now() - start) / 1000);
        if (!clock.querySelector('strong')) { clock.innerHTML = '<strong role="timer"></strong>'; const b = document.createElement('button'); b.className = 'button button-light button-small'; b.textContent = 'Timer zurücksetzen'; b.addEventListener('click', () => { delete state.exams[block.id]; clearInterval(examTimer); persist(); clock.replaceChildren(); tick(); }); clock.append(b); }
        clock.querySelector('strong').textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Zeit ist um – ab jetzt vergleichen.';
        if (left <= 0) clearInterval(examTimer);
      };
      tick(); if (state.exams[block.id]) examTimer = setInterval(tick, 1000);
    }
    [...block.tasks].sort((a, b) => b.required - a.required).forEach(task => list.append(taskCard(task, block)));
    $('notes').value = state.notes[block.id] || '';
    $('notes').addEventListener('input', event => { state.notes[block.id] = event.target.value; persist(); });
    refreshStatus = () => {
      const now = core.progress(block, state);
      let text = block.exam ? '' : `<p>Spiele versucht: <b>${now.attempted}/${now.games}</b> · gelöst: <b>${now.solved}/${now.games}</b></p>`;
      if (now.required) text += `<p>Pflichtübungen verglichen: <b>${now.tasks}/${now.required}</b></p>`;
      if (block.exam) { const r = core.examResult(block, state); text += `<p>Selbst bewertet: <b>${r.value} von ${r.max} Punkten</b>${r.value ? ` · grobe Schätzung: <b>${r.grade === null ? 'unter 4,0' : r.grade.toFixed(1).replace('.', ',')}</b>` : ''}</p>`; }
      if (now.done) text += `<p class="big-stars">${starText(core.stars(block, state))}</p><p class="muted">★ abgeschlossen · ★ alle Spiele gelöst · ★ Pflichtübungen „sitzt“</p>`;
      $('finish-status').innerHTML = text;
      $('finish').disabled = !now.done && !now.ready;
      $('finish').textContent = now.done ? 'Block wieder öffnen' : now.ready ? 'Block abschließen ✓' : 'Noch nicht alles bearbeitet';
    };
    $('finish').addEventListener('click', () => { state.done[block.id] = !state.done[block.id]; persist(); refreshStatus(); });
    $('next')?.addEventListener('click', () => go('block', course.blocks[index + 1].id));
    refreshStatus();
  }
  function renderHome() {
    const rank = core.rank(course, state), open = course.blocks.filter(block => !state.done[block.id]), days = daysLeft();
    const next = open[0], weeks = Math.max(1, days) / 7;
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">DEINE MISSION</span><h1>${next ? (Object.keys(state.games).length ? 'Weiter geht’s.' : 'Los geht’s.') : 'Alles geschafft!'}</h1><p>${next ? `Als Nächstes: <strong>${h(next.title)}</strong>. ${days > 0 ? `Noch ${open.length} Einheiten in ${days} Tagen, das sind etwa ${Math.ceil(open.length / weeks)} pro Woche.` : ''}` : 'Wiederhole jetzt, was noch wackelt.'}</p>${next ? '<button class="button button-dark" id="continue">Weiterlernen →</button>' : ''} <button class="button button-light" id="mix">🎲 Gemischte Runde</button></div><div class="rank-card"><span>RANG</span><b>${rank.name}</b><small>${rank.xp} von ${rank.max} XP</small></div></section><h2 class="part-title">Klausur-Radar</h2><p class="muted">Aus gelösten Spielen und deiner Selbsteinschätzung. Keine Notenprognose.</p><div class="radar">${core.readiness(course, state).map(area => `<div><div class="progress-caption"><span>${h(area.title)} · ${area.points} P</span><strong>${area.percent} %</strong></div><div class="progress-track"><span style="width:${area.percent}%"></span></div></div>`).join('')}</div><h2 class="part-title">Deine Karte</h2><div class="map"></div>`;
    const map = $('main').querySelector('.map');
    course.blocks.forEach(block => {
      const now = core.progress(block, state), b = document.createElement('button');
      b.className = 'map-tile' + (now.done ? ' done' : '') + (block === next ? ' next' : '') + (block.exam ? ' boss' : '');
      b.innerHTML = `<span class="map-num">${block.exam ? '🥊' : label(block)}</span><b>${h(block.title)}</b><small>${now.done ? starText(core.stars(block, state)) : `${block.minutes} Min. · ${block.tasks.some(task => task.required) ? 'Pflichtübung' : 'Übung optional'}`}</small>`;
      b.addEventListener('click', () => go('block', block.id)); map.append(b);
    });
    $('continue')?.addEventListener('click', () => go('block', next.id));
    $('mix').addEventListener('click', startMix);
  }
  function startMix() {
    mixRound = {items: core.mix(course, state), index: 0, right: 0};
    if (!mixRound.items.length) { toast('Spiele zuerst ein paar Minispiele in den Blöcken. Daraus entsteht deine Runde.'); return; }
    go('mix');
  }
  function renderMix() {
    if (!mixRound) { view = 'home'; renderHome(); return; }
    const {items, index, right} = mixRound;
    if (index >= items.length) { $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">GEMISCHTE RUNDE</span><h1>${right} von ${items.length} richtig</h1><p>${right === items.length ? 'Fehlerfrei. Stark!' : 'Was falsch war, liegt unter „Nochmal üben“.'}</p><button class="button button-dark" id="again">Neue Runde</button></div></section>`; $('again').addEventListener('click', startMix); return; }
    const {block, game} = items[index];
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">GEMISCHTE RUNDE · ${index + 1} VON ${items.length}</span><h1>${h(block.title)}</h1></div></section><div class="lesson"></div><div class="task-actions"><button class="button button-dark" id="next-mix" disabled>Weiter →</button></div>`;
    let counted = false;
    // Nur der erste Versuch einer Runde zählt für das Rundenergebnis.
    $('main').querySelector('.lesson').append(gameCard(game, correct => { if (!counted) { counted = true; if (correct) mixRound.right++; } $('next-mix').disabled = false; }));
    $('next-mix').addEventListener('click', () => { mixRound.index++; go('mix'); });
  }
  function renderTraining() {
    const list = core.training(course, state);
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">NOCHMAL ÜBEN</span><h1>${list.length ? `${list.length} offene Übungsstellen` : 'Nichts offen.'}</h1><p>Falsche Spiele verschwinden nach einer richtigen Antwort, Übungen nach „sitzt“.</p></div></section><div class="lesson"></div>`;
    const box = $('main').querySelector('.lesson');
    for (const {block, game, task} of list) {
      box.insertAdjacentHTML('beforeend', `<p class="eyebrow">${h(block.title)}</p>`);
      if (game) box.append(gameCard(game));
      else { const b = document.createElement('button'); b.className = 'choice'; b.textContent = `Übung: ${task.title} (${state.ratings[task.id]})`; b.addEventListener('click', () => { go('block', block.id); document.getElementById(task.id).scrollIntoView(); }); box.append(b); }
    }
  }
  const BASIS = {folien: 'Aus den Folien', hergeleitet: 'Aus Folien hergeleitet', fehlt: 'Fachliche Ergänzung'};
  function questionCard(item, number) {
    const card = document.createElement('article');
    card.className = 'task-card'; card.id = item.id;
    const entry = () => state.catalog[item.id] || {shown: false, rating: null};
    const save = change => { state.catalog[item.id] = {...entry(), ...change}; persist(); };
    const figures = (item.figures || []).map(figure => `<figure class="catalog-figure"><img src="${h(figure.src)}" alt="${h(figure.alt)}"><figcaption>${h(figure.source)}</figcaption></figure>`).join('');
    card.innerHTML = `<div class="task-heading"><span class="task-tag basis-${item.basis}">${BASIS[item.basis]}</span><span class="task-origin">Frage ${number}</span></div><h3>${h(item.q)}</h3>${catalogOrder ? '' : figures}<label class="answer-label" for="q-${item.id}">Deine Antwort (Stichworte genügen)</label><textarea id="q-${item.id}" class="answer-input" rows="3"></textarea><div class="task-actions"><button class="button button-dark show">Antwort vergleichen</button><button class="button button-light skip">Weiß ich nicht</button></div><div class="catalog-answer"></div>`;
    const input = card.querySelector('textarea'), show = card.querySelector('.show'), box = card.querySelector('.catalog-answer');
    input.autocomplete = 'off';
    input.value = catalogDrafts.get(item.id) ?? '';
    const sync = () => { show.disabled = input.value.trim().length < 3; };
    const reveal = () => {
      const extra = item.extra ? `<div class="extra"><b>${item.basis === 'fehlt' ? 'Musterantwort' : 'Ergänzung / Hinweis'}</b><p>${h(item.extra)}</p></div>` : '';
      box.innerHTML = `${item.points.length ? `<h4>Das steht in den Folien</h4><ul>${item.points.map(point => `<li>${h(point.t)} <span class="source">${h(point.s)}</span></li>`).join('')}</ul>` : ''}${catalogOrder ? figures : ''}${extra}<h4>Wie sicher bist du?</h4><div class="ratings"></div>`;
      for (const [value, text] of [['sitzt', '✓ Sitzt'], ['wackelt', '~ Wackelt'], ['nochmal', '↻ Nochmal']]) {
        const button = document.createElement('button');
        button.className = 'choice rating'; button.textContent = text; button.dataset.value = value;
        button.addEventListener('click', () => { save({rating: value}); mark(); refreshStatus(); });
        box.querySelector('.ratings').append(button);
      }
      const mark = () => box.querySelectorAll('.rating').forEach(button => { const on = entry().rating === button.dataset.value; button.classList.toggle('chosen', on); button.setAttribute('aria-pressed', String(on)); });
      mark();
    };
    input.addEventListener('input', () => { catalogDrafts.set(item.id, input.value); sync(); });
    show.addEventListener('click', () => { save({shown: true}); reveal(); });
    card.querySelector('.skip').addEventListener('click', () => { save({shown: true, rating: entry().rating || 'nochmal'}); reveal(); refreshStatus(); });
    if (entry().shown && !catalogOrder) reveal();
    sync();
    return card;
  }
  function renderCatalog() {
    const all = core.questions(course), numbers = new Map(all.map((item, i) => [item.id, i + 1]));
    const count = basis => all.filter(item => item.basis === basis).length;
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">ZWEITES FACH</span><h1>${h(course.catalog.title)}</h1><p>Nur die ${all.length} Fragen aus dem Katalog. Seitenzahlen meinen die Seite der PDF-Datei. ${count('folien')} Antworten stehen in den Folien, ${count('hergeleitet')} sind daraus hergeleitet, ${count('fehlt')} fehlen dort und sind als Ergänzung markiert.</p><p>Deine Antworten werden nicht gespeichert. Sie bleiben bis zum Neuladen oder Schließen der Seite verfügbar. Deine Bewertungen bleiben im Lernstand.</p><button class="button button-dark" id="quiz">${catalogOrder ? 'Zurück zur Liste' : '🎲 Abfragen (gemischt, offene zuerst)'}</button> ${catalogOrder ? '' : `<button class="button button-light" id="only-open" aria-pressed="${catalogOpen}">${catalogOpen ? 'Alle zeigen' : 'Nur offene zeigen'}</button>`}</div><div class="rank-card"><span>SITZT</span><b id="catalog-done"></b><small>${all.length} Fragen</small></div></section><div id="catalog-list"></div>`;
    const list = $('catalog-list');
    refreshStatus = () => { $('catalog-done').textContent = String(all.length - core.openQuestions(course, state).length); };
    refreshStatus();
    $('quiz').addEventListener('click', () => {
      if (catalogOrder) catalogOrder = null;
      else {
        const open = new Set(core.openQuestions(course, state).map(item => item.id));
        catalogOrder = {items: all.map(item => [(open.has(item.id) ? 0 : 1) + Math.random(), item]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]), index: 0};
      }
      go('catalog');
    });
    $('only-open')?.addEventListener('click', () => { catalogOpen = !catalogOpen; render(); });
    if (catalogOrder) {
      const {items, index} = catalogOrder;
      if (index >= items.length) { list.innerHTML = '<p>Alle Fragen dieser Runde bearbeitet.</p>'; return; }
      const item = items[index];
      list.innerHTML = `<p class="eyebrow">${index + 1} VON ${items.length}</p>`;
      list.append(questionCard(item, numbers.get(item.id)));
      const next = document.createElement('button');
      next.className = 'button button-dark'; next.textContent = 'Nächste Frage →';
      next.addEventListener('click', () => { catalogOrder.index++; go('catalog'); });
      const row = document.createElement('div'); row.className = 'task-actions'; row.append(next); list.append(row);
      return;
    }
    for (const section of course.catalog.sections) {
      list.insertAdjacentHTML('beforeend', `<h2 class="part-title">${h(section.title)}</h2>${section.note ? `<p class="muted">${h(section.note)}</p>` : ''}`);
      const shown = section.questions.filter(item => !catalogOpen || state.catalog[item.id]?.rating !== 'sitzt');
      for (const item of shown) list.append(questionCard(item, numbers.get(item.id)));
      if (section.questions.length && !shown.length) list.insertAdjacentHTML('beforeend', '<p class="muted">Hier sitzt alles.</p>');
    }
  }
  function renderTrophies() {
    const list = core.badges(course, state);
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">TROPHÄEN</span><h1>${list.filter(item => item.earned).length} von ${list.length}</h1><p>Keine Serien, keine Strafen: Pausentage kosten nichts.</p></div></section><div class="badge-grid">${list.map(item => `<div class="badge ${item.earned ? 'earned' : ''}"><span aria-hidden="true">${item.icon}</span><b>${h(item.title)}</b><small>${h(item.text)}</small><em>${item.earned ? 'Freigeschaltet' : 'Noch offen'}</em></div>`).join('')}</div>`;
  }
  function renderMaterials() {
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">ORIGINALE</span><h1>Alles zum Nachschlagen</h1><p>Aufgaben, Zettel und Skripten von Klaus Kusche, vollständig in dieser Datei.</p></div></section>${[['Klausur', 'Klausur-Checkliste'], ['Aufgabe', 'Originalaufgaben'], ['Lesestoff', 'Skripten und Zettel']].map(([type, title]) => `<h2 class="part-title">${title}</h2><div class="library-grid">${materials.filter(item => item.type === type).map(resourceCard).join('')}</div>`).join('')}`;
  }
  function renderArchive() {
    let list = [], note = '';
    try { const raw = localStorage.getItem(OLD_KEY); if (raw) list = core.readArchive(JSON.parse(raw)); } catch (error) { note = 'Der alte Browserstand ist nicht lesbar. Er wurde nicht verändert.'; }
    if (imported) list = imported;
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">ARCHIV</span><h1>Deine bisherigen Antworten</h1><p>${imported ? 'Geladen aus deiner Exportdatei.' : 'Aus dem alten Lernstudio in diesem Browser. Nur zum Nachlesen.'} ${h(note)}</p><button class="button button-light" id="open-archive">Alte Exportdatei öffnen</button></div></section>${list.length ? list.map(item => `<article class="task-card"><span class="eyebrow">${h(item.stage)}</span><h3>${h(item.title)}</h3><p class="task-prompt">${h(item.prompt)}</p><pre class="sketch">${h(item.answer)}</pre></article>`).join('') : '<p>Keine alten Antworten gefunden. Du kannst eine Exportdatei der alten Version öffnen.</p>'}`;
    $('open-archive').addEventListener('click', () => $('archive-file').click());
  }
  function render() {
    clearInterval(examTimer); refreshStatus = () => {};
    ({home: renderHome, block: renderBlock, train: renderTraining, trophies: renderTrophies, catalog: renderCatalog, materials: renderMaterials, archive: renderArchive, mix: renderMix})[view]();
    document.querySelectorAll('.recall').forEach(button => button.addEventListener('click', () => { const on = button.parentElement.classList.toggle('covered'); button.setAttribute('aria-pressed', String(on)); button.textContent = on ? 'Code wieder zeigen' : 'Code verdecken und selbst aufsagen'; }));
    document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openPdf(button.dataset.open)));
    updateSide();
  }

  // ---------- Dateien ----------
  const pdfBlob = material => new Blob([Uint8Array.from(atob(material.base64), char => char.charCodeAt(0))], {type: 'application/pdf'});
  function download(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
  function openPdf(id) {
    currentPdf = materials.find(item => item.id === id);
    $('pdf-title').textContent = currentPdf.title;
    $('pdf-source').hidden = !/^https?:/.test(currentPdf.source); $('pdf-source').href = currentPdf.source;
    if (currentPdf.previews.length) $('pdf-preview').replaceChildren(...currentPdf.previews.map((src, i) => { const figure = document.createElement('figure'), img = document.createElement('img'); img.src = src; img.alt = `Seite ${i + 1}`; figure.append(img); return figure; }));
    else { const frame = document.createElement('iframe'); frame.title = currentPdf.title; frame.className = 'pdf-frame'; frame.src = URL.createObjectURL(pdfBlob(currentPdf)); $('pdf-preview').replaceChildren(frame); }
    $('pdf-dialog').showModal();
  }
  $('pdf-close').addEventListener('click', () => $('pdf-dialog').close());
  $('pdf-dialog').addEventListener('close', () => { const frame = $('pdf-preview').querySelector('iframe'); if (frame) URL.revokeObjectURL(frame.src); $('pdf-preview').replaceChildren(); });
  $('pdf-download').addEventListener('click', () => download(pdfBlob(currentPdf), currentPdf.path.split('/').pop()));
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => go(button.dataset.view)));
  $('brand').addEventListener('click', event => { event.preventDefault(); go('home'); });
  $('export-button').addEventListener('click', () => {
    const now = new Date(), date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    download(new Blob([JSON.stringify(core.makeExport(course, state), null, 2)], {type: 'application/json'}), `CPP-Lernstand-${date}.json`);
    toast('Export gestartet. Die Datei kannst du zur Korrektur in den Chat hängen.');
  });
  for (const id of ['import-button', 'import-mobile']) $(id).addEventListener('click', () => $('import-file').click());
  async function readJson(event, use) {
    const file = event.target.files[0];
    if (!file) return;
    try { if (file.size > 20 * 1024 * 1024) throw new Error('Die Datei ist zu groß.'); use(JSON.parse(await file.text())); }
    catch (error) { toast('Nicht übernommen: ' + error.message); }
    finally { event.target.value = ''; }
  }
  $('import-file').addEventListener('change', event => readJson(event, payload => {
    const next = core.readExport(payload, course);
    if ((core.xp(course, state) || Object.values(state.answers).some(text => text.trim())) && !window.confirm('Der Import ersetzt deinen jetzigen Lernstand. Fortfahren?')) return;
    state = next; catalogDrafts.clear(); persist(); go('home'); toast('Dein Lernstand ist wieder da.');
  }));
  $('archive-file').addEventListener('change', event => readJson(event, payload => { imported = core.readArchive(payload); go('archive'); }));
  window.addEventListener('beforeunload', event => { if (storageFailed) { event.preventDefault(); event.returnValue = ''; } });
  knownBadges = new Set(core.badges(course, state).filter(badge => badge.earned).map(badge => badge.title)); knownRank = core.rank(course, state).name;
  render();
})();
