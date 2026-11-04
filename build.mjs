import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = file => readFile(path.join(root,file),'utf8');
const manifest = JSON.parse(await read('materials.json'));
const materials = [];
for (const material of manifest) {
  const bytes = await readFile(path.join(root,material.path));
  assert.equal(bytes.subarray(0,5).toString(), '%PDF-');
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), material.sha256);
  assert.equal(bytes.length, material.bytes);
  const previews = [];
  for (const previewPath of material.previewPaths || []) previews.push('data:image/webp;base64,' + (await readFile(path.join(root,previewPath))).toString('base64'));
  assert.equal(previews.length,material.pages,`Missing page previews: ${material.id}`);
  materials.push({...material,base64:bytes.toString('base64'),previews});
}
const courseSource = await read('course.js');
const sandbox = {window:{}};
vm.runInNewContext(courseSource,sandbox);
const course = sandbox.window.CPP_COURSE;
assert.equal(course.stages.length,12);
const taskIds = new Set();
for (const stage of course.stages) {
  for (const id of stage.resourceIds) assert.ok(materials.some(material=>material.id===id),`Missing material: ${id}`);
  for (const task of stage.tasks) { assert.ok(!taskIds.has(task.id)); taskIds.add(task.id); }
}
const safeScript = source => source.replace(/<\/script/gi,'<\\/script');
let html = await read('index.template.html');
const replacements = {'/*STYLES*/':await read('styles.css'),'/*COURSE*/':safeScript(courseSource),'/*MATERIALS*/':JSON.stringify(materials).replace(/</g,'\\u003c'),'/*CORE*/':safeScript(await read('core.js')),'/*APP*/':safeScript(await read('app.js'))};
for (const [token,value] of Object.entries(replacements)) { assert.ok(html.includes(token)); html = html.replace(token,()=>value); }
await mkdir(path.join(root,'dist'),{recursive:true});
await writeFile(path.join(root,'dist','index.html'),html,'utf8');
console.log(`Built ${course.stages.length} stages, ${taskIds.size} tasks and ${materials.length} complete PDFs (${Buffer.byteLength(html)} bytes).`);
