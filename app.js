(() => {
  'use strict';
  let course = window.CPP_COURSE;
  const materials = JSON.parse(document.getElementById('material-data').textContent);
  const core = window.CppCore;
  const resourceIds = materials.map(material => material.id);
  const storageKey = 'cpp-lernstudio.plan-2026-11.v1';
  const $ = id => document.getElementById(id);
  const isWebSource = material => /^https?:\/\//i.test(material.source);
  const h = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let state = core.createState(course);
  let view = 'path';
  let storageFailed = false;
  let currentPdf = null;
  let toastTimer;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.course && parsed.state) {
        const restoredCourse = core.readQuestionPack({format:'cpp-lernstudio-questions',version:1,course:parsed.course}, resourceIds);
        const restoredState = core.validateState(parsed.state, restoredCourse);
        course = restoredCourse; state = restoredState;
      } else state = core.validateState(parsed, course);
    }
  } catch (error) {
    storageFailed = true;
    $('storage-warning').hidden = false;
    $('storage-warning').textContent = 'Der gespeicherte Lernstand konnte nicht geladen werden. Importiere bei Bedarf deine letzte Exportdatei. Neue Antworten kannst du weiterhin eingeben und exportieren.';
  }

  function toast(message) {
    $('toast').textContent = message;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 4500);
  }
  function persist() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(storageKey, JSON.stringify({course,state}));
      storageFailed = false;
      $('storage-warning').hidden = true;
      $('save-status').innerHTML = '<span class="status-dot"></span>Auf diesem Gerät gespeichert';
    } catch (error) {
      storageFailed = true;
      $('storage-warning').hidden = false;
      $('storage-warning').textContent = 'Automatisches Speichern ist gerade nicht möglich. Deine Eingaben sind noch geöffnet. Bitte sichere sie über „Für Korrektur exportieren“.';
      $('save-status').textContent = 'Bitte als Datei sichern';
    }
    updateMetrics();
  }
  function getStage() { return course.stages.find(stage => stage.id === state.activeStageId) || course.stages[0]; }
  function formatDate(date) { return new Intl.DateTimeFormat('de-DE', {weekday:'short',day:'2-digit',month:'short',timeZone:'Europe/Berlin'}).format(new Date(date + 'T12:00:00Z')); }
  function renderNav() {
    $('stage-nav').replaceChildren();
    course.stages.forEach((stage, index) => {
      const button = document.createElement('button');
      button.className = 'stage-button' + (view === 'path' && stage.id === state.activeStageId ? ' active' : '') + (state.completed[stage.id] ? ' done' : '');
      button.dataset.stage = stage.id;
      button.title = `Etappe ${index + 1}: ${stage.title}`;
      button.setAttribute('aria-label', `Etappe ${index + 1}: ${stage.title}, ${formatDate(stage.date)}`);
      if (view === 'path' && stage.id === state.activeStageId) button.setAttribute('aria-current', 'step');
      button.innerHTML = `<span class="stage-number">${state.completed[stage.id] ? '✓' : String(index + 1).padStart(2,'0')}</span><span class="stage-copy"><span class="stage-title">${h(stage.title)}</span><span class="stage-date">${h(formatDate(stage.date))}</span></span>`;
      button.addEventListener('click', () => { state.activeStageId = stage.id; view = 'path'; persist(); render(); window.scrollTo({top:0,behavior:'instant'}); $('main').focus({preventScroll:true}); });
      $('stage-nav').append(button);
    });
    $('path-view').classList.toggle('selected', view === 'path');
    $('materials-view').classList.toggle('selected', view === 'materials');
  }
  function updateMetrics() {
    const completed = course.stages.filter(stage => state.completed[stage.id]).length;
    $('stage-count').textContent = course.stages.length;
    const percent = Math.round(completed / course.stages.length * 100);
    $('course-percent').textContent = `${percent} %`;
    $('course-bar').style.width = `${percent}%`;
    $('course-completed').textContent = `${completed} von ${course.stages.length} Etappen abgeschlossen`;
    const stage = getStage();
    const progress = core.stageProgress(stage, state);
    if ($('stage-answered')) $('stage-answered').textContent = `${progress.answered}/${progress.total}`;
    if ($('answer-count')) $('answer-count').textContent = `${progress.answered} von ${progress.total} bearbeitet`;
    if ($('complete-stage')) {
      $('complete-stage').disabled = !progress.completed && progress.answered !== progress.total;
      $('complete-stage').textContent = progress.completed ? 'Etappe wieder öffnen' : 'Etappe abschließen ✓';
      $('completion-note').textContent = progress.completed ? 'Von dir als bearbeitet markiert. Die fachliche Rückmeldung folgt im Chat.' : progress.answered === progress.total ? 'Alle Felder bearbeitet. „Weiß ich noch nicht“ ist ebenfalls eine hilfreiche Antwort.' : 'Fülle die Antwortfelder aus. Du kannst auch festhalten, was du noch nicht weißt.';
    }
    course.stages.forEach((item, index) => {
      const button = document.querySelector(`[data-stage="${item.id}"]`);
      if (!button) return;
      button.classList.toggle('done', !!state.completed[item.id]);
      button.querySelector('.stage-number').textContent = state.completed[item.id] ? '✓' : String(index + 1).padStart(2,'0');
    });
  }
  function resourceCard(material, library = false) {
    return `<article class="resource-card${library ? ' library-card' : ''}"><div class="document-icon" aria-hidden="true">PDF</div><h3>${h(material.title)}</h3><p class="resource-meta">${h(material.type)} · ${material.pages} ${material.pages === 1 ? 'Seite' : 'Seiten'}<br>Vollständig in der App gespeichert</p><button class="button button-light button-small" data-open="${h(material.id)}">Original-PDF öffnen <span aria-hidden="true">↗</span></button>${isWebSource(material) ? `<a class="source-link" href="${h(material.source)}" target="_blank" rel="noopener noreferrer">Quelle auf computerix.info ↗</a>` : '<span class="source-link">Von dir bereitgestellt</span>'}</article>`;
  }
  function wireResources() {
    document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openPdf(button.dataset.open)));
  }
  function renderStage() {
    const stage = getStage();
    const index = course.stages.indexOf(stage);
    const linked = stage.resourceIds.map(id => materials.find(material => material.id === id)).filter(Boolean);
    const exercises = linked.filter(material => material.type === 'Aufgabe');
    const reading = linked.filter(material => material.type !== 'Aufgabe');
    $('main').innerHTML = `<section class="stage-header"><div><span class="eyebrow">ETAPPE ${String(index+1).padStart(2,'0')} VON ${course.stages.length} · ${h(stage.topic).toUpperCase()}</span><h1>${h(stage.title)}</h1><p>${h(stage.intro)}</p></div><div class="session-badge"><span aria-hidden="true">◷</span>${h(formatDate(stage.date))} · ca. ${stage.minutes} Min.</div></section><section class="goal-card" aria-label="Lernziele"><div class="goal-icon" aria-hidden="true">◎</div><div class="goal-copy"><h2>Das nimmst du heute mit</h2><ul class="goals">${stage.goals.map(goal=>`<li>${h(goal)}</li>`).join('')}</ul></div><div class="goal-step"><strong id="stage-answered">0/3</strong><small>bearbeitet</small></div></section><div class="content-grid"><div><div class="section-heading"><h2>Jetzt bist du dran.</h2><span id="answer-count"></span></div><div class="tasks" id="tasks"></div><section class="reflection"><h2>Dein kurzer Rückblick</h2><p>${h(stage.wrapup)}</p><fieldset class="confidence-options" style="border:0;padding:0"><legend class="answer-label">Wie sicher fühlst du dich mit dieser Etappe?</legend>${[['unsicher','Noch unsicher'],['mithilfe','Mit Hilfe'],['sicher','Selbstständig']].map(([value,label])=>`<label class="confidence-option"><input type="radio" name="confidence" value="${value}">${label}</label>`).join('')}</fieldset><label class="answer-label" for="stage-notes">Was ist noch offen? <span style="font-weight:400">(optional)</span></label><textarea class="answer-input" id="stage-notes" maxlength="50000" placeholder="Deine Fragen, Stolperstellen oder Notizen …"></textarea><div class="stage-actions"><span class="completion-note" id="completion-note"></span><button class="button button-dark" id="complete-stage">Etappe abschließen ✓</button></div>${index < course.stages.length-1 ? '<button class="next-button" id="next-stage">Zur nächsten Etappe →</button>' : ''}</section></div><aside class="resource-aside" aria-label="Material zur Etappe"><h2>Deine Unterlagen</h2>${exercises.map(material=>resourceCard(material)).join('')}${reading.length ? `<div class="reading-list"><h3>Zum Nachschlagen</h3>${reading.map(material=>`<button class="reading-link" data-open="${h(material.id)}"><span aria-hidden="true">▱</span><span>${h(material.title)}</span><span aria-hidden="true">↗</span></button>`).join('')}</div>` : ''}<div class="aside-note"><strong>Die Originalaufgabe bleibt vollständig.</strong>Hier bearbeitest du passende Teilaufgaben. Alle weiteren Anforderungen stehen weiterhin im gespeicherten PDF.</div><div class="aside-note"><strong>Dein Code, dein Versuch.</strong>Führe C++ in deiner Entwicklungsumgebung aus und notiere das Ergebnis. Die App bewertet deine Antworten nicht automatisch.</div></aside></div>`;
    stage.tasks.forEach((task, taskIndex) => {
      const article = document.createElement('article');
      article.className = 'task-card';
      const code = task.kind === 'code';
      article.innerHTML = `<div class="task-heading"><span class="task-number">${String(taskIndex+1).padStart(2,'0')}</span><span class="task-tag">${code ? 'CODE SCHREIBEN' : 'VERSTEHEN & ERKLÄREN'}</span><span class="task-origin">${task.original ? 'Teil der Originalübung' : 'Ergänzende Lernfrage'}</span></div><h3 id="title-${h(task.id)}">${h(task.title)}</h3><p class="task-prompt" id="prompt-${h(task.id)}">${h(task.prompt)}</p><label class="answer-label" for="answer-field-${h(task.id)}">${code ? 'Dein C++-Code' : 'Deine Antwort'}</label>${code ? `<div class="code-shell"><div class="code-toolbar"><span>C++</span><span>Eigener Lösungsversuch</span></div><textarea class="answer-input code-input" id="answer-field-${h(task.id)}" aria-describedby="prompt-${h(task.id)}" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="150000" rows="10"></textarea></div>` : `<textarea class="answer-input" id="answer-field-${h(task.id)}" aria-describedby="prompt-${h(task.id)}" maxlength="150000" rows="4"></textarea>`}${task.hint ? `<details class="task-hint"><summary>Ein kleiner Denkanstoß</summary><p>${h(task.hint)}</p></details>` : ''}<div class="task-footer" id="status-${h(task.id)}">Noch offen</div>`;
      const input = article.querySelector('textarea');
      input.value = state.answers[task.id] || '';
      input.placeholder = task.starter || (code ? '// Schreibe hier deinen eigenen Code.\n// Auch ein unvollständiger Versuch ist ein guter Anfang.' : 'Schreibe in deinen eigenen Worten. Wenn du unsicher bist, halte deinen Gedankengang fest.');
      const fieldStatus = article.querySelector('.task-footer');
      const updateField = () => { const hasAnswer = !!input.value.trim(); fieldStatus.textContent = hasAnswer ? '✓ Antwort erfasst · noch ungeprüft' : 'Noch offen'; fieldStatus.classList.toggle('has-answer', hasAnswer); };
      updateField();
      input.addEventListener('input', () => { state.answers[task.id] = input.value; state.completed[stage.id] = false; updateField(); persist(); });
      $('tasks').append(article);
    });
    $('stage-notes').value = state.notes[stage.id] || '';
    $('stage-notes').addEventListener('input', event => { state.notes[stage.id] = event.target.value; persist(); });
    document.querySelectorAll('input[name="confidence"]').forEach(input => {
      input.checked = state.confidence[stage.id] === input.value;
      input.addEventListener('change', () => { state.confidence[stage.id] = input.value; persist(); });
    });
    $('complete-stage').addEventListener('click', () => { state.completed[stage.id] = !state.completed[stage.id]; persist(); toast(state.completed[stage.id] ? 'Etappe als bearbeitet markiert. Deine Antworten bleiben erhalten.' : 'Etappe wieder geöffnet.'); });
    if ($('next-stage')) $('next-stage').addEventListener('click', () => { state.activeStageId = course.stages[index+1].id; persist(); render(); window.scrollTo({top:0,behavior:'instant'}); $('main').focus({preventScroll:true}); });
    wireResources();
  }
  function renderLibrary() {
    $('main').innerHTML = `<section class="stage-header library-intro"><div><span class="eyebrow">DEINE MATERIALSAMMLUNG</span><h1>Die Originale. Immer dabei.</h1><p>Alle Aufgabenblätter und Lernzettel sind vollständig in dieser HTML-Datei gespeichert und auch ohne Internet verfügbar. Deine ergänzenden Lernfragen ersetzen keine Originalaufgabe.</p></div></section>${[['Aufgabe','Die fünf Originalaufgaben'],['Lesestoff','Zum Verstehen und Nachschlagen'],['Klausur','Deine Klausur-Checkliste']].map(([type,title])=>`<section><h2 class="library-heading">${title}</h2><div class="library-grid">${materials.filter(material=>material.type===type).map(material=>resourceCard(material,true)).join('')}</div></section>`).join('')}`;
    wireResources();
  }
  function render() { renderNav(); view === 'path' ? renderStage() : renderLibrary(); updateMetrics(); }
  function pdfBlob(material) {
    const binary = atob(material.base64);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return new Blob([bytes], {type:'application/pdf'});
  }
  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function openPdf(id) {
    currentPdf = materials.find(material => material.id === id);
    if (!currentPdf) return;
    $('pdf-title').textContent = currentPdf.title;
    $('pdf-source').hidden = !isWebSource(currentPdf);
    if (isWebSource(currentPdf)) $('pdf-source').href = currentPdf.source;
    $('pdf-preview').replaceChildren();
    currentPdf.previews.forEach((source,index) => {
      const figure = document.createElement('figure');
      const image = document.createElement('img');
      image.src = source;
      image.alt = `${currentPdf.title}, Seite ${index+1} von ${currentPdf.pages}. Zum Kopieren von Text das Original-PDF speichern.`;
      image.loading = 'lazy';
      image.width = 1072;
      const caption = document.createElement('figcaption');
      caption.textContent = `Seite ${index+1} von ${currentPdf.pages}`;
      figure.append(image,caption);
      $('pdf-preview').append(figure);
    });
    $('pdf-preview').scrollTop = 0;
    $('pdf-dialog').showModal();
  }
  $('pdf-close').addEventListener('click', () => $('pdf-dialog').close());
  $('pdf-dialog').addEventListener('close', () => $('pdf-preview').replaceChildren());
  $('pdf-download').addEventListener('click', () => { if (currentPdf) download(pdfBlob(currentPdf), currentPdf.path.split('/').pop()); });
  $('path-view').addEventListener('click', () => { view='path'; render(); });
  $('materials-view').addEventListener('click', () => { view='materials'; render(); window.scrollTo({top:0,behavior:'instant'}); });
  $('brand').addEventListener('click', event => { event.preventDefault(); view='path'; render(); window.scrollTo({top:0,behavior:'instant'}); });
  $('export-button').addEventListener('click', () => {
    const answered = course.stages.reduce((sum,stage)=>sum+core.stageProgress(stage,state).answered,0);
    const done = course.stages.filter(stage=>state.completed[stage.id]).length;
    $('export-summary').innerHTML = `<span><strong>${answered}</strong> Antworten</span><span><strong>${done}</strong> Etappen</span><span><strong>${materials.length}</strong> Original-PDFs</span>`;
    $('export-dialog').showModal();
  });
  $('export-close').addEventListener('click', () => $('export-dialog').close());
  $('export-save').addEventListener('click', () => {
    try {
      const payload = core.makeExport(course, materials, state);
      const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date());
      download(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}), `CPP-Lernstand-${date}.json`);
      $('export-dialog').close();
      toast('Dein Export wurde gestartet. Hänge die gespeicherte Datei hier im Chat an.');
    } catch (error) { toast('Der Export konnte nicht erstellt werden: ' + error.message); }
  });
  $('import-button').addEventListener('click', () => $('import-file').click());
  $('import-mobile').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error('Die Datei ist zu groß. Bitte wähle einen Lernstudio-Export.');
      const payload = JSON.parse(await file.text());
      const nextCourse = core.readQuestionPack({format:'cpp-lernstudio-questions',version:1,course:payload.course}, resourceIds);
      const nextState = core.readExport(payload, nextCourse);
      const hasCurrentAnswers = Object.values(state.answers).some(answer=>answer.trim()) || Object.values(state.notes).some(note=>note.trim());
      if (hasCurrentAnswers && !window.confirm('Der Import ersetzt deine derzeitigen Antworten und Notizen. Hast du sie bei Bedarf exportiert? Lernstand jetzt importieren?')) return;
      course = nextCourse; state = nextState; view='path'; persist(); render();
      toast('Dein Lernstand ist wieder da. Du kannst direkt weiterarbeiten.');
    } catch (error) { toast('Import nicht übernommen: ' + error.message); }
    finally { event.target.value = ''; }
  });
  $('questions-button').addEventListener('click', () => { $('questions-error').hidden=true; $('questions-dialog').showModal(); });
  $('questions-close').addEventListener('click', () => $('questions-dialog').close());
  $('questions-export').addEventListener('click', () => {
    try {
      const pack = core.makeQuestionPack(course);
      const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date());
      download(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}),`CPP-Fragenpaket-${date}.json`);
      $('questions-dialog').close();
      toast('Fragenpaket exportiert. Deine persönlichen Antworten sind darin nicht enthalten.');
    } catch (error) { toast('Das Fragenpaket konnte nicht erstellt werden: ' + error.message); }
  });
  $('questions-import').addEventListener('click', () => { $('questions-error').hidden=true; $('questions-file').click(); });
  $('questions-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 5*1024*1024) throw new Error('Das Fragenpaket ist zu groß.');
      const incoming = core.readQuestionPack(JSON.parse(await file.text()),resourceIds);
      const merged = core.mergeQuestionPack(course,incoming,state);
      const nextState = core.validateState(state,merged);
      merged.stages.forEach(stage => {
        const previous = course.stages.find(item => item.id === stage.id);
        if (previous && stage.tasks.some(task => !previous.tasks.some(item => item.id === task.id))) nextState.completed[stage.id] = false;
      });
      const added = merged.stages.length-course.stages.length;
      course = merged; state = nextState; persist(); render();
      $('questions-dialog').close();
      toast(added > 0 ? `${added} neue Etappe${added===1 ? '' : 'n'} hinzugefügt. Deine Antworten bleiben erhalten.` : 'Fragenpaket übernommen. Deine bisherigen Antworten bleiben erhalten.');
    } catch (error) { $('questions-error').textContent='Fragenpaket nicht übernommen: ' + error.message; $('questions-error').hidden=false; }
    finally { event.target.value = ''; }
  });
  window.addEventListener('beforeunload', event => { if (storageFailed && state.updatedAt) { event.preventDefault(); event.returnValue = ''; } });
  $('material-count').textContent = materials.length;
  render();
})();
