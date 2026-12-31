/* 오프라인 저장 / offline cache.
   버전은 js/version.js, 저장할 파일 목록은 index.html 에서 읽으므로 새 버전을 낼 때 이 파일은 고치지 않아도 됩니다. */
'use strict';
self.window = self;
importScripts('js/version.js');
/* github.io 주소를 다른 OntaLab 사이트와 함께 쓰므로 이 앱의 저장소만 PREFIX 로 구분 */
const PREFIX = 'french-study-', CACHE = PREFIX + self.APP_VERSION;
const HOME = new URL('./', self.registration.scope).href;

self.addEventListener('install', event => event.waitUntil((async () => {
  const page = await fetch(HOME, { cache: 'reload' });
  if (!page.ok) throw new Error('index ' + page.status);
  const html = await page.clone().text();
  const files = [...html.matchAll(/\b(?:src|href)="([^"#:]+)"/g)].map(m => new URL(m[1], HOME).href);
  const cache = await caches.open(CACHE);
  await cache.addAll([...new Set(files)].map(f => new Request(f, { cache: 'reload' })));
  await cache.put(HOME, page);
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

/* 화면은 새것을 먼저 받고, 인터넷이 없거나 4초 넘게 걸리면 저장된 화면을 보여 줌 */
async function openPage(request) {
  const saved = async () => (await caches.open(CACHE)).match(HOME);
  const network = fetch(request);
  const slow = new Promise(done => setTimeout(done, 4000)).then(saved);
  try { return (await Promise.race([network, slow])) || (await network); }
  catch (e) { return (await saved()) || Response.error(); }
}
const openFile = async request => (await (await caches.open(CACHE)).match(request)) || fetch(request);

self.addEventListener('fetch', event => {
  const r = event.request, url = new URL(r.url);
  if (r.method !== 'GET' || !url.href.startsWith(HOME)) return;
  /* js/update.js 의 새 버전 확인과 업데이트는 항상 인터넷으로 */
  if (r.cache === 'no-store' || r.cache === 'reload') return;
  if (r.mode === 'navigate') { if (url.pathname === new URL(HOME).pathname || url.pathname.endsWith('/index.html')) event.respondWith(openPage(r)); }
  else event.respondWith(openFile(r));
});
