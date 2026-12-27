/* node tests/test.mjs — 콘텐츠, 동사 변화, 문제은행, 시험지 검사 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
globalThis.window = globalThis;
for (const [, f] of read('index.html').matchAll(/<script src="([^"?]+)[^"]*"/g)) { if (/\/(app|update|tts)\.js$/.test(f)) new vm.Script(read(f), { filename: f }); else vm.runInThisContext(read(f), { filename: f }); }
vm.runInThisContext(read('tests/checks.js'), { filename: 'checks.js' });
const { errs, info } = globalThis.runChecks(globalThis.MS);
const v = globalThis.APP_VERSION, top = (read('CHANGELOG.md').match(/v(\d+\.\d+\.\d+)/) || [])[1]; if (v !== top) errs.push('버전 ' + v + ' ≠ ' + top);
for (const [, f] of read('index.html').matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) if (!f.endsWith('?v=' + v)) errs.push('버전 ' + f);
const learn = globalThis.runLearnChecks(globalThis.MS); errs.push(...learn.errs);
console.log(info + " · " + learn.info);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('모두 통과');
