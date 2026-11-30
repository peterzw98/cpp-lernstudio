import {readFile, writeFile, mkdir, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {parseBlock} from './parse.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');

export async function loadCourse() {
  const files = (await readdir(path.join(root, 'blocks'))).filter(file => file.endsWith('.md')).sort();
  const blocks = [];
  for (const file of files) blocks.push(parseBlock(await read('blocks/' + file), file));
  const ids = new Set();
  for (const block of blocks) for (const id of [block.id, ...block.tasks.map(task => task.id)]) { assert.ok(!ids.has(id), `Doppelte ID ${id}`); ids.add(id); }
  const originals = {}, sources = JSON.parse(await read('material/loesungen/quellen.json'));
  for (const name of new Set(blocks.flatMap(block => block.tasks.flatMap(task => task.originals)))) {
    assert.ok(sources[name], `Fehlende Originallösung ${name}`);
    originals[name] = {source: sources[name], code: await read('material/loesungen/' + name)};
  }
  const catalog = JSON.parse(await read('katalog.json'));
  for (const item of catalog.sections.flatMap(section => section.questions)) {
    if (!item.figures) continue;
    item.figures = await Promise.all(item.figures.map(async ({file, alt, source}) => {
      const bytes = await readFile(path.join(root, 'material/bs-abbildungen', file));
      return {alt, source, src: 'data:image/webp;base64,' + bytes.toString('base64')};
    }));
  }
  return {
    version: 2, examDate: '2026-12-19', originals, blocks, catalog,
    areas: [
      {title: 'Operatoren & dynamische Daten', points: 75, blocks: ['b01', 'b02', 'b04', 'b05', 'b06', 'b07', 'b07b', 'b08', 'b13']},
      {title: 'Vererbung & Listen', points: 112, blocks: ['b01', 'b02', 'b03', 'b04', 'b09', 'b10', 'b11', 'b12', 'b13']},
      {title: 'Backtracking', points: 28, blocks: ['b15', 'b16']},
      {title: 'Bäume & Templates', points: 25, blocks: ['b13', 'b14']}
    ]
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const course = await loadCourse();
  const materials = [];
  for (const material of JSON.parse(await read('materials.json'))) {
    const bytes = await readFile(path.join(root, material.path));
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), material.sha256, material.id);
    const previews = [];
    for (const file of material.previewPaths || []) previews.push('data:image/webp;base64,' + (await readFile(path.join(root, file))).toString('base64'));
    materials.push({...material, base64: bytes.toString('base64'), previews});
  }
  for (const block of course.blocks) for (const id of block.resources) assert.ok(materials.some(item => item.id === id), `Material fehlt: ${id}`);
  const slim = {...course, blocks: course.blocks.map(({checks, ...block}) => block)};
  const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
  const safe = source => source.replace(/<\/script/gi, '<\\/script');
  let html = await read('index.template.html');
  const parts = {'/*STYLES*/': await read('styles.css'), '/*COURSE*/': json(slim), '/*MATERIALS*/': json(materials), '/*CORE*/': safe(await read('core.js')), '/*APP*/': safe(await read('app.js'))};
  for (const [token, value] of Object.entries(parts)) { assert.ok(html.includes(token)); html = html.replace(token, () => value); }
  await mkdir(path.join(root, 'dist'), {recursive: true});
  await writeFile(path.join(root, 'dist', 'index.html'), html, 'utf8');
  const games = course.blocks.flatMap(block => block.sections.flatMap(section => section.items.filter(item => item.type === 'game'))).length;
  console.log(`${course.blocks.length} Blöcke, ${games} Spiele, ${course.blocks.flatMap(block => block.tasks).length} Übungen, ${materials.length} PDFs, ${Math.round(Buffer.byteLength(html) / 1e5) / 10} MB`);
}
