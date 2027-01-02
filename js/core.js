/* 공통 도구 + 콘텐츠 읽기 / shared helpers and content parser
   단원 쓰는 형식 (js/content/g*.js). "한국어 // English" 로 두 말을 함께 씀
   @ id | 아이콘 | 한국어 제목 | English title       % 교육과정에서 온 근거 ko // en
   # 개념 제목      - 설명      > 프랑스어 예문 | 뜻
   쉬운 지문의 줄: 그림 | 프랑스어 | 문장 뜻       질문 뒤에 ~ 로 질문의 뜻을 붙일 수 있음
   P 종류 | 지문 제목   다음 줄부터 문단          A 제목   듣기 대화 ("이름: 말")
   Q 질문 | 정답 | 오답 | 오답 | 오답 | 해설      바로 앞 지문(또는 듣기)의 문제
   G 문법 문제 (형식은 Q 와 같음)                W 프랑스어 | 한국어 | English
   T 최소 단어 수 | 쓰기 과제 (지문을 알아야 하는 과제는 끝에 | read 또는 | listen)    S 말하기 과제    M 모범 글 문단
   D 만드는 문제: "conj 시제:동사,동사 …" 또는 만들기 이름 (js/gens.js) */
(function (G) {
  const MS = G.MS = G.MS || {};
  const L = (ko, en) => ({ ko, en });
  const two = s => { const [ko, en] = s.split(' // '); return L(ko.trim(), (en || ko).trim()); };
  const seeded = s => { let a = [...String(s)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sentences = text => {
    const out = []; let from = 0;
    for (const m of text.matchAll(/[.!?…]+(?:\s?»)?\s+(?=[«A-ZÀÂÇÉÈÊÎÔŒ0-9–])/g)) {
      const end = m.index + m[0].length, part = text.slice(from, end).trim();
      if (/(?:\b(?:M|Mme|Dr|St|Ste)|\b[A-Z])\.$/.test(part)) continue;
      out.push(part); from = end;
    }
    const rest = text.slice(from).trim(); if (rest) out.push(rest);
    return out;
  };
  const passage = (kind, title, lines) => {
    const names = [], easy = lines.every(l => / \| /.test(l)) && lines.map(l => { const f = l.split(' | '); if (f.length !== 3) throw new Error('쉬운 지문: ' + l); return { icon: f[0], t: two(f[2]) }; });
    if (easy) lines = lines.map(l => l.split(' | ')[1]);
    const paras = lines.map(line => {
      const m = kind === 'dialogue' && /^((?:M\. |Mme |Dr )?[A-ZÀÉÈ][^:.!?]{0,20}) ?: (.+)$/.exec(line);
      if (m && !names.includes(m[1])) names.push(m[1]);
      return { name: m ? m[1] : '', who: m ? names.indexOf(m[1]) : 0, s: easy ? [m ? m[2] : line] : kind === 'poem' ? [line] : sentences(m ? m[2] : line) };
    });
    return { kind, title, paras, easy, words: lines.join(' ').split(/\s+/).length };
  };
  MS.units = []; MS.passages = {}; MS.items = {};
  const LV = { read: 0, listen: 1, G: 2 };
  MS.add = (g, text) => {
    let u = null, box = null, topic = null, cur = null;
    const flush = () => { if (box) { MS.passages[box.id] = passage(box.kind, box.title, box.lines); box = null; } };
    for (const raw of text.split('\n')) {
      const line = raw.trim(); if (!line) continue;
      const m = /^([@%#\->PAQGWTSMD]) (.+)$/.exec(line), dash = m && !(box && m[1] === '-');
      if (!m || !dash) { if (!box) throw new Error('알 수 없는 줄: ' + line); box.lines.push(line); continue; }
      const [, k, v] = m, f = v.split(' | ').map(s => s.trim());
      if (k !== 'Q') { flush(); } else flush();
      if (k === '@') { u = { id: f[0], g, icon: f[1], title: L(f[2], f[3]), topics: [], qs: [], gq: [], words: [], model: [], gens: [] }; MS.units.push(u); }
      else if (k === '%') u.focus = two(v);
      else if (k === '#') u.topics.push(topic = { h: two(v), body: [], ex: [] });
      else if (k === '-') topic.body.push(two(v));
      else if (k === '>') topic.ex.push({ fr: f[0], t: two(f[1]) });
      else if (k === 'P' || k === 'A') { cur = k === 'P' ? 'read' : 'listen'; box = { id: u.id + '.' + cur, kind: k === 'A' ? 'dialogue' : f[0], title: k === 'A' ? f[0] : f[1], lines: [] }; }
      else if (k === 'Q' || k === 'G') {
        if (f.length !== 6) throw new Error(u.id + ' 칸 수 ' + f.length + ': ' + v);
        const list = k === 'G' ? u.gq : u.qs, id = u.id + (k === 'G' ? ':g' : ':q') + list.length;
        const q = { id, unit: u.id, skill: k === 'G' ? LV.G : LV[cur], q: f[0].split(' ~ ')[0], qt: / ~ /.test(f[0]) ? two(f[0].split(' ~ ')[1]) : undefined, choices: f.slice(1, 5), answer: 0, explain: two(f[5]) };
        if (k === 'Q') q.pid = u.id + '.' + cur; list.push(MS.items[id] = q);
      }
      else if (k === 'W') u.words.push({ fr: f[0], t: L(f[1], f[2]) });
      else if (k === 'T') { u.task = { min: +f[0], q: two(f[1]) }; if (f[2]) u.task.ref = u.id + '.' + f[2]; }
      else if (k === 'S') u.speak = two(v);
      else if (k === 'M') u.model.push(v);
      else if (k === 'D') u.gens.push(v);
    }
    flush();
  };
  /* 단어 뜻: 글을 [글자, 뜻] 조각으로 나눔. 긴 덩어리부터 찾음 */
  const GL = {}; let most = 1;
  const words = s => s.match(/[\p{L}\p{N}-]+’?|[^\p{L}\p{N}]+/gu) || [], isW = w => /[\p{L}\p{N}]/u.test(w);
  MS.addGloss = text => text.split(/[;\n]/).map(x => x.trim()).filter(Boolean).forEach(x => { const f = x.split('='); if (f.length !== 3) throw new Error('뜻 형식: ' + x); GL[f[0]] = L(f[1], f[2]); most = Math.max(most, words(f[0]).length); });
  MS.glossed = s => { const w = words(s), out = []; for (let i = 0; i < w.length;) { let n = isW(w[i]) ? Math.min(most, w.length - i) : 0; for (; n; n--) if (GL[w.slice(i, i + n).join('').toLowerCase()]) break; out.push(n ? [w.slice(i, i + n).join(''), GL[w.slice(i, i + n).join('').toLowerCase()]] : [w[i]]); i += n || 1; } return out; };
  const count = s => (s.match(/[\p{L}\p{N}]+(?:-[\p{L}]+)*/gu) || []).length;
  /* 쓰기 자동 점검. 점수가 아니라 고칠 곳을 찾는 도구 */
  const LINK = /\b(et|mais|parce que|parce qu['’]|car|donc|alors|ensuite|puis|enfin|d['’]abord|cependant|pourtant|puisque|de plus|par conséquent|premièrement|ainsi|quand|si|lorsque|bien que|pendant que|dès que|après|avant de|d['’]ailleurs|en effet|par contre|en revanche|tandis que|en somme|grâce à|à cause de|afin que|quant à|d['’]un côté|au lieu de)(?![\p{L}])/giu;
  MS.check = (text, u) => {
    const t = ' ' + text.trim() + ' ', out = [], add = (ok, ko, en) => out.push({ ok: !!ok, t: L(ko, en) }), n = count(text), low = t.toLowerCase();
    add(n >= u.task.min, '단어 수 ' + n + '개 (목표 ' + u.task.min + '개 이상)', n + ' words (goal: at least ' + u.task.min + ')');
    const links = new Set((low.match(LINK) || []).map(x => x.trim())); add(links.size >= 3, '연결어 ' + links.size + '가지 (et, mais, parce que, ensuite… 3가지 이상)', links.size + ' linking words (use at least 3: et, mais, parce que, ensuite…)');
    const el = /(?:^|[\s(«])(je|le|la|de|ne|que|me|te|se|ce) +([aeiouéèêàâîôû][\p{L}]*)/iu.exec(t.replace(/\b(le|la|de|que|du) (onze|onzième|oui|un(?=[.,])|huit)/gi, '')); add(!el, el ? '줄임(élision)을 확인하세요: “' + el[1] + ' ' + el[2] + '”' : '줄임(j’, l’, d’, n’…)이 맞아 보여요', el ? 'Check the elision: “' + el[1] + ' ' + el[2] + '”' : 'Elision (j’, l’, d’, n’…) looks right');
    const co = /(?:^|\s)(à le|à les|de le)\s+(?!(?:\p{L}+)(?:er|ir|re)(?!\p{L}))/iu.exec(t); add(!co, co ? '줄여 써야 할 수 있어요: “' + co[1] + '” (au, aux, du)' : '관사 결합(au, aux, du, des)이 맞아 보여요', co ? 'This may need to contract: “' + co[1] + '” (au, aux, du)' : 'Contractions (au, aux, du, des) look right');
    const s = sentences(text.replace(/\n+/g, ' ')), cap = s.filter(x => !/^[«\s–-]*[A-ZÀÂÇÉÈÊÎÔŒ0-9]/.test(x)); add(s.length >= 3 && !cap.length && /(?:[.!?»]|[,.\n] ?\p{Lu}[\p{L}-]+(?: \p{Lu}[\p{L}-]+){0,2})\s*$/u.test(text), '문장이 대문자로 시작하고 마침표로 끝나나요?', 'Sentences start with a capital and end with punctuation');
    add(/[éèêàâçîôûùëï]/i.test(text), '악센트(é, è, ê, à, ç…)를 썼나요?', 'Accents (é, è, ê, à, ç…) are used');
    const used = MS.unitWords(text, u); add(used >= 3, '단원 단어 ' + used + '개 사용 (3개 이상)', used + ' unit words used (goal: 3)');
    return out;
  };
  MS.unitWords = (text, u) => { const plainT = ' ' + bare(' ' + text.trim() + ' ').replace(/'/g, ' '); return u.words.filter(w => { const b = bare(w.fr).split(/[ ']/).filter(x => x !== 'avoir').sort((a, z) => z.length - a.length)[0]; return plainT.includes(' ' + b.slice(0, Math.max(4, Math.min(5, b.length - 2)))); }).length; };
  const norm = s => s.toLowerCase().normalize('NFC').replace(/[’`´]/g, "'").replace(/\s*-\s*/g, '-').replace(/' +/g, "'").replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();
  const bare = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  Object.assign(MS, { L, two, seeded, shuffle, sentences, passage, count, norm, bare, unit: id => MS.units.find(u => u.id === id) });
})(typeof window === 'undefined' ? globalThis : window);
