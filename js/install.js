/* 앱처럼 설치 / install as an app. 홈 화면 맨 아래에 설치 안내를 보여 줍니다. */
(function () {
  'use strict';
  /* 파일로 열면 설치할 수 없음 */
  if (!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* 저장하지 못해도 앱은 그대로 동작 */ });

  const box = document.getElementById('install');
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let prompt = null, done = installed;

  function draw() {
    const ko = document.documentElement.lang !== 'en', home = /^#?\/?$/.test(location.hash);
    box.hidden = done || !home || !(prompt || apple);
    if (box.hidden) return;
    const title = '📲 ' + (ko ? '앱으로 설치하기' : 'Install as an app');
    if (prompt) {
      box.innerHTML = '<button class="wide">' + title + '</button>';
      box.firstChild.onclick = async () => { const p = prompt; prompt = null; draw(); await p.prompt(); };
    } else {
      box.innerHTML = '<details class="card"><summary>' + title + '</summary><ol>' + (ko
        ? '<li>Safari에서 <b>공유</b> 버튼(네모 위 화살표)을 누르세요. 안 보이면 <b>⋯</b> 버튼을 먼저 누르세요.</li><li><b>홈 화면에 추가</b>를 누르세요.</li><li>오른쪽 위 <b>추가</b>를 누르세요.</li></ol><p class="muted small">설치한 앱의 기록은 Safari와 따로 저장돼요. 설치한 뒤에는 앱에서만 공부하세요.</p>'
        : '<li>In Safari, tap <b>Share</b> (the square with an arrow). If you don’t see it, tap <b>⋯</b> first.</li><li>Tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b> at the top right.</li></ol><p class="muted small">The installed app keeps its own records, separate from Safari. Once installed, study in the app only.</p>') + '</details>';
    }
  }

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; draw(); });
  window.addEventListener('appinstalled', () => { done = true; draw(); });
  window.addEventListener('hashchange', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw();
})();
