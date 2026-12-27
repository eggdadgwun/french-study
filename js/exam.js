/* 학교 시험지: 단원 시험, 중간고사, 기말고사. 듣기·읽기·언어·쓰기·말하기 (온타리오 FSL 네 영역 + 언어 지식)
   이 앱이 정한 연습 형식이며 OCDSB 공식 시험이 아님 */
(function (G) {
  const MS = G.MS, L = MS.L;
  const PLAN = {
    unit: { listen: 1, read: 1, lang: 8, write: 10, topics: 1, speak: 0, minutes: [40, 40, 45] },
    mid: { listen: 2, read: 2, lang: 16, write: 20, topics: 2, speak: 10, minutes: [70, 75, 90] },
    final: { listen: 3, read: 3, lang: 24, write: 25, topics: 3, speak: 10, minutes: [90, 120, 120] }
  };
  MS.FORMS = { unit: 2, mid: 10, final: 10 };
  MS.CATS = { K: L('지식과 이해', 'Knowledge and Understanding'), T: L('사고', 'Thinking'), C: L('의사소통', 'Communication'), A: L('적용', 'Application') };
  MS.RUBRIC = { K: L('배운 단어와 문법을 알맞게 썼다', 'Uses the vocabulary and grammar studied'), T: L('생각을 순서 있게 계획하고 까닭과 예를 들었다', 'Plans and orders ideas, with reasons and examples'), C: L('뜻이 분명하고 읽는(듣는) 사람에게 맞는 말투를 썼다', 'Is clear and suits the audience'), A: L('배운 것을 새로운 상황, 내 경험, 프랑스어권 문화와 이었다', 'Applies learning to new contexts, experience and French-speaking cultures') };
  MS.SHARE = [0, 0.55, 0.65, 0.75, 1];
  MS.examUnits = s => (s.type === 'unit' ? [MS.unit(s.id)] : MS.units.filter(u => u.g === s.g).slice(0, s.type === 'mid' ? 3 : 6));
  MS.examCode = s => s.type + '|' + (s.id || 'g' + s.g);
  /* spec: { type, g, id, n } n 이 null 이면 랜덤 */
  MS.examPaper = s => {
    const p = PLAN[s.type], us = MS.examUnits(s), code = MS.examCode(s), rnd = s.n === null || s.n === undefined, r = rnd ? Math.random : MS.seeded(code + '|' + s.n), n = rnd ? Math.floor(Math.random() * 10) : s.n;
    const turn = (off, k) => Array.from({ length: k }, (_, i) => us[(n + off + i * (us.length > 3 ? 2 : 1)) % us.length]);
    /* 회차마다 다른 문제: 섞은 목록을 차례로 잘라 씀 */
    const per = Math.ceil(p.lang / us.length), seen = new Set(), lang = us.flatMap(u => { const all = u.gq.concat(MS.bank(u, 1), MS.bank(u, 2)).filter(q => { const k = JSON.stringify(q.q) + (q.hint || ''); if (q.typed || seen.has(k)) return false; seen.add(k); return true; }), pool = MS.shuffle(all, rnd ? Math.random : MS.seeded(code + u.id)); return Array.from({ length: per }, (_, i) => pool[((rnd ? 0 : n) * per + i) % pool.length]); });
    const block = (kind, u) => ({ pid: u.id + '.' + kind, items: u.qs.filter(q => q.pid === u.id + '.' + kind).map(q => MS.dealt(q, r)) });
    const parts = [
      { kind: 'listen', name: 'Écoute', blocks: turn(0, p.listen).map(u => block('listen', u)) },
      { kind: 'read', name: 'Lecture', blocks: turn(1, p.read).map(u => block('read', u)) },
      { kind: 'lang', name: 'Langue', blocks: [{ items: MS.shuffle(lang, r).slice(0, p.lang).map(q => MS.dealt(q, r)) }] },
      { kind: 'write', name: 'Écriture', marks: p.write, topics: turn(2, p.topics).map(u => ({ id: u.id, q: u.task.q, min: u.task.min, model: u.model })) }
    ];
    if (p.speak) parts.push({ kind: 'speak', name: 'Production orale', marks: p.speak, topics: turn(3, 1).map(u => ({ id: u.id, q: u.speak })) });
    return { minutes: p.minutes[s.g <= 8 ? 0 : s.g <= 10 ? 1 : 2], parts, total: parts.reduce((a, x) => a + (x.marks || x.blocks.reduce((b, y) => b + y.items.length, 0)), 0) };
  };
  /* st: { mc: {'부.묶음.문제': 고른 보기}, rate: {write: {K: 0~4}, speak: {...}} } */
  MS.examScore = (p, st) => p.parts.map((x, i) => {
    if (x.marks) { const r = (st.rate || {})[x.kind] || {}; return [Math.round(Object.keys(MS.CATS).reduce((a, c) => a + MS.SHARE[r[c] || 0] * x.marks / 4, 0) * 10) / 10, x.marks]; }
    let got = 0, all = 0; x.blocks.forEach((b, j) => b.items.forEach((q, k) => { all++; if (st.mc[i + '.' + j + '.' + k] === q.answer) got++; })); return [got, all];
  });
  MS.level4 = v => (v >= 80 ? 4 : v >= 70 ? 3 : v >= 60 ? 2 : v >= 50 ? 1 : 0);
})(typeof window === 'undefined' ? globalThis : window);
