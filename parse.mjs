// Wandelt blocks/*.md in Kursdaten um.
import assert from 'node:assert/strict';

export const shown = code => {
  let hidden = false;
  return code.split('\n').filter(line => {
    const mark = line.trim();
    if (mark === '//HIDE') { hidden = true; return false; }
    if (mark === '//SHOW') { hidden = false; return false; }
    return !hidden;
  }).join('\n').replace(/\s+$/, '');
};
export const gapFill = code => code.replace(/\[\[(.+?)\]\](?!\])/g, (_, options) => options.split('||')[0]);

function options(lines, where) {
  const list = [], explain = [];
  for (const line of lines) {
    if (/^[?+] /.test(line)) list.push({text: line.slice(2), right: line[0] === '+'});
    else if (line.startsWith('= ')) explain.push(line.slice(2));
    else if (line.trim()) explain.push(line.trim());
  }
  assert.equal(list.filter(item => item.right).length, 1, `${where}: genau eine richtige Antwort`);
  assert.ok(list.length >= 3 && explain.length, `${where}: drei Antworten und Erklärung nötig`);
  return {options: list, explain: explain.join(' ')};
}
const header = (part, keys) => {
  const lines = part.split('\n'), meta = {};
  while (lines.length && /^[a-z]+: /.test(lines[0])) {
    const [, key, value] = lines.shift().match(/^([a-z]+): (.*)$/);
    assert.ok(keys.includes(key), `Unbekannter Schlüssel ${key}`);
    meta[key] = value;
  }
  return [meta, lines.join('\n').trim()];
};

