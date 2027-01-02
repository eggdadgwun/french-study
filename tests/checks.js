/* 검사 내용. node 와 브라우저 어디서나 실행됨: runChecks(MS) → { errs, info } */
globalThis.runChecks = MS => {
  const errs = [], KO = /[가-힣]/, bad = (w, m) => errs.push(w + ' :: ' + m);
  const both = (o, w) => { if (!o || !o.ko || !o.en) return bad(w, '빈 글'); if (KO.test(o.en)) bad(w, '영어에 한글: ' + o.en); };
  const kor = (o, w) => { both(o, w); };
  const plain = (s, w) => { if (!s || KO.test(s) || / \/\/ | \| |'/.test(s)) bad(w, '프랑스어 글 이상: ' + s); };
  /* 동사 변화: 손으로 확인한 표준형 */
  const C = [['être', 'pres', 0, 'suis'], ['avoir', 'fut', 2, 'aura'], ['aller', 'subj', 0, 'aille'], ['aller', 'subj', 3, 'allions'], ['manger', 'pres', 3, 'mangeons'], ['manger', 'imp', 0, 'mangeais'], ['manger', 'imp', 3, 'mangions'], ['commencer', 'pres', 3, 'commençons'], ['commencer', 'imp', 2, 'commençait'], ['commencer', 'imp', 4, 'commenciez'], ['acheter', 'pres', 0, 'achète'], ['acheter', 'pres', 3, 'achetons'], ['acheter', 'fut', 0, 'achèterai'], ['protéger', 'pres', 5, 'protègent'], ['protéger', 'pres', 3, 'protégeons'], ['finir', 'pres', 5, 'finissent'], ['finir', 'subj', 1, 'finisses'], ['finir', 'imp', 0, 'finissais'], ['vendre', 'pres', 2, 'vend'], ['vendre', 'fut', 0, 'vendrai'], ['vendre', 'pc', 0, 'ai vendu'], ['étudier', 'imp', 3, 'étudiions'], ['étudier', 'subj', 4, 'étudiiez'], ['voir', 'fut', 0, 'verrai'], ['voir', 'subj', 3, 'voyions'], ['voir', 'subj', 5, 'voient'], ['prendre', 'subj', 2, 'prenne'], ['prendre', 'subj', 3, 'prenions'], ['faire', 'subj', 4, 'fassiez'], ['faire', 'imp', 3, 'faisions'], ['venir', 'cond', 1, 'viendrais'], ['boire', 'imp', 5, 'buvaient'], ['recevoir', 'subj', 0, 'reçoive'], ['devoir', 'pc', 2, 'a dû'], ['se lever', 'pres', 0, 'me lève'], ['se lever', 'pres', 4, 'vous levez'], ['se lever', 'fut', 2, 'se lèvera'], ['se lever', 'fp', 0, 'vais me lever'], ['s’amuser', 'pres', 1, 't’amuses'], ['s’habiller', 'pc', 5, 'se sont habillés'], ['se lever', 'impe', 1, 'lève-toi'], ['se lever', 'impe', 4, 'levez-vous'], ['écouter', 'impe', 1, 'écoute'], ['aller', 'impe', 1, 'va'], ['ouvrir', 'impe', 1, 'ouvre'], ['finir', 'impe', 1, 'finis'], ['être', 'impe', 4, 'soyez'], ['partir', 'pqp', 0, 'étais parti'], ['partir', 'condp', 3, 'serions partis'], ['finir', 'condp', 0, 'aurais fini'], ['arriver', 'futa', 2, 'sera arrivé'], ['venir', 'subjp', 1, 'sois venu'], ['lire', 'subjp', 5, 'aient lu'], ['connaître', 'imp', 0, 'connaissais'], ['écrire', 'subj', 0, 'écrive'], ['construire', 'imp', 2, 'construisait'], ['vivre', 'pc', 0, 'ai vécu'], ['convaincre', 'pres', 5, 'convainquent'], ['s’inscrire', 'futa', 0, 'me serai inscrit'], ['payer', 'pres', 0, 'paie'], ['payer', 'pres', 3, 'payons'], ['essayer', 'cond', 0, 'essaierais'], ['courir', 'fut', 0, 'courrai'], ['savoir', 'subj', 3, 'sachions'], ['vouloir', 'subj', 3, 'voulions'], ['naître', 'pc', 2, 'est né'], ['partager', 'imp', 5, 'partageaient']];
  C.forEach(([v, t, i, want]) => { let got; try { got = MS.conj(v, t, i)[0]; } catch (e) { got = String(e); } if (got !== want) bad('동사', [v, t, i].join(' ') + ': ' + got + ' ≠ ' + want); });
  if (MS.conj('aller', 'pc', 2, 1)[0] !== 'est allée' || MS.conj('aller', 'pc', 5, 1)[0] !== 'sont allées') bad('동사', '일치');
  [['manger', 'mangeant'], ['finir', 'finissant'], ['être', 'étant'], ['faire', 'faisant'], ['commencer', 'commençant']].forEach(([v, w]) => { if (MS.participant(v) !== w) bad('현재분사', v + ' ' + MS.participant(v)); });
  let hand = 0, made = 0, longest = 0; const four = (q, w) => { const s = q.choices.map(c => JSON.stringify(c)); if (s.length !== 4 || new Set(s).size !== 4) bad(w, '보기 이상: ' + JSON.stringify(q.q) + ' ' + s.join(' / ')); };
  if (MS.units.length !== 36) bad('전체', '단원 ' + MS.units.length);
  for (const u of MS.units) {
    both(u.title, u.id); both(u.focus, u.id); if (u.topics.length !== 3 || u.words.length !== 12 || u.gq.length !== 8 || u.qs.length !== 7) bad(u.id, '개수 ' + [u.topics.length, u.words.length, u.gq.length, u.qs.length]);
    u.topics.forEach(t => { both(t.h, u.id); if (!t.body.length || !t.ex.length) bad(u.id, '개념 비었음'); t.body.forEach(b => both(b, u.id)); t.ex.forEach(e => { plain(e.fr, u.id); kor(e.t, u.id); }); });
    ['read', 'listen'].forEach(k => { const p = MS.passages[u.id + '.' + k], n = u.qs.filter(q => q.pid === u.id + '.' + k).length; if (!p || n !== (k === 'read' ? 4 : 3)) return bad(u.id, '지문 문제 ' + k + ' ' + n); p.paras.forEach(x => x.s.forEach(s => plain(s, u.id))); if (k === 'listen' && p.paras.some(x => !x.name)) bad(u.id, '말하는 사람 없음'); });
    u.qs.concat(u.gq).forEach(q => { hand++; plain(q.q, u.id); q.choices.forEach(c => plain(c, u.id)); both(q.explain, u.id); four(q, u.id); if (q.choices.slice(1).every(c => c.length < q.choices[0].length)) longest++; });
    if (u.g === 7) { ['read', 'listen'].forEach(k => { const p = MS.passages[u.id + '.' + k]; if (!p.easy || p.words > 55) return bad(u.id, '쉬운 지문 아님 ' + k + ' ' + p.words); p.easy.forEach((e, i) => { both(e.t, u.id); if (!KO.test(e.t.ko) || !e.icon) bad(u.id, '문장 뜻'); p.paras[i].s.forEach(s => MS.glossed(s).forEach(([w, g]) => { if (g) both(g, u.id); else if (/\p{L}/u.test(w)) bad(u.id, '뜻 없는 단어: ' + w); })); }); }); u.qs.forEach(q => { both(q.qt, u.id); if (!KO.test(q.qt.ko)) bad(u.id, '질문 뜻'); }); }
    if (new Set(u.words.map(w => w.fr)).size !== 12 || new Set(u.words.map(w => w.t.ko)).size !== 12 || new Set(u.words.map(w => w.t.en)).size !== 12) bad(u.id, '단어 중복');
    if (!u.task || !u.speak) bad(u.id, '쓰기·말하기 없음'); else { both(u.task.q, u.id); both(u.speak, u.id); MS.check(u.model.join('\n'), u).filter(c => !c.ok).forEach(c => bad(u.id, '모범 글: ' + c.t.ko)); u.model.forEach(p => plain(p, u.id));
      ['ko', 'en'].forEach(l => { const mine = 'Mon texte à moi.', a = MS.aiPrompt({ course: 'FSF', unit: u, text: mine }, l); if (![mine, u.task.q[l], ...u.model, ...(u.task.ref ? [MS.passages[u.task.ref].title] : []), ...Object.values(MS.CATS).map(c => c[l]), ...Object.values(MS.CHART).map(c => c[l])].every(x => a.includes(x)) || /undefined|\[object/.test(a) || (l === 'en' && KO.test(a))) bad(u.id, 'AI 채점 글 ' + l); }); }
    for (const l of [1, 2, 3]) {
      const b = MS.bank(u, l); made += b.length; if (b.length !== 100) bad(u.id, '문제은행 ' + l + ': ' + b.length); if (new Set(b.map(q => q.id)).size !== b.length) bad(u.id, '번호 중복');
      b.forEach(q => { const w = u.id + ':' + l; if (!q.unit || q.answer === undefined) bad(w, '빈 문제'); both(q.explain, w); if (typeof q.q === 'string') plain(q.q, w); if (q.typed) { if (!q.typed.length || q.typed.some(x => !x)) bad(w, '답 없음'); } else four(q, w); if (/undefined|NaN|null/.test(JSON.stringify([q.q, q.choices, q.explain]))) bad(w, '글 깨짐 ' + JSON.stringify(q)); if (typeof q.q === 'string' && /\b(je|que|ne) [aeéêiouâ]/i.test(q.q.replace(/je \(j’\)/gi, ''))) bad(w, '줄임 빠짐: ' + q.q); if (MS.item(q.id) !== q && !MS.items[q.id]) bad(w, '번호로 못 찾음'); });
    }
  }
  /* 쓰기 1차 채점: 모범 글은 높게, 부족한 글은 낮게, 바른 프랑스어에서 틀렸다고 하지 않음 */
  const LVS = (t, u, own) => MS.grade(t, u, own).lv, low = (w, t, u, want) => { const g = LVS(t, u); if (Object.values(g).some(v => !want.includes(v))) bad('1차 채점', w + ' ' + JSON.stringify(g)); };
  for (const u of MS.units) {
    const m = u.model.join('\n'), r = MS.grade(m, u, true); if (Object.values(r.lv).some(v => v < 3 || v > 4)) bad(u.id, '모범 글 1차 채점 ' + JSON.stringify(r.lv)); r.need.forEach(x => { both(x.t, u.id); if (x.got < x.want) bad(u.id, '모범 글에서 못 찾음: ' + x.t.ko + ' ' + x.got + '/' + x.want); }); Object.values(r.why).flat().forEach(x => both(x.t, u.id));
    ['read', 'listen'].map(k => MS.passages[u.id + '.' + k].paras.map(p => p.s.join(' ')).join('\n')).concat(u.topics.flatMap(t => t.ex.map(e => e.fr)).join('\n')).forEach(t => MS.grade(t, u, true).why.K.forEach(x => { if (/^고칠 곳/.test(x.t.ko)) bad(u.id, '바른 글을 틀렸다고 함: ' + x.t.ko); }));
    low(u.id + ' 모범 글 베끼기', m, u, [0]);
  }
  { const u = MS.unit('g7u1'); low('빈 글', ' ', u, [0]); low('영어', 'My name is Leo and I am twelve. I like soccer because it is fun and I live in Ottawa with my family.', u, [6]); low('한국어', '저는 레오입니다. 축구를 좋아합니다.', u, [6]); low('되풀이', 'Je m’appelle Léo. J’aime le soccer. '.repeat(9), u, [1, 2, 6]);
    const k = MS.grade('Je appelle Léo. Je habite ici. Je manges une gâteau avec ma frère. Nous joue au parc.', u).why.K[2].t.ko; ['je appelle', 'je habite', 'je manges', 'ma frère', 'nous joue'].forEach(x => { if (!k.includes(x)) bad('1차 채점', '못 찾음 ' + x + ' / ' + k); }); }
  /* AI 채점: 보내는 글과 읽는 답 */
  if (MS.ai.conf.key || !MS.ai.conf.paste) bad('AI', '기본값은 복사·붙여넣기 켜짐, API 키 없음');
  { const u = MS.unit('g9u1'), A = MS.ai, b = A.body({ course: 'FSF1D', unit: u, text: 'Je suis Léo.' }, 'ko', 'claude-opus-5-6'), good = { K: { level: '3+', reason: 'r' }, T: { level: '4+', reason: 'r' }, C: { level: 'R', reason: 'r' }, A: { level: '0', reason: 'r' }, overall: 'o', strengths: ['s'], fixes: [{ before: 'a', after: 'b', why: 'c' }], next_step: 'n' };
    const res = (x, stop) => ({ stop_reason: stop || 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: typeof x === 'string' ? x : JSON.stringify(x) }] }), err = f => { try { f(); return ''; } catch (e) { return e.message; } };
    if (!b.messages[0].content.includes('Je suis Léo.') || /undefined|\[object/.test(JSON.stringify(b)) || 'temperature' in b) bad('AI', '보낼 글'); if (JSON.stringify(A.read(res(good)).lv) !== '{"K":3,"T":5,"C":6,"A":0}') bad('AI', '수준 ' + JSON.stringify(A.read(res(good)).lv));
    [[() => A.read(res('{"K":')), 'bad'], [() => A.read(res({ ...good, K: { level: '9', reason: '' } })), 'bad'], [() => A.read(res(good, 'refusal')), 'refused'], [() => A.read(res(good, 'max_tokens')), 'bad']].forEach(([f, w]) => { if (err(f) !== w) bad('AI', w + ' ≠ ' + err(f)); });
    [[401, '', 'key'], [400, 'Your credit balance is too low', 'money'], [429, 'rate', 'busy'], [529, '', 'busy'], [403, '', 'access']].forEach(([s, m, w]) => { const e = A.httpError(s, { error: { message: m } }); both(e.say, 'AI'); if (e.message !== w) bad('AI', s + ' ' + e.message); }); }
  /* OCDSB PR.584.CUR 부록 A 의 경계 */
  [[100, '4+'], [95, '4+'], [94, '4'], [87, '4'], [86, '4-'], [80, '4-'], [79, '3+'], [76, '3'], [72, '3-'], [69, '2+'], [66, '2'], [62, '2-'], [59, '1+'], [56, '1'], [52, '1-'], [50, '1-'], [49, 'R']].forEach(([p, w]) => { if (MS.levelOf(p, 7) !== w) bad('수준', p + ' ' + MS.levelOf(p, 7)); }); if (MS.levelOf(49, 9) !== '') bad('수준', '9학년 R');
  MS.LEVELS.forEach(l => { both(l[4], '수준'); const [a, b] = l[3].split('–').map(Number); if (l[2] * 100 < a || l[2] * 100 > (b || a)) bad('수준', l[1]); });
  const specs = [7, 8, 9, 10, 11, 12].flatMap(g => [{ type: 'mid', g }, { type: 'final', g }]).concat(MS.units.map(u => ({ type: 'unit', g: u.g, id: u.id })));
  for (const s of specs) {
    const w = MS.examCode(s), all = Array.from({ length: MS.FORMS[s.type] }, (_, n) => MS.examPaper({ ...s, n })), lang = all.map(p => p.parts[2].blocks[0].items.map(q => JSON.stringify(q.q) + (q.hint || '')));
    all.forEach((p, n) => { if (JSON.stringify(p) !== JSON.stringify(MS.examPaper({ ...s, n }))) bad(w, n + ' 매번 다름'); if (p.total !== { unit: 25, mid: 60, final: 80 }[s.type]) bad(w, '총점 ' + p.total); const st = { mc: {}, rate: { write: { K: 5, T: 5, C: 5, A: 5 }, speak: { K: 5, T: 5, C: 5, A: 5 } } }; p.parts.forEach((x, i) => (x.blocks || []).forEach((b, j) => { if (b.pid && all[0] && new Set(x.blocks.map(y => y.pid)).size !== x.blocks.length) bad(w, '같은 지문'); b.items.forEach((q, k) => { four(q, w); st.mc[i + '.' + j + '.' + k] = q.answer; }); })); const got = MS.examScore(p, st).reduce((a, v) => a + v[0], 0); if (got !== p.total) bad(w, '만점 ' + got); });
    const flat = lang.flat(); if (new Set(flat).size !== flat.length) bad(w, '회차끼리 같은 언어 문제 ' + (flat.length - new Set(flat).size)); MS.examPaper({ ...s, n: null });
  }
  /* 단어 카드: 외우는 법과 서로 다른 예문 셋, 예문마다 그 단어가 있음 */
  const base = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/^(le|la|les|un|une) |^l’|^(se|me|te|nous|vous) |^[smt]’/, '');
  /* 꼴이 크게 바뀌는 단어 */
  const ODD = { 'être d’accord': /accord/, 'avoir .*': /^(ai|as|a|ont|avons|avez) /, 'dernier': /derniere?/ };
  const seen = new Set();
  for (const u of MS.units) for (const c of MS.cards(u.g, u.id)) {
    seen.add(c.w); if (!c.tip) { bad(c.w, '외우는 법 없음'); continue; } both(c.tip, c.w); if (c.sex === '?') bad(c.w, '성별 모름');
    if (c.ex.length !== 3 || new Set(c.ex.map(e => e.text)).size !== 3) bad(c.w, '예문 ' + c.ex.length);
    c.ex.forEach(e => {
      plain(e.text, c.w); if (!KO.test(e.ko)) bad(c.w, '예문 뜻 없음'); if (e.parts.length < 3 || e.parts.length % 2 === 0) return bad(c.w, '표시 없음: ' + e.text);
      const got = base(e.parts.filter((_, i) => i % 2).join(' ')), odd = Object.keys(ODD).find(k => new RegExp('^' + k + '$').test(c.w)); if (odd ? !ODD[odd].test(got) : !got.includes(base(c.w).slice(0, 2))) bad(c.w, '예문에 단어 없음: ' + e.text);
      if (e.text.split(/\s+/).length > 16) bad(c.w, '예문이 김: ' + e.text);
    });
    ['mean', 'word', 'fill'].forEach(k => { const q = MS.cardQuiz(c, MS.cards(u.g), k); if (q.picks.length !== 4 || new Set(q.picks.map(p => p.t.ko)).size !== 4 || q.picks[q.answer].w !== c.w) bad(c.w, '카드 문제 ' + k); });
  }
  MS.cardWords().forEach(w => { if (!seen.has(w)) bad(w, '단원에 없는 카드'); }); [7, 8, 9, 10, 11, 12].forEach(g => { const n = MS.cards(g).filter(MS.spelling).length; if (n < 20) bad('G' + g, '글자 맞추기 단어 ' + n); });
  return { errs, info: '단원 ' + MS.units.length + ' · 지문 ' + Object.keys(MS.passages).length + ' · 직접 쓴 문제 ' + hand + ' · 문제은행 ' + made + ' · 단어 ' + MS.units.reduce((a, u) => a + u.words.length, 0) + ' · 정답이 가장 긴 문제 ' + Math.round(100 * longest / hand) + '%' };
};
/* 그림 레슨 검사 */
globalThis.runLearnChecks = MS => {
  const errs = [], KO = /[가-힣]/, bad = (w, m) => errs.push(w + ' :: ' + m), both = (o, w) => { if (!o || !KO.test(o.ko) || !o.en || KO.test(o.en)) bad(w, '두 말: ' + JSON.stringify(o)); };
  const tile = (b, w) => { if (b.list.length < 2) bad(w, '조각 부족'); if (!b.list.some(x => x.cut >= 0)) bad(w, '강조 없음'); b.list.forEach(x => { if (KO.test(x.fr) || !x.fr || !x.ko || !x.en || KO.test(x.en)) bad(w, '조각 ' + JSON.stringify(x)); }); if (/undefined|'| {2}|\*/.test(MS.tilesText(b))) bad(w, MS.tilesText(b)); };
  if (MS.starts.length !== 18) bad('첫걸음', '개수 ' + MS.starts.length);
  MS.starts.forEach(s => { both(s.title, s.id); s.tips.forEach(t => both(t, s.id)); if (!s.tips.length) bad(s.id, '말 없음'); s.builds.forEach(b => { tile(b, s.id); if (!KO.test(b.say)) bad(s.id, '소리 없음'); }); if (s.letters.length) { if (s.letters.map(x => x[0]).join('') !== 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' || s.letters.some(x => !KO.test(x[1]))) bad(s.id, '알파벳'); } else { if (s.words.length < 6) bad(s.id, '단어 ' + s.words.length); s.words.forEach(w => { if (!w.icon || KO.test(w.fr) || !KO.test(w.say)) bad(s.id, w.fr); both(w.t, s.id); }); ['icon', 'fr'].forEach(k => { if (new Set(s.words.map(w => w[k])).size !== s.words.length) bad(s.id, '겹침 ' + k); }); } });
  MS.units.forEach(u => {
    const m = MS.maps[u.id]; if (!m || m.length !== 3) bad(u.id, '마인드맵 줄 수'); else m.forEach((ks, i) => { if (ks.length > 4) bad(u.id, '마인드맵 핵심이 많음 ' + i); ks.forEach(k => { if (!k.ko || !k.en || KO.test(k.en) || /'/.test(k.ko + k.en) || k.ko.length > 75 || k.en.length > 90) bad(u.id, '마인드맵 ' + k.ko + ' / ' + k.en); }); });
    const e = MS.easy[u.id]; if (!e || e.topics.length !== 3) return bad(u.id, '레슨 수'); if (!e.titles || e.titles.length !== 3) bad(u.id, '쉬운 제목'); else e.titles.forEach(t => both(t, u.id)); e.topics.forEach((t, i) => { const w = u.id + '.' + i; both(t.tip, w); if (!t.icon) bad(w, '그림'); tile(t.tiles, w); const a = t.ask; if (!/___/.test(a.q) || KO.test(a.q) || a.good === a.bad) bad(w, '빈칸 ' + a.q); both(Object.assign({}, a.why, { ko: a.why.ko + '가' }), w); });
    if (u.words.some(w => !w.icon || /[A-Za-z가-힣]/.test(w.icon))) bad(u.id, '단어 그림'); [0, 6].forEach(n => { if (new Set(u.words.slice(n, n + 6).map(w => w.icon)).size !== 6) bad(u.id, '그림 겹침'); }); if (u.g < 9 && u.words.some(w => !KO.test(w.say || ''))) bad(u.id, '한글 소리');
  });
  MS.starts.map(s => s.id).concat(MS.units.flatMap(MS.lessonIds)).forEach(id => { const l = MS.lesson(id); if (!l || !l.steps.length) return bad(id, '레슨 없음'); l.steps.forEach(s => { if (s.opts && new Set(s.opts.map(x => JSON.stringify(x))).size !== s.opts.length) bad(id, '보기 겹침'); if (/pick|find/.test(s.k) && s.opts.length !== 3) bad(id, '보기 수'); }); });
  if (new Set(MS.STICKERS).size !== MS.starts.length + MS.units.length) bad('스티커', String(new Set(MS.STICKERS).size));
  return { errs, info: '첫걸음 ' + MS.starts.length + ' · 그림 레슨 ' + MS.units.length * 5 };
};
