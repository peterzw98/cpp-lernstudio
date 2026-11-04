/* Shared between the offline app and the export/import tests. */
globalThis.CppCore = (() => {
  const FORMAT = 'cpp-lernstudio';
  function createState(course) {
    return {schemaVersion: 1, activeStageId: course.stages[0].id, answers: Object.create(null), notes: Object.create(null), confidence: Object.create(null), completed: Object.create(null), updatedAt: null};
  }
  function validateState(input, course) {
    if (!input || input.schemaVersion !== 1) throw new Error('Dieser Lernstand hat ein unbekanntes Format.');
    const state = createState(course);
    for (const key of ['answers', 'notes', 'confidence', 'completed']) {
      if (!input[key] || typeof input[key] !== 'object' || Array.isArray(input[key])) throw new Error('Der Lernstand ist unvollständig.');
    }
    const text = (value, limit) => {
      if (typeof value !== 'string' || value.length > limit) throw new Error('Ein Antwortfeld ist ungültig oder zu groß.');
      return value;
    };
    for (const stage of course.stages) {
      if (Object.hasOwn(input.notes, stage.id)) state.notes[stage.id] = text(input.notes[stage.id], 50000);
      if (Object.hasOwn(input.confidence, stage.id)) {
        const value = input.confidence[stage.id];
        if (!['unsicher', 'mithilfe', 'sicher'].includes(value)) throw new Error('Die Selbsteinschätzung ist ungültig.');
        state.confidence[stage.id] = value;
      }
      if (Object.hasOwn(input.completed, stage.id)) {
        if (typeof input.completed[stage.id] !== 'boolean') throw new Error('Die Etappenmarkierung ist ungültig.');
        state.completed[stage.id] = input.completed[stage.id];
      }
      for (const task of stage.tasks) if (Object.hasOwn(input.answers, task.id)) state.answers[task.id] = text(input.answers[task.id], 150000);
    }
    if (course.stages.some(stage => stage.id === input.activeStageId)) state.activeStageId = input.activeStageId;
    if (input.updatedAt !== null && input.updatedAt !== undefined) {
      if (typeof input.updatedAt !== 'string' || !Number.isFinite(Date.parse(input.updatedAt))) throw new Error('Das Speicherdatum ist ungültig.');
      state.updatedAt = input.updatedAt;
    }
    return state;
  }
  function stageProgress(stage, state) {
    return {answered: stage.tasks.filter(task => (state.answers[task.id] || '').trim()).length, total: stage.tasks.length, completed: state.completed[stage.id] === true};
  }
  function makeExport(course, materials, state, now = new Date().toISOString()) {
    return {
      format: FORMAT, version: 1, exportedAt: now, assessment: 'ungraded',
      reviewContext: 'Bearbeitungsstand zur persönlichen C++-Klausurvorbereitung. Antworten sind ungeprüft. Originalaufgaben und Lernzettel sind unverändert als Base64-PDFs enthalten. Die Abschlussmarkierungen sind Selbstauskünfte und keine fachliche Bewertung.',
      course: JSON.parse(JSON.stringify(course)),
      state: validateState(state, course),
      materials: JSON.parse(JSON.stringify(materials.map(({previews, previewPaths, ...original}) => original)))
    };
  }
  function readExport(payload, course) {
    if (!payload || payload.format !== FORMAT || payload.version !== 1 || payload.course?.version !== course.version) throw new Error('Bitte wähle einen passenden Lernstudio-Export aus dieser Kursversion.');
    const stageIds = candidate => candidate.stages?.map(stage => [stage.id, stage.tasks?.map(task => task.id)]);
    if (JSON.stringify(stageIds(payload.course)) !== JSON.stringify(stageIds(course))) throw new Error('Diese Datei gehört zu einem anderen Lernpfad. Deine Antworten bleiben unverändert.');
    return validateState(payload.state, course);
  }
  function makeQuestionPack(course, now = new Date().toISOString()) {
    return {format: 'cpp-lernstudio-questions', version: 1, exportedAt: now, course: JSON.parse(JSON.stringify(course))};
  }
  function readQuestionPack(payload, allowedResourceIds) {
    if (!payload || payload.format !== 'cpp-lernstudio-questions' || payload.version !== 1) throw new Error('Bitte wähle ein Fragenpaket in Version 1.');
    if (!Array.isArray(allowedResourceIds) || allowedResourceIds.some(id => typeof id !== 'string')) throw new Error('Die Liste der erlaubten Quellen ist ungültig.');
    const allowed = new Set(allowedResourceIds), stageIds = new Set(), taskIds = new Set();
    const object = value => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Das Fragenpaket enthält einen ungültigen Abschnitt.');
      return value;
    };
    const text = (value, limit, required = false) => {
      if (typeof value !== 'string' || value.length > limit || (required && !value.trim())) throw new Error('Ein Textfeld im Fragenpaket fehlt, ist ungültig oder zu lang.');
      return value;
    };
    const optional = (value, limit, fallback = '') => value === undefined ? fallback : text(value, limit);
    const list = (value, min, max) => {
      if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error('Die Anzahl der Etappen, Aufgaben oder Angaben ist ungültig.');
      return value;
    };
    const id = (value, seen) => {
      if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(value) || seen.has(value)) throw new Error('Eine ID ist ungültig oder mehrfach vergeben.');
      seen.add(value);
      return value;
    };
    const input = object(payload.course);
    if (input.version !== 1) throw new Error('Diese Kursversion wird nicht unterstützt.');
    return {
      version: 1, title: text(input.title, 200, true), subtitle: optional(input.subtitle, 1000),
      stages: list(input.stages, 1, 100).map(value => {
        const stage = object(value), stageId = id(stage.id, stageIds);
        const date = text(stage.date, 10, true), timestamp = Date.parse(date + 'T00:00:00Z');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0,10) !== date) throw new Error('Ein Etappendatum ist ungültig.');
        if (!Number.isInteger(stage.minutes) || stage.minutes < 0 || stage.minutes > 180) throw new Error('Die Lernzeit muss zwischen 0 und 180 Minuten liegen.');
        const resourceIds = list(stage.resourceIds === undefined ? [] : stage.resourceIds, 0, 100).map(value => {
          if (typeof value !== 'string' || !allowed.has(value)) throw new Error('Das Fragenpaket verweist auf eine nicht vorhandene Quelle.');
          return value;
        });
        return {
          id: stageId, date, title: text(stage.title, 200, true), topic: optional(stage.topic, 100, 'Lernen'), minutes: stage.minutes,
          intro: optional(stage.intro, 12000), goals: list(stage.goals === undefined ? [] : stage.goals, 0, 30).map(value => text(value, 2000, true)),
          resourceIds: [...new Set(resourceIds)], wrapup: optional(stage.wrapup, 12000),
          tasks: list(stage.tasks, 1, 12).map(value => {
            const task = object(value), taskId = id(task.id, taskIds);
            if (!['text', 'code'].includes(task.kind)) throw new Error('Eine Frage muss vom Typ text oder code sein.');
            if (task.original !== undefined && typeof task.original !== 'boolean') throw new Error('Die Kennzeichnung einer Originalaufgabe ist ungültig.');
            return {id: taskId, kind: task.kind, title: text(task.title, 200, true), prompt: text(task.prompt, 20000, true), starter: optional(task.starter, 150000), hint: optional(task.hint, 12000), original: task.original === true};
          })
        };
      })
    };
  }
  function mergeQuestionPack(currentCourse, incomingCourse, state) {
    const resources = [...new Set([currentCourse, incomingCourse].flatMap(course =>
      Array.isArray(course?.stages) ? course.stages.flatMap(stage => Array.isArray(stage?.resourceIds) ? stage.resourceIds : []) : []))];
    const current = readQuestionPack(makeQuestionPack(currentCourse), resources);
    const incoming = readQuestionPack(makeQuestionPack(incomingCourse), resources);
    const owners = new Map(current.stages.flatMap(stage => stage.tasks.map(task => [task.id, stage.id])));
    for (const stage of incoming.stages) {
      let target = current.stages.find(item => item.id === stage.id);
      if (!target) {
        target = {...stage, tasks: []};
        current.stages.push(target);
      }
      target.resourceIds = [...new Set([...target.resourceIds, ...stage.resourceIds])];
      for (const task of stage.tasks) {
        if (owners.has(task.id) && owners.get(task.id) !== stage.id) throw new Error('Diese Fragen-ID gehört bereits zu einer anderen Etappe.');
        const index = target.tasks.findIndex(item => item.id === task.id);
        if (index >= 0) {
          const previous = target.tasks[index], answer = state?.answers?.[task.id];
          if (typeof answer === 'string' && answer.trim() && (previous.prompt !== task.prompt || previous.kind !== task.kind)) throw new Error('Eine bereits beantwortete Frage wurde verändert. Verwende dafür eine neue Fragen-ID.');
          target.tasks[index] = {...previous, ...task};
        } else target.tasks.push(task);
        owners.set(task.id, stage.id);
      }
    }
    return readQuestionPack(makeQuestionPack(current), resources);
  }
  return {createState, validateState, stageProgress, makeExport, readExport, makeQuestionPack, readQuestionPack, mergeQuestionPack};
})();
