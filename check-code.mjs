// Kompiliert jeden Code des Kurses mit g++ und vergleicht angezeigte Ausgaben mit echten Läufen.
import {writeFile, mkdtemp, rm} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import os from 'node:os';
import path from 'node:path';
import {loadCourse} from './build.mjs';

const run = promisify(execFile), only = process.argv[2];
const course = await loadCourse();
const checks = course.blocks.filter(block => !only || block.id === only).flatMap(block => block.checks);
const dir = await mkdtemp(path.join(os.tmpdir(), 'cppcheck-'));
const failures = [];
const prelude = '#include <iostream>\n#include <string>\n#include <cstring>\n#include <cstdlib>\nusing namespace std;\n';
const normal = text => text.replace(/\r/g, '').split('\n').map(line => line.trimEnd()).join('\n').trim();
let next = 0;

async function worker() {
  while (next < checks.length) {
    const index = next++, check = checks[index];
    if (check.flag === 'nocheck') continue;
    const file = path.join(dir, `t${index}.cpp`), exe = path.join(dir, `t${index}.exe`);
    const hasMain = /\bint\s+main\s*\(/.test(check.code);
    const source = (check.code.includes('#include') ? '' : prelude) + check.code.replace(/^\s*\/\/(HIDE|SHOW)\s*$/gm, '');
    await writeFile(file, source + '\n');
    const wall = check.flag === 'bad' || check.flag === 'fails' ? ['-w'] : ['-Wall', '-Wextra', '-Wno-unused', '-Wno-reorder', '-Wno-unused-parameter', '-Werror=return-type'];
    let built = true, message = '';
    try {
      const {stderr} = await run('g++', ['-std=c++17', ...wall, ...(hasMain ? [file, '-o', exe] : ['-c', file, '-o', exe + '.o'])]);
      message = stderr;
    } catch (error) { built = false; message = error.stderr || error.message; }
    if (check.flag === 'fails') { if (built) failures.push([check.where, 'sollte NICHT kompilieren', check.code]); continue; }
    if (!built) { failures.push([check.where, message.slice(0, 900), '']); continue; }
    if (message) failures.push([check.where, 'Warnung: ' + message.slice(0, 600), '']);
    if (check.expect !== undefined && check.flag !== 'bad') {
      if (!hasMain) { failures.push([check.where, 'Ausgabe ohne main', '']); continue; }
      try {
        const {stdout} = await run(exe, [], {timeout: 10000});
        const squash = text => check.loose ? text.replace(/\s+/g, ' ').trim() : normal(text);
        if (squash(stdout) !== squash(check.expect)) failures.push([check.where, `Ausgabe: ${normal(stdout)}`, `Erwartet: ${check.expect}`]);
      } catch (error) { failures.push([check.where, 'Lauf: ' + error.message.slice(0, 200), '']); }
    } else if (hasMain && check.flag === '' && !/\bcin\b|argv/.test(check.code)) {
      try { await run(exe, [], {timeout: 10000}); } catch (error) { failures.push([check.where, 'Lauf: ' + error.message.slice(0, 200), '']); }
    }
  }
}
await Promise.all(Array.from({length: 8}, worker));
await rm(dir, {recursive: true, force: true});
for (const failure of failures) console.log('✗', failure.filter(Boolean).join('\n   '), '\n');
console.log(`${checks.length} Codestücke geprüft, ${failures.length} Beanstandungen`);
process.exitCode = failures.length ? 1 : 0;
