/* 단어 카드, 단어 게임, 카드 시험 / flashcards, word games and the card test
   자료 형식 (js/content/cards*.js):  단어 | 외우는 법 // tip | 예문 = 뜻 | 예문 = 뜻 | 예문 = 뜻
   예문에서 외울 단어는 *별표* 로 감쌈. 화면에서는 강조, 시험에서는 빈칸이 됨 */
(function (G) {
  const MS = G.MS, tips = {};
  MS.cardTips = text => text.trim().split('\n').forEach(l => {
    const [w, tip, ...ex] = l.split(' | ').map(x => x.trim()); if (!tip || tips[w]) throw new Error('카드 줄: ' + l);
    tips[w] = { tip: MS.two(tip), ex: ex.map(x => { const [fr, ko] = x.split(' = '); return { parts: fr.split('*'), text: fr.replace(/\*/g, ''), ko }; }) };
  });
  MS.cardWords = () => Object.keys(tips);
  /* 성별. le, la 로 알 수 없는 단어만 적어 둠 */
  const MASC = 'l’horaire l’avion l’endroit l’escalier l’argent l’avenir l’emploi l’accent l’argot l’espoir l’écran l’artisan l’atelier l’outil l’aîné l’éloge l’étage'.split(' '), FEM = 'l’épice l’île l’enfance l’hospitalité l’expérience l’amitié l’enseignante l’espèce l’erreur l’inquiétude l’hypothèse l’affiche l’œuvre l’usine l’orthographe l’aube'.split(' ');
  MASC.push('les déchets'); FEM.push('les données', 'les chaussures');
  MS.gender = w => (/^le /.test(w) || MASC.includes(w) ? 'm' : /^la /.test(w) || FEM.includes(w) ? 'f' : /^(l’|les )/.test(w) && !/^l’an prochain$/.test(w) ? '?' : '');
  MS.cards = (g, unit) => MS.units.filter(u => u.g === g && (!unit || u.id === unit)).flatMap(u => u.words.map(w => ({ w: w.fr, t: w.t, icon: w.icon, say: w.say, sex: MS.gender(w.fr), ...tips[w.fr] })));
  const senses = t => t.ko.replace(/\(.*?\)/g, '').split(',').concat(t.en.replace(/\(.*?\)/g, '').split(/[,;]/)).map(x => x.replace(/^~\S*/, '').replace(/^\s*to /, '').trim()).filter(Boolean);
  const clash = (a, b) => a.w === b.w || senses(a.t).some(x => senses(b.t).includes(x));
  /* 문제 하나. kind: mean(단어→뜻), word(뜻→단어), fill(빈칸, 뜻을 힌트로) */
  MS.cardQuiz = (c, pool, kind) => {
    const others = []; for (const x of MS.shuffle(pool)) { if (!clash(c, x) && !others.some(o => clash(o, x))) others.push(x); if (others.length === 3) break; }
    const picks = MS.shuffle([c, ...others]); return { c, kind, picks, answer: picks.indexOf(c), s: kind === 'fill' ? MS.shuffle(c.ex)[0] : null };
  };
  /* 글자 맞추기: 관사를 떼고, 한 낱말인 것만. 악센트는 그대로 */
  MS.spelling = c => { const m = /^(?:(le|la|les) |(l’))?(\p{L}{3,11})$/u.exec(c.w); return m ? { art: m[1] ? m[1] + ' ' : m[2] || '', word: m[3] } : null; };

  MS.cardRoom = x => {
    const { app, T, esc, fmt, me, save, work, on, click, bindSay, speak, clock, stop, confetti, gradeTabs, onGrade, grade } = x, A = MS.art, $ = id => document.getElementById(id);
    let unit = null, queue = [], flip = false, hint = false, tab = 'cards', scope = 'all', g = null;
    const all = () => MS.cards(grade()), deck = () => MS.cards(grade(), unit), known = c => !!me().known[c.w], mean = c => fmt(c.t);
    const best = k => (me().games || {})[grade() + '|' + k];
    /* 기록을 넘으면 true. low: 작을수록 좋은 기록 */
    const keep = (k, v, low) => { const b = best(k), up = b === undefined ? v > 0 : low ? v < b : v > b, d = me(); if (up) { d.games = d.games || {}; d.games[grade() + '|' + k] = v; save(); } return up; };
    const pool = () => { const k = all().filter(known); return scope === 'known' && k.length >= 8 ? k : all(); };
    const say1 = (t, big) => '<button class="hear" data-say="' + esc(t) + '" aria-label="' + T('듣기', 'Listen') + '">🔊' + (big ? ' ' + T('듣기', 'Listen') : '') + '</button>';
    const line = (e, blank) => e.parts.map((p, i) => (i % 2 ? (blank ? '<u class="blank">?</u>' : '<mark>' + esc(p) + '</mark>') : esc(p))).join('');
    const tipBox = c => '<div class="tipbox"><b>🧠 ' + T('이렇게 외워요', 'How to remember it') + '</b><p>' + fmt(c.tip) + '</p></div>';
    const chip = c => (c.sex ? '<span class="sex ' + c.sex + '">' + (c.sex === 'm' ? '🔵 ' + T('남성 (le, un)', 'masculine (le, un)') : '🔴 ' + T('여성 (la, une)', 'feminine (la, une)')) + '</span>' : '');
    const hangul = c => (c.say && T(1, 0) ? '<p class="hangul">[ ' + esc(c.say) + ' ]</p>' : '');
    const name = c => '<strong lang="fr">' + esc(c.w) + '</strong>';

    const top = () => gradeTabs() + '<div class="tabs"><button data-room="cards" class="' + (tab === 'cards' ? 'on' : '') + '">🃏 ' + T('카드 외우기', 'Learn') + '</button><button data-room="games" class="' + (tab === 'games' ? 'on' : '') + '">🎮 ' + T('게임·시험', 'Games and test') + '</button></div>';
    const bindTop = () => { onGrade(() => { unit = null; open(); }); click('[data-room]', b => { tab = b.dataset.room; open(); }); };

    /* ---------- 카드 ---------- */
    function cards() {
      const l = deck(), n = l.length, k = l.filter(known).length, c = queue[0];
      app.innerHTML = top() + '<select id="deck" aria-label="' + T('단원', 'Unit') + '"><option value="">' + T('모든 단원', 'All units') + '</option>' + MS.units.filter(u => u.g === grade()).map(u => '<option value="' + u.id + '"' + (u.id === unit ? ' selected' : '') + '>' + fmt(u.title) + '</option>').join('') + '</select><p class="muted center">' + T('외운 카드 ', 'Known ') + k + ' / ' + n + '</p><span class="bar"><i style="width:' + Math.round(100 * k / n) + '%"></i></span>' +
        (!c ? '<section class="card center">' + A.raccoon('cheer') + '<h4>' + T('이 카드를 모두 외웠어요!', 'You know every card!') + '</h4><div class="actions mid"><button class="primary" data-room="games">🎮 ' + T('게임으로 확인하기', 'Check with a game') + '</button><button id="redo">' + T('처음부터 다시', 'Start over') + '</button></div></section>'
          : !flip ? '<button class="card flash wide" id="flip"><span class="scene small" aria-hidden="true">' + c.icon + '</span>' + name(c) + hangul(c) + '<span class="muted">' + T('뜻을 떠올린 뒤 눌러 보세요', 'Recall the meaning, then tap') + '</span></button>' + (hint ? tipBox(c) : '') + '<div class="actions mid">' + say1(c.w, true) + (hint ? '' : '<button id="hint">🧠 ' + T('외우는 법 먼저 보기', 'Show the memory tip') + '</button>') + '</div>'
            : '<section class="card flash open"><span class="scene small" aria-hidden="true">' + c.icon + '</span>' + name(c) + hangul(c) + '<b class="ko">' + mean(c) + '</b>' + chip(c) + tipBox(c) + '<h5>📝 ' + T('예문', 'Examples') + '</h5><ol class="exs">' + c.ex.map(e => '<li><span><span lang="fr">' + line(e) + '</span>' + T('<small>' + esc(e.ko) + '</small>', '') + '</span>' + say1(e.text) + '</li>').join('') + '</ol></section><div class="actions mid stick">' + say1(c.w) + '<button class="warn" id="later">🔁 ' + T('다시 볼래요', 'Again') + '</button><button class="primary" id="know">✅ ' + T('알아요', 'I know it') + '</button></div>');
      bindTop(); bindSay(); $('deck').onchange = e => { unit = e.target.value || null; open(); };
      const next = () => { flip = hint = false; cards(); window.scrollTo(0, 0); };
      on('flip', () => { flip = true; cards(); }); on('hint', () => { hint = true; cards(); });
      on('later', () => { queue.push(queue.shift()); next(); });
      on('know', () => { me().known[c.w] = 1; work(1); queue.shift(); next(); });
      on('redo', () => { l.forEach(v => delete me().known[v.w]); save(); open(); });
    }

    /* ---------- 게임 고르기 ---------- */
    const GAMES = {
      rush: ['⚡', '번개 퀴즈', 'Lightning quiz', '60초 동안 뜻 맞히기. 연속으로 맞히면 점수가 커져요', '60 seconds. Streaks score more', v => v + T('점', ' pts')],
      match: ['🧩', '짝 맞추기', 'Memory match', '뒤집힌 카드에서 단어와 뜻의 짝을 찾아요', 'Flip cards to pair each word with its meaning', v => v + T('번 만에', ' tries')],
      spell: ['🔤', '글자 맞추기', 'Spelling scramble', '뜻을 보고 흩어진 글자를 순서대로 눌러요', 'See the meaning, then tap the letters in order', v => v + ' / 6'],
      test: ['🏆', '카드 시험', 'Card test', '15문제. 너구리가 보물까지 달려요. 틀린 단어는 카드로 돌아가요', '15 questions. Help the raccoon reach the treasure. Missed words go back to your cards', v => v + ' / 15']
    };
    function lobby() {
      const k = all().filter(known).length;
      app.innerHTML = top() + '<section class="hero">' + A.raccoon('happy') + '<div><div class="bubble">' + T('어떤 게임으로 단어를 잡아 볼까?', 'Which game shall we play?') + '</div></div></section><div class="levels"><button data-scope="all" class="' + (scope === 'all' ? 'on' : '') + '">' + T('모든 단어 ', 'All words ') + '<small>' + all().length + '</small></button><button data-scope="known" class="' + (scope === 'known' ? 'on' : '') + '"' + (k < 8 ? ' disabled' : '') + '>' + T('외운 단어만 ', 'Known words ') + '<small>' + (k < 8 ? T('8개부터', 'from 8') : k) + '</small></button></div><div class="games">' +
        Object.entries(GAMES).map(([id, v]) => '<button class="card game ' + id + '" data-game="' + id + '"><i>' + v[0] + '</i><b>' + T(v[1], v[2]) + '</b><small>' + T(v[3], v[4]) + '</small><em>' + (best(id) === undefined ? T('첫 도전!', 'Try it!') : '👑 ' + T('최고 기록 ', 'Best ') + v[5](best(id))) + '</em></button>').join('') + '</div>';
      bindTop(); click('[data-scope]', b => { scope = b.dataset.scope; lobby(); }); click('[data-game]', b => play(b.dataset.game));
    }
    const play = id => { stop(); g = { id }; ({ rush, match, spell, test })[id](); window.scrollTo(0, 0); };
    const bar = right => '<div class="actions gbar"><button id="quit">✕ ' + T('그만하기', 'Quit') + '</button><span>' + right + '</span></div>';
    const bindQuit = () => on('quit', () => { stop(); g = null; lobby(); });
    /* 그 사이 다른 화면으로 갔으면 아무것도 하지 않음 */
    const soon = (f, ms) => { const mine = g; setTimeout(() => { if (g === mine && app.querySelector('#quit')) f(); }, ms); };
    function finish(o) {
      const id = g.id, record = keep(id, o.value, o.low); stop(); g = null; if (o.work) work(Math.min(10, o.work)); if (o.stars === 3 || record) confetti();
      app.innerHTML = '<section class="card center">' + A.raccoon(o.stars >= 2 ? 'cheer' : 'happy') + A.trophy(o.stars) + '<p class="score">' + GAMES[id][5](o.value) + '</p>' + (record ? '<p><mark>👑 ' + T('새 최고 기록!', 'New best!') + '</mark></p>' : '') + '<p>' + o.text + '</p><div class="actions mid"><button class="primary" id="more">🔁 ' + T('한 판 더', 'Play again') + '</button><button id="out">🎮 ' + T('다른 게임', 'Other games') + '</button></div></section>' +
        (o.missed && o.missed.length ? '<section class="card"><h4>📌 ' + T('다시 볼 단어', 'Words to review') + '</h4>' + o.missed.map(c => '<div class="miss"><p>' + c.icon + ' <b lang="fr">' + esc(c.w) + '</b> ' + say1(c.w) + ' ' + mean(c) + '</p><p class="muted">🧠 ' + fmt(c.tip) + '</p></div>').join('') + '</section>' : '');
      bindSay(); on('more', () => play(id)); on('out', lobby); window.scrollTo(0, 0);
    }

    /* 문제 하나. 뜻 고르기, 단어 고르기, 빈칸 */
    const ask = q => (q.kind === 'mean' ? '<p class="gq">' + name(q.c) + ' ' + say1(q.c.w) + '</p>'
      : q.kind === 'word' ? '<p class="gq">' + q.c.icon + ' <b>' + mean(q.c) + '</b></p><p class="muted">' + T('어떤 단어일까요?', 'Which word is it?') + '</p>'
        : '<p class="gq" lang="fr">' + line(q.s, true) + '</p>' + T('<p>' + esc(q.s.ko) + '</p>', '') + '<p class="muted">' + T('빈칸의 뜻: ', 'Missing word: ') + mean(q.c) + '</p>') +
      '<div class="choices">' + q.picks.map((c, i) => '<button data-pick="' + i + '"' + (q.kind === 'mean' ? '' : ' lang="fr"') + '><em>' + (i + 1) + '</em><span>' + (q.kind === 'mean' ? mean(c) : esc(c.w)) + '</span></button>').join('') + '</div>';
    const reveal = (q, i) => app.querySelectorAll('[data-pick]').forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add('good'); else if (k === i) b.classList.add('bad'); });

    /* ---------- 번개 퀴즈 ---------- */
    function rush() {
      Object.assign(g, { list: MS.shuffle(pool()), i: 0, score: 0, run: 0, top: 0, right: 0, missed: [], end: Date.now() + 60000 });
      app.innerHTML = '<div id="game"></div>'; const words = all();
      const end = () => { if (g && g.id === 'rush') finish({ value: g.score, work: g.right, stars: g.right >= 20 ? 3 : g.right >= 12 ? 2 : g.right >= 6 ? 1 : 0, text: T('맞힌 단어 ' + g.right + '개 · 최고 연속 ' + g.top + '개', g.right + ' correct · best streak ' + g.top), missed: [...new Map(g.missed.map(c => [c.w, c])).values()].slice(0, 10) }); };
      const draw = () => {
        if (g.i && g.i % g.list.length === 0) g.list = MS.shuffle(g.list);
        const q = MS.cardQuiz(g.list[g.i % g.list.length], words, g.i % 2 ? 'word' : 'mean');
        $('game').innerHTML = bar('<b id="clock"></b> <b class="pts">' + g.score + '</b>' + (g.run > 1 ? ' <b class="combo">🔥 x' + g.run + '</b>' : '')) + '<section class="card q">' + ask(q) + '</section>';
        const left = Math.max(0, Math.round((g.end - Date.now()) / 1000)); $('clock').textContent = '⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); bindQuit(); bindSay();
        click('[data-pick]', b => {
          const i = +b.dataset.pick, ok = i === q.answer; reveal(q, i);
          if (ok) { g.run++; g.right++; g.top = Math.max(g.top, g.run); g.score += 10 + Math.min(10, 2 * (g.run - 1)); } else { g.run = 0; g.missed.push(q.c); }
          g.i++; soon(draw, ok ? 280 : 1100);
        });
      };
      draw(); clock(g.end, end);
    }

    /* ---------- 짝 맞추기 ---------- */
    function match() {
      const six = []; for (const c of MS.shuffle(pool())) { if (!six.some(o => clash(o, c))) six.push(c); if (six.length === 6) break; }
      const tiles = MS.shuffle(six.flatMap(c => [{ c, fr: 1 }, { c }])); let first = null, busy = false, tries = 0, left = six.length; const PAW = '🐾';
      app.innerHTML = bar(T('뒤집은 횟수 ', 'Tries ') + '<b id="tries">0</b>') + '<div class="mtiles">' + tiles.map((t, i) => '<button class="mtile" data-tile="' + i + '" aria-label="' + T('카드 ', 'Card ') + (i + 1) + '">' + PAW + '</button>').join('') + '</div><p class="muted center">' + T('단어와 뜻이 짝이에요. 자리를 잘 기억하세요!', 'Pair each word with its meaning. Remember where they are!') + '</p>';
      bindQuit();
      const show = (b, t, v) => { b.classList.toggle('up', v); b.innerHTML = v ? '<span' + (t.fr ? ' lang="fr">' + esc(t.c.w) : '>' + t.c.icon + '<br>' + mean(t.c)) + '</span>' : PAW; if (v) b.removeAttribute('aria-label'); else b.setAttribute('aria-label', T('카드 ', 'Card ') + (+b.dataset.tile + 1)); };
      click('[data-tile]', b => {
        const t = tiles[+b.dataset.tile]; if (busy || b.classList.contains('up')) return; show(b, t, true); if (t.fr) speak(t.c.w);
        if (!first) { first = [b, t]; return; }
        const [b0, t0] = first; first = null; $('tries').textContent = ++tries;
        if (t0.c === t.c) { [b0, b].forEach(z => z.classList.add('done')); if (!--left) soon(() => finish({ value: tries, low: true, work: 6, stars: tries <= 10 ? 3 : tries <= 14 ? 2 : 1, text: T('여섯 짝을 모두 찾았어요!', 'You found all six pairs!') }), 700); return; }
        busy = true; soon(() => { show(b0, t0, false); show(b, t, false); busy = false; }, 1100);
      });
    }

    /* ---------- 글자 맞추기 ---------- */
    function spell() {
      const ok = l => MS.shuffle(l.filter(MS.spelling)), list = ok(pool()), src = list.length >= 6 ? list : ok(all());
      Object.assign(g, { list: src.slice(0, 6), i: 0, right: 0, missed: [] });
      const draw = () => {
        const c = g.list[g.i]; if (!c) return finish({ value: g.right, work: g.right, stars: g.right === 6 ? 3 : g.right >= 4 ? 2 : g.right >= 2 ? 1 : 0, text: T('도움 없이 한 번에 맞힌 단어예요.', 'Words spelled first try, with no help.'), missed: g.missed });
        const { art, word } = MS.spelling(c); let letters = MS.shuffle([...word]); for (let k = 0; k < 9 && letters.join('') === word; k++) letters = MS.shuffle(letters);
        const put = []; let clean = true;
        app.innerHTML = bar((g.i + 1) + ' / ' + g.list.length + ' · ⭐ ' + g.right) + '<section class="card center"><div class="scene small" aria-hidden="true">' + c.icon + '</div><p class="gq"><b>' + mean(c) + '</b></p><div class="lslots" lang="fr">' + (art ? '<b>' + art.trim() + '</b>' : '') + letters.map(() => '<i></i>').join('') + '</div><div class="letters" lang="fr">' + letters.map((l, i) => '<button data-l="' + i + '">' + l + '</button>').join('') + '</div><div class="actions mid"><button id="undo">↩ ' + T('지우기', 'Undo') + '</button><button id="help">💡 ' + T('한 글자', 'One letter') + '</button>' + say1(c.w, true) + '</div><div id="after"></div></section>';
        const box = app.querySelector('.lslots'), slots = box.querySelectorAll('i'), keys = app.querySelectorAll('[data-l]');
        const paint = () => slots.forEach((s, i) => { s.textContent = put[i] === undefined ? '' : letters[put[i]]; });
        const press = i => {
          if (put.length >= letters.length || keys[i].disabled) return; put.push(i); keys[i].disabled = true; paint(); if (put.length < letters.length) return;
          if (put.map(k => letters[k]).join('') === word) {
            box.classList.add('good'); if (clean) g.right++; else g.missed.push(c); ['undo', 'help'].forEach(k => { $(k).disabled = true; }); speak(c.w);
            $('after').innerHTML = tipBox(c) + '<button class="primary wide" id="next">' + T('다음', 'Next') + ' →</button>'; on('next', () => { g.i++; draw(); }); $('next').scrollIntoView({ block: 'nearest' });
          } else { clean = false; box.classList.add('shake'); soon(() => { box.classList.remove('shake'); put.splice(0).forEach(k => { keys[k].disabled = false; }); paint(); }, 600); }
        };
        bindQuit(); bindSay(); click('[data-l]', b => press(+b.dataset.l));
        on('undo', () => { if (put.length && put.length < letters.length) { keys[put.pop()].disabled = false; paint(); } });
        /* 맞게 놓은 데까지 두고 다음 글자를 놓아 줌 */
        on('help', () => { if (put.length >= letters.length) return; clean = false; while (put.length && put.map(k => letters[k]).join('') !== word.slice(0, put.length)) keys[put.pop()].disabled = false; press(letters.findIndex((l, i) => l === word[put.length] && !keys[i].disabled)); });
      };
      draw();
    }

    /* ---------- 카드 시험 ---------- */
    function test() {
      const N = 15, kinds = ['mean', 'word', 'fill'], words = all(), mine = MS.shuffle(pool()).slice(0, N), more = MS.shuffle(words.filter(c => !mine.some(m => m.w === c.w))).slice(0, N - mine.length);
      Object.assign(g, { qs: mine.concat(more).map((c, i) => [c, kinds[i % 3]]), i: 0, right: 0, missed: [] });
      const run = () => 'left:' + Math.min(84, Math.round(84 * g.right / N)) + '%';
      const draw = () => {
        const it = g.qs[g.i]; if (!it) return finish({ value: g.right, work: g.right, stars: g.right >= 14 ? 3 : g.right >= 12 ? 2 : g.right >= 9 ? 1 : 0, text: g.right >= 12 ? T('보물에 도착! 정말 잘 외웠어요.', 'Treasure reached! You know these words well.') : T('보물이 가까워요. 아래 단어를 보고 다시 도전!', 'So close to the treasure. Review the words below and try again!'), missed: g.missed });
        const q = MS.cardQuiz(it[0], words, it[1]);
        app.innerHTML = bar((g.i + 1) + ' / ' + N) + '<div class="track" aria-hidden="true"><span style="' + run() + '">' + A.raccoon('happy') + '</span><b>💎</b></div><section class="card q">' + ask(q) + '<div id="after"></div></section>';
        bindQuit(); bindSay();
        click('[data-pick]', b => {
          const i = +b.dataset.pick, ok = i === q.answer; reveal(q, i); g.i++;
          if (ok) { g.right++; app.querySelector('.track span').style.cssText = run(); soon(draw, 900); return; }
          g.missed.push(q.c); if (me().known[q.c.w]) { delete me().known[q.c.w]; save(); }
          $('after').innerHTML = '<p><b lang="fr">' + esc(q.c.w) + '</b> = ' + mean(q.c) + '</p>' + tipBox(q.c) + '<button class="primary wide" id="next">' + T('다음', 'Next') + ' →</button>'; on('next', draw); $('next').scrollIntoView({ block: 'nearest' });
        });
      };
      draw();
    }

    const open = () => { stop(); g = null; if (tab === 'games') lobby(); else { queue = MS.shuffle(deck().filter(c => !known(c))); flip = hint = false; cards(); } };
    return { open, reset: () => { unit = null; scope = 'all'; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
