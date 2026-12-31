/* node tests/test.mjs — 콘텐츠, 동사 변화, 문제은행, 시험지 검사 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
globalThis.window = globalThis;
for (const [, f] of read('index.html').matchAll(/<script src="([^"?]+)[^"]*"/g)) { if (/\/(app|update|tts|install)\.js$/.test(f)) new vm.Script(read(f), { filename: f }); else vm.runInThisContext(read(f), { filename: f }); }
vm.runInThisContext(read('tests/checks.js'), { filename: 'checks.js' });
const { errs, info } = globalThis.runChecks(globalThis.MS);
const v = globalThis.APP_VERSION, top = (read('CHANGELOG.md').match(/v(\d+\.\d+\.\d+)/) || [])[1]; if (v !== top) errs.push('버전 ' + v + ' ≠ ' + top);
for (const [, f] of read('index.html').matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) if (!f.endsWith('?v=' + v)) errs.push('버전 ' + f);
/* 앱 설치: 하나라도 없는 파일이 있으면 오프라인 저장이 통째로 실패함 */
new vm.Script(read('sw.js'), { filename: 'sw.js' });
const manifest = JSON.parse(read('manifest.webmanifest'));
for (const f of [...[...read('index.html').matchAll(/\b(?:src|href)="([^"#:]+)"/g)].map(m => m[1].split('?')[0]), ...manifest.icons.map(i => i.src)]) if (!fs.existsSync(path.join(root, f))) errs.push('없는 파일 ' + f);
const learn = globalThis.runLearnChecks(globalThis.MS); errs.push(...learn.errs);
console.log(info + " · " + learn.info);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('모두 통과');