export function parseBlock(source, file = 'block') {
  const block = {sections: [], tasks: [], checks: []};
  const lines = source.replace(/\r/g, '').split('\n');
  while (lines[0] && /^[a-z]+: /.test(lines[0])) {
    const [, key, value] = lines.shift().match(/^([a-z]+): (.*)$/);
    block[key] = value;
  }
  for (const key of ['id', 'title', 'topic', 'minutes', 'intro', 'goals']) assert.ok(block[key], `${file}: ${key} fehlt`);
  block.minutes = Number(block.minutes);
  block.goals = block.goals.split('|').map(text => text.trim());
  block.resources = (block.resources || '').split(',').map(text => text.trim()).filter(Boolean);
  let section = null, paragraph = [], gameCount = 0, lastCode = null;
  const push = item => { assert.ok(section, `${file}: Inhalt vor dem ersten Abschnitt`); section.items.push(item); };
  const flush = () => {
    if (!paragraph.length) return;
    const isList = paragraph.every(line => /^(- |  )/.test(line));
    push(isList ? {type: 'list', items: paragraph.reduce((all, line) => { if (line.startsWith('- ')) all.push(line.slice(2)); else all[all.length-1] += ' ' + line.trim(); return all; }, [])} : {type: 'p', text: paragraph.join(' ')});
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], fence = line.match(/^```(\w+)\s*(.*)$/);
    if (fence) {
      flush();
      const body = [];
      while (++i < lines.length && lines[i] !== '```') body.push(lines[i]);
      assert.ok(i < lines.length, `${file}: offener Codezaun`);
      const [, kind, flag] = fence, text = body.join('\n'), where = `${file}: ${kind} in „${section?.title}“`;
      const parts = text.split(/^---$/m).map(part => part.replace(/^\n|\n$/g, ''));
      if (kind === 'cpp') { lastCode = {where, code: text, flag}; block.checks.push(lastCode); push({type: 'code', code: shown(text), bad: flag === 'fails' || flag === 'bad'}); }
      else if (kind === 'out') { assert.ok(lastCode, where); lastCode.expect = text; push({type: 'out', text}); }
      else if (kind === 'text') push({type: 'text', text});
      else if (kind === 'merke') push({type: 'merke', rows: body.filter(Boolean).map(row => { const cells = row.split('=>').map(cell => cell.trim()); assert.equal(cells.length, 3, `${where}: ${row}`); return cells; })});
      else if (['bug', 'predict', 'gap', 'pick'].includes(kind)) {
        const game = {id: `${block.id}-g${++gameCount}`, kind, type: 'game'};
        const [meta, first] = header(parts[0], ['title', 'expect']);
        game.title = meta.title || {bug: 'Bugjagd', predict: 'Was kommt raus?', gap: 'Lückencode', pick: 'Konzept erkennen'}[kind];
        if (kind === 'pick') { game.prompt = first; Object.assign(game, options((parts[1] || '').split('\n'), where)); }
        if (kind === 'bug') {
          const marked = first.split('\n').filter(row => row.includes('//!BUG'));
          assert.equal(marked.length, 1, `${where}: genau eine Fehlerzeile`);
          const visible = shown(first).split('\n');
          game.line = visible.findIndex(row => row.includes('//!BUG'));
          game.code = visible.map(row => row.replace(/\s*\/\/!BUG/, '')).join('\n');
          Object.assign(game, options(parts[1].split('\n'), where));
          const right = game.options.find(item => item.right).text;
          const indent = marked[0].match(/^\s*/)[0];
          block.checks.push({where: `${where} ${game.title} (korrigiert)`, code: first.replace(marked[0], () => indent + right), flag: ''});
          block.checks.push({where: `${where} ${game.title} (fehlerhaft)`, code: first, flag: flag === 'fails' ? 'fails' : 'bad'});
        }
        if (kind === 'predict') {
          game.code = shown(first); game.answer = parts[1].trim(); game.explain = parts[2].trim();
          block.checks.push({where: `${where} ${game.title}`, code: first, flag: '', expect: game.answer, loose: true});
        }
        if (kind === 'gap') {
          game.code = shown(first); game.explain = parts[1].trim();
          game.answers = [...game.code.matchAll(/\[\[(.+?)\]\](?!\])/g)].map(match => match[1].split('||'));
          assert.ok(game.answers.length, where);
          game.code = game.code.replace(/\[\[(.+?)\]\](?!\])/g, '[[]]');
          block.checks.push({where: `${where} ${game.title}`, code: gapFill(first), flag: ''});
        }
        assert.ok(game.explain, where);
        push(game);
      } else if (kind === 'task') {
        const [meta, prompt] = header(parts[0], ['id', 'title', 'required', 'minutes', 'kind', 'origin', 'originals']);
        const [starter, solution, checklist, mistakes] = parts.slice(1);
        const rows = checklist.split('\n').filter(Boolean).map(row => { const [points, ...rest] = row.split('|'); return {points: Number(points), text: rest.join('|').trim()}; });
        assert.ok(rows.length && rows.every(row => row.points > 0 && row.text), `${where}: Punkteliste`);
        assert.ok(meta.id?.startsWith(block.id + '-') && solution.trim() && mistakes?.trim(), where);
        block.tasks.push({id: meta.id, title: meta.title, required: meta.required === 'yes', minutes: Number(meta.minutes), kind: meta.kind || 'code', origin: meta.origin, prompt, starter: starter.trim(), solution: shown(solution), checklist: rows, mistakes: mistakes.split('\n').map(row => row.replace(/^- /, '').trim()).filter(Boolean), originals: (meta.originals || '').split(',').map(text => text.trim()).filter(Boolean)});
        if ((meta.kind || 'code') === 'code') block.checks.push({where: `${where} ${meta.title}`, code: solution, flag: ''});
      } else assert.fail(`${where}: unbekannter Zaun`);
    } else if (line.startsWith('## ')) { flush(); section = {title: line.slice(3), items: []}; block.sections.push(section); }
    else if (!line.trim()) flush();
    else paragraph.push(line);
  }
  flush();
  assert.ok(block.tasks.length, `${file}: Übung fehlt`);
  if (!block.exam) assert.ok(gameCount >= 5, `${file}: zu wenige Spiele`);
  return block;
}
