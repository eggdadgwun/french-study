/* 그림 레슨 읽기와 단계 만들기. 내용은 js/content/start.js, easy1.js, easy2.js */
(function (G) {
  const MS = G.MS, two = s => { const [ko, en] = s.split(' // '); return { ko: ko.trim(), en: (en || ko).trim() }; };
  MS.starts = []; MS.easy = {};
  /* "J’*ai=나는=I + …" → 조각. * 는 다음 글자부터 = 까지 강조, 조각 앞의 , ; 는 앞말에 붙음 */
  const tiles = s => { let end = '.'; const list = []; s.split(' + ').map(x => x.trim()).forEach(x => { if (x === '?' || x === '!') { end = ' ' + x; return; } const m = /^([,;]?) ?(.*?)=(.*?)=(.*)$/.exec(x); if (!m) throw new Error('조각 형식: ' + x); const i = m[2].indexOf('*'), hy = m[2].replace('*', ''); list.push({ pre: m[1], fr: hy, cut: i, ko: m[3], en: m[4] }); }); return { list, end }; };
  const join = t => t.list.reduce((a, x) => a + (x.pre === ';' ? ' ;' : x.pre) + (!a || /[’-]$/.test(a) && !x.pre || /^-/.test(x.fr) ? '' : ' ') + x.fr, '') + t.end;
  MS.tilesText = join;
  MS.addStart = text => { let u; text.split('\n').map(x => x.trim()).filter(Boolean).forEach(l => {
    const f = l.replace(/^[@~BL] /, '').split(' | ').map(x => x.trim());
    if (l.startsWith('@ ')) MS.starts.push(u = { id: f[0], icon: f[1], title: { ko: f[2], en: f[3] }, tips: [], words: [], builds: [], letters: [] });
    else if (l.startsWith('~ ')) u.tips.push(two(l.slice(2)));
    else if (l.startsWith('L ')) u.letters = f[0].split(' ').map(x => x.split('='));
    else if (l.startsWith('B ')) u.builds.push(Object.assign(tiles(f[0]), { say: f[1] }));
    else { if (f.length !== 5) throw new Error(u.id + ' 칸 수: ' + l); u.words.push({ icon: f[0], fr: f[1], say: f[2], t: { ko: f[3], en: f[4] } }); }
  }); };
  MS.addEasy = text => { let u, t; text.split('\n').map(x => x.trim()).filter(Boolean).forEach(l => {
    if (l.startsWith('@ ')) { const id = l.slice(2).trim(); u = MS.easy[id] = { id, topics: [] }; }
    else if (l.startsWith('! ')) u.titles = l.slice(2).split(' | ').map((x, i) => ({ ko: x.trim(), en: MS.unit(u.id).topics[i].h.en }));
    else if (l.startsWith('= ')) t.tiles = tiles(l.slice(2));
    else if (l.startsWith('? ')) { const f = l.slice(2).split(' | '); t.ask = { q: f[0].trim(), good: f[1].trim(), bad: f[2].trim(), why: two(f[3]) }; }
    else if (l.startsWith('^ ')) l.slice(2).trim().split(/\s+/).forEach((x, i) => { MS.unit(u.id).words[i].icon = x; });
    else if (l.startsWith('~ ')) l.slice(2).split(' | ').forEach((x, i) => { MS.unit(u.id).words[i].say = x.trim(); });
    else { const i = l.indexOf(' | '); u.topics.push(t = { icon: l.slice(0, i), tip: two(l.slice(i + 3)) }); }
  }); };
  /* 마인드맵 요약: 단원 → 개념 → 핵심 줄. 내용은 js/content/map.js */
  MS.maps = {};
  MS.addMap = text => { let m; text.split('\n').map(x => x.trim()).filter(Boolean).forEach(l => { if (l.startsWith('@ ')) m = MS.maps[l.slice(2).trim()] = []; else m.push(l.split(' | ').map(two)); }); };
  /* 단어 카드 두 장 → 맞히기 → … → 짝 맞추기 → 문장 만들기 */
  const wordSteps = (words, builds, r) => {
    const out = [], opt = (w, n) => MS.shuffle([w, ...MS.shuffle(words.filter(x => x !== w), r).slice(0, n - 1)], r);
    words.forEach((w, i) => { out.push({ k: 'card', w }); if (i % 2 || i === words.length - 1) { const a = words[i], b = words[Math.floor(r() * i)]; out.push({ k: 'pick', w: a, opts: opt(a, 3) }); if (i > 2) out.push({ k: 'find', w: b, opts: opt(b, 3) }); } });
    out.push({ k: 'pair', words: MS.shuffle(words, r).slice(0, 4) }); builds.forEach(b => out.push({ k: 'build', b })); return out;
  };
  /* id: s1 … | g7u1.0 (개념) | g7u1.w0, g7u1.w1 (단어 6개씩) */
  MS.lesson = (id, r = Math.random) => {
    const s = MS.starts.find(x => x.id === id);
    if (s) { const L = s.letters, tips = s.tips.map(t => ({ k: 'tip', icon: s.icon, t })); return { id, title: s.title, icon: s.icon, back: '#/', steps: L.length ? [...tips, { k: 'board', L }, ...MS.shuffle(L.filter(x => x[0] !== 'V'), r).slice(0, 6).map(x => ({ k: 'letter', x, opts: MS.shuffle([x, ...MS.shuffle(L.filter(y => y[1] !== x[1]), r).slice(0, 2)], r) }))] : [...tips, ...wordSteps(s.words, s.builds, r)] }; }
    const m = /^(g\d+u\d)\.(w?)(\d)$/.exec(id), u = m && MS.unit(m[1]), e = u && MS.easy[u.id]; if (!e) return null; const n = +m[3], back = '#/unit/' + u.id;
    if (m[2]) return n > 1 ? null : { id, title: { ko: u.title.ko + ' · 단어 ' + (n + 1), en: u.title.en + ' · Words ' + (n + 1) }, icon: '🃏', back, steps: wordSteps(u.words.slice(n * 6, n * 6 + 6), [], r) };
    const t = e.topics[n]; return t ? { id, title: e.titles[n], icon: t.icon, back, steps: [{ k: 'tip', icon: t.icon, t: t.tip }, { k: 'show', b: t.tiles }, { k: 'build', b: t.tiles }, { k: 'ask', a: t.ask, opts: MS.shuffle([t.ask.good, t.ask.bad], r) }] } : null;
  };
  MS.lessonIds = u => ['0', '1', '2', 'w0', 'w1'].map(x => u.id + '.' + x);
  MS.STICKERS = '🦝 🦊 🐻 🐼 🐨 🐯 🦁 🐸 🐵 🦄 🐧 🦉 🐢 🐙 🦋 🐬 🦖 🐝 🦔 🦦 🦥 🦩 🐳 🦜 🐿️ 🦭 🐞 🦚 🐌 🦕 🐲 🦀 🐠 🦌 🐇 🦢 🐎 🦘 🦙 🐘 🦒 🐆 🦓 🐊 🐡 🦑 🐐 🐓 🦃 🕊️ 🐋 🦅 🐺 🌟'.split(' ');
})(typeof window === 'undefined' ? globalThis : window);
