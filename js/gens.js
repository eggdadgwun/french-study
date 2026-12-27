/* 문제 만들기 / question generators. 단원마다 초급·중급·상급 100문항 (같은 번호는 언제나 같은 문제) */
(function (G) {
  const MS = G.MS, L = MS.L, conj = MS.conj, vowel = MS.vowel, TN = MS.TENSES, sp = s => s.split(' ');
  const cap = s => s[0].toUpperCase() + s.slice(1), pickOf = (a, r) => a[Math.floor(r() * a.length)], uniq = a => [...new Set(a)];
  /* 문장의 주어: [인칭, 말, 여성] */
  const PRON = [[0, 'je'], [1, 'tu'], [2, 'il', 0], [2, 'elle', 1], [3, 'nous'], [4, 'vous'], [5, 'ils', 0], [5, 'elles', 1]];
  const NOUN = [[2, 'Léa', 1], [2, 'mon frère', 0], [5, 'mes parents', 0], [5, 'mes cousines', 1], [3, 'Léa et moi'], [4, 'Paul et toi'], [2, 'ma mère', 1], [5, 'Hugo et Paul', 0]];
  const FRAME = { pres: [''], fp: ['Ce soir, ', 'Demain, '], pc: ['Hier, ', 'La semaine dernière, '], imp: ['Avant, ', 'À cette époque, '], fut: ['L’an prochain, ', 'S’il fait beau demain, '], cond: ['Dans un monde idéal, ', 'S’il faisait beau, '], subj: ['Il faut que ', 'Il est important que '], pqp: ['Ce matin-là, '], condp: ['S’il avait fait beau, ', 'Sans ce problème, '], futa: ['Avant demain soir, '], subjp: ['Il est possible que '] };
  const DO = { ko: '알맞은 동사 형태를 고르세요', en: 'Choose the correct verb form' }, TYPE = { ko: '알맞은 동사 형태를 쓰세요', en: 'Type the correct verb form' };
  const make = (r, skill, ask, q, good, wrong, explain, more) => {
    const w = uniq(wrong.filter(x => x && x !== good)).slice(0, 3); if (w.length < 3) return null;
    return Object.assign({ skill, ask, q, choices: [good, ...w], answer: 0, explain }, more);
  };
  const RULE = {
    pres: L('현재형은 주어에 따라 어미가 바뀌어요.', 'In the present, the ending changes with the subject.'), fp: L('aller 현재형 + 동사원형', 'aller in the present + infinitive'), pc: L('avoir 또는 être 현재형 + 과거분사. être 동사는 주어에 성·수를 맞춰요.', 'avoir or être in the present + past participle. With être, the participle agrees with the subject.'),
    imp: L('nous 현재형에서 -ons를 떼고 -ais, -ais, -ait, -ions, -iez, -aient (être는 ét-)', 'Drop -ons from the present nous form; add -ais, -ais, -ait, -ions, -iez, -aient (être: ét-)'), fut: L('미래 어간(대개 동사원형) + -ai, -as, -a, -ons, -ez, -ont', 'Future stem (usually the infinitive) + -ai, -as, -a, -ons, -ez, -ont'), cond: L('미래 어간 + 반과거 어미(-ais, -ais, -ait, -ions, -iez, -aient)', 'Future stem + imperfect endings (-ais, -ais, -ait, -ions, -iez, -aient)'),
    subj: L('ils 현재형 어간 + -e, -es, -e, -ent. nous·vous는 반과거와 같은 꼴이에요 (불규칙은 외우기).', 'Present ils stem + -e, -es, -e, -ent; nous and vous match the imperfect (learn the irregular verbs).'), impe: L('명령법은 주어를 빼고 써요. -er 동사의 tu는 -s가 없어요.', 'The imperative has no subject. -er verbs drop the -s with tu.'), pqp: L('avoir 또는 être 반과거 + 과거분사', 'avoir or être in the imperfect + past participle'), condp: L('avoir 또는 être 조건법 + 과거분사', 'avoir or être in the conditional + past participle'), futa: L('avoir 또는 être 미래형 + 과거분사', 'avoir or être in the future + past participle'), subjp: L('avoir 또는 être 접속법 + 과거분사', 'avoir or être in the subjunctive + past participle')
  };
  const COMPOUND = { pc: 1, pqp: 1, condp: 1, futa: 1, subjp: 1 }, tail = v => ' ' + MS.TAIL[v];
  const subject = (r, lvl, t) => (t === 'impe' ? pickOf([[1, 'tu'], [3, 'nous'], [4, 'vous']], r) : pickOf(lvl === 1 ? PRON : PRON.concat(NOUN), r));
  const start = (t, s, form, r) => {
    const f = pickOf(FRAME[t], r); let w = s[1]; if (w === 'je' && vowel(form)) w = 'je (j’)';
    return /que $/.test(f) ? (vowel(w) ? f.slice(0, -2) + '’' : f) + w : cap(f + w);
  };
  const others = (v, t, s, good, lvl, r) => {
    const per = MS.shuffle([0, 1, 2, 3, 4, 5].filter(i => i !== s[0] && (t !== 'impe' || i === 1 || i > 2)).map(i => conj(v, t, i)[0]).filter(Boolean), r), diff = MS.shuffle(['pres', 'imp', 'fut', 'cond', 'pc'].filter(x => x !== t), r).map(x => conj(v, x, s[0], s[2])[0]), out = [];
    if (t === 'impe') { const p = conj(v, 'pres', s[0])[0], b = conj(v, 'imp', s[0])[0]; return per.filter(x => !good.includes(x)).concat([p, b, v]).filter(x => !good.includes(x)); }
    if (COMPOUND[t] && lvl > 1) { const x = conj(v, t, s[0], s[2])[0], er = conj('être', { pc: 'pres', pqp: 'imp', condp: 'cond', futa: 'fut', subjp: 'subj' }[t], s[0])[0], av = conj('avoir', { pc: 'pres', pqp: 'imp', condp: 'cond', futa: 'fut', subjp: 'subj' }[t], s[0])[0], p = MS.participe(MS.verbBase(v)); if (!MS.isRefl(v)) out.push(x.startsWith(av + ' ') ? er + ' ' + p : av + ' ' + p); }
    if (lvl > 1) out.push(diff[0], per[0], diff[1]);
    return out.concat(per, diff).filter(x => !good.includes(x));
  };
  const specs = u => u.gens.filter(g => g.startsWith('conj ')).flatMap(g => g.slice(5).split(' ').flatMap(x => { const [t, vs] = x.split(':'); return vs.replace(/_/g, ' ').split(',').map(v => [t, v]); }));
  const conjItem = (u, lvl, r) => {
    const [t, v] = pickOf(u.specs, r), s = subject(r, lvl, t), good = conj(v, t, s[0], s[2]);
    const q = t === 'impe' ? '(' + s[1] + ') ___' + tail(v) + ' !' : start(t, s, good[0], r) + ' ___' + tail(v) + '.', name = TN[t];
    const more = { hint: v + ' · ' + name[0] }, full = good[0] + ' — ', ex = L(full + RULE[t].ko, full + RULE[t].en);
    if (lvl === 3) return { skill: 2, ask: TYPE, q, typed: good, answer: 0, choices: [good[0]], explain: ex, hint: more.hint };
    return make(r, 2, DO, q, good[0], others(v, t, s, good, lvl, r), ex, more);
  };
  const say = (s, form) => (s[1] === 'je' && vowel(form) ? 'J’' : cap(s[1]) + ' ');
  const negItem = (u, lvl, r) => {
    /* pouvoir·vouloir·devoir 는 뒤의 동사원형을 부정해도 맞는 문장이라 뺌 */
    const [t, v] = pickOf(u.specs.filter(x => !/^(impe|subj|subjp)$/.test(x[0]) && !/^(pouvoir|vouloir|devoir)$/.test(x[1])), r) || []; if (!t) return null;
    const s = subject(r, lvl, t), f = conj(v, t, s[0], s[2])[0], w = pickOf(['pas', 'jamais', 'plus'], r), tl = tail(v), ne = (vowel(f) ? 'n’' : 'ne ');
    const parts = f.split(' '), hinge = COMPOUND[t] || t === 'fp', refl = /^(me|te|se|nous|vous)$/.test(parts[0]) && MS.isRefl(v) ? 2 : 1, a = parts.slice(0, refl).join(' '), b = parts.slice(refl).join(' ');
    const S = cap(s[1]) + ' ', good = S + ne + (hinge ? a + ' ' + w + ' ' + b : f + ' ' + w) + tl + '.';
    return make(r, 2, L('부정문으로 바꾸세요', 'Make the sentence negative'), say(s, f) + f + tl + '.', good, [S + 'ne ' + w + ' ' + f + tl + '.', say(s, f) + f + ' ne ' + w + tl + '.', hinge ? S + ne + f + ' ' + w + tl + '.' : S + ne + f + tl + ' ' + w + '.', say(s, f) + (hinge ? a + ' ' + w + ' ne ' + b : w + ' ' + f) + tl + '.'], L('ne와 ' + w + '가 활용한 동사(조동사)를 감싸요: ne + 동사 + ' + w, 'ne and ' + w + ' go around the conjugated verb (or helping verb): ne + verb + ' + w), { hint: 'ne … ' + w });
  };
  const tenseItem = (u, lvl, r) => {
    const [t, v] = pickOf(u.specs.filter(x => !/^(impe|subj|subjp)$/.test(x[0])), r) || []; if (!t) return null;
    const s = subject(r, lvl, t), f = conj(v, t, s[0], s[2])[0], pool = uniq(u.specs.map(x => x[0]).filter(x => !/^(impe|subj|subjp)$/.test(x)).concat('pres', 'pc', 'imp', 'fut', 'fp')).filter(x => x !== t && !conj(v, x, s[0], s[2]).includes(f));
    return make(r, 2, L('밑줄 친 동사의 시제는?', 'What tense is the verb?'), say(s, f) + '« ' + f + ' »' + tail(v) + '.', TN[t][0], MS.shuffle(pool, r).map(x => TN[x][0]), L(TN[t][0] + ' (' + TN[t][1] + '): ' + RULE[t].ko, TN[t][0] + ' (' + TN[t][2] + '): ' + RULE[t].en));
  };
  const vocItem = (u, lvl, r) => {
    const w = pickOf(u.words, r), rest = MS.shuffle(u.words.filter(x => x !== w), r), ex = L(w.fr + ' = ' + w.t.ko, w.fr + ' = ' + w.t.en);
    if (lvl === 3) return { skill: 3, ask: L('프랑스어로 쓰세요', 'Type it in French'), q: w.t, typed: [w.fr, w.fr.replace(/^(les |le |la |l’|un |une |des )/, '')], choices: [w.fr], answer: 0, explain: ex };
    return r() < 0.5 ? { skill: 3, ask: L('뜻을 고르세요', 'Choose the meaning'), q: w.fr, choices: [w.t, ...rest.slice(0, 3).map(x => x.t)], answer: 0, explain: ex } : { skill: 3, ask: L('프랑스어를 고르세요', 'Choose the French'), q: w.t, choices: [w.fr, ...rest.slice(0, 3).map(x => x.fr)], answer: 0, explain: ex };
  };
  /* 표로 만드는 문법 문제 */
  const THINGS = [['maison', 'f'], ['chat', 'm'], ['chambre', 'f'], ['jardin', 'm'], ['robe', 'f'], ['livre', 'm'], ['chaises', 'fp'], ['murs', 'mp'], ['fleurs', 'fp'], ['rues', 'fp'], ['parc', 'm'], ['portes', 'fp'], ['arbres', 'mp'], ['ville', 'f']];
  const ADJ = ['petit petite petits petites', 'grand grande grands grandes', 'vert verte verts vertes', 'beau belle beaux belles', 'nouveau nouvelle nouveaux nouvelles', 'blanc blanche blancs blanches', 'joli jolie jolis jolies', 'original originale originaux originales', 'intéressant intéressante intéressants intéressantes'].map(sp);
  const FOOD = [['pain', 'm'], ['riz', 'm'], ['fromage', 'm'], ['poulet', 'm'], ['confiture', 'f'], ['salade', 'f'], ['viande', 'f'], ['soupe', 'f'], ['ail', 'v'], ['huile', 'v'], ['légumes', 'p'], ['fruits', 'p'], ['crêpes', 'p'], ['œufs', 'pv']];
  const OWN = [['frère', 'm'], ['cousin', 'm'], ['chien', 'm'], ['sœur', 'f'], ['mère', 'f'], ['chambre', 'f'], ['école', 'fv'], ['amie', 'fv'], ['équipe', 'fv'], ['parents', 'p'], ['cousines', 'p'], ['amis', 'p']];
  const OWNER = [['je', 'mon ma mes'], ['tu', 'ton ta tes'], ['elle', 'son sa ses'], ['nous', 'notre notre nos'], ['vous', 'votre votre vos'], ['ils', 'leur leur leurs']];
  const PLACE = { au: 'Canada Québec Sénégal Maroc Mali Cameroun Vietnam Cambodge Liban Japon Mexique Portugal Bénin Togo', en: 'France Belgique Suisse Algérie Tunisie Italie Espagne Guinée Louisiane Ontario Guyane Alberta', aux: 'États-Unis Pays-Bas Antilles', 'à': 'Ottawa Paris Dakar Montréal Bruxelles Genève Québec-Ville Port-au-Prince' };
  const COD = [['regarder', 'la télé', 'la'], ['lire', 'le journal', 'le'], ['faire', 'les devoirs', 'les'], ['finir', 'le projet', 'le'], ['vendre', 'la voiture', 'la'], ['choisir', 'les couleurs', 'les'], ['voir', 'la montagne', 'la'], ['prendre', 'le train', 'le'], ['mettre', 'les bottes', 'les'], ['aimer', 'la chanson', 'la'], ['écouter', 'le professeur', 'le'], ['attendre', 'les invités', 'les'], ['inviter', 'Julie', 'la']];
  const COI = [['parler', 'à Marc', 'lui'], ['parler', 'à mes parents', 'leur'], ['écrire', 'à Julie', 'lui'], ['écrire', 'aux voisins', 'leur'], ['répondre', 'au professeur', 'lui'], ['répondre', 'aux élèves', 'leur'], ['obéir', 'à sa mère', 'lui'], ['téléphoner', 'à mes amis', 'leur'], ['téléphoner', 'à Sophie', 'lui']];
  const YEN = [['aller', 'à la plage', 'y'], ['aller', 'en France', 'y'], ['penser', 'à l’avenir', 'y'], ['participer', 'au concours', 'y'], ['habiter', 'à Dakar', 'y'], ['répondre', 'à la question', 'y'], ['manger', 'du pain', 'en'], ['boire', 'de l’eau', 'en'], ['parler', 'de ce film', 'en'], ['acheter', 'des pommes', 'en'], ['revenir', 'de Montréal', 'en'], ['prendre', 'du riz', 'en']];
  const replace = data => (u, lvl, r) => {
    const [v, obj, p] = pickOf(data, r), s = subject(r, 2, 'pres'); if (obj.includes(s[1])) return null;
    const f = conj(v, 'pres', s[0])[0], S = cap(s[1]) + ' ';
    const put = x => { const y = /^(le|la)$/.test(x) && vowel(f) ? 'l’' : x + ' '; return (s[1] === 'je' && /^(y|en) /.test(y) ? 'J’' : S) + y + f + '.'; }, all = { le: ['les', 'lui'], la: ['les', 'lui'], les: ['leur', 'la'], lui: ['leur', 'le'], leur: ['lui', 'les'], y: ['en', 'lui'], en: ['y', 'les'] }[p];
    return make(r, 2, L('밑줄 친 말을 대명사로 바꾸세요', 'Replace the marked words with a pronoun'), say(s, f) + f + ' « ' + obj + ' ».', put(p), [say(s, f) + f + ' ' + p + '.', put(all[0]), put(all[1])], L(obj + ' → ' + p + '. 대명사는 활용한 동사 바로 앞에 와요.', obj + ' → ' + p + '. The pronoun goes right before the conjugated verb.'));
  };
  const FILL = L('빈칸에 알맞은 말은?', 'Fill in the blank');
  const TABLE = {
    adj: (u, lvl, r) => { const [n, g] = pickOf(THINGS, r), a = pickOf(ADJ, r), i = (g[0] === 'f' ? 1 : 0) + (g[1] ? 2 : 0); return make(r, 2, FILL, (g[1] ? 'Les ' : g[0] === 'f' ? 'La ' : 'Le ') + n + (g[1] ? ' sont' : ' est') + ' ___.', a[i], a, L(n + ': ' + (g[0] === 'f' ? '여성' : '남성') + (g[1] ? ' 복수' : ' 단수') + ' → ' + a[i], n + ': ' + (g[0] === 'f' ? 'feminine ' : 'masculine ') + (g[1] ? 'plural' : 'singular') + ' → ' + a[i]), { hint: a[0] }); },
    art: (u, lvl, r) => { const [n, g] = pickOf(FOOD, r), k = Math.floor(r() * 3), v = /v/.test(g), good = k ? (v ? 'd’' : 'de') : g[0] === 'p' ? 'des' : v ? 'de l’' : g === 'f' ? 'de la' : 'du', s = [['Je mange', 'Je ne mange pas', 'Je mange beaucoup'], ['Nous achetons', 'Nous n’achetons pas', 'Nous achetons un peu'], ['Elle veut', 'Elle ne veut jamais', 'Elle veut plus']][Math.floor(r() * 3)][k]; if (k === 2 && s === 'Elle veut plus') return null; if (k === 2 && /un peu/.test(s) && g[0] === 'p') return null; return make(r, 2, FILL, s + ' ___ ' + n + '.', good, MS.shuffle(['du', 'de la', 'des', v ? 'de l’' : 'de', 'd’'], r), k ? L('부정문과 수량 표현 뒤에는 de(d’)만 써요.', 'After a negative or a quantity expression, use only de (d’).') : L('정해지지 않은 양: 남성 du, 여성 de la, 모음 앞 de l’, 복수 des', 'An unspecified amount: du (masc.), de la (fem.), de l’ (before a vowel), des (plural)')); },
    poss: (u, lvl, r) => { const [n, g] = pickOf(OWN, r), [o, fs] = pickOf(OWNER, r), f = sp(fs), good = g === 'p' ? f[2] : g === 'f' ? f[1] : f[0], S = { je: 'J’aime', tu: 'Tu aimes', elle: 'Elle aime', nous: 'Nous aimons', vous: 'Vous aimez', ils: 'Ils aiment' }[o]; return make(r, 2, FILL, S + ' ___ ' + n + '.', good, [...f, ...MS.shuffle(['mon', 'ta', 'ses', 'notre', 'leurs', 'vos'].filter(x => !f.includes(x)), r)], L(o + ' → ' + f.join(', ') + (g === 'fv' && f[0] !== f[1] ? '. 모음으로 시작하는 여성 명사 앞에는 ' + f[0] + '을 써요.' : ''), o + ' → ' + f.join(', ') + (g === 'fv' && f[0] !== f[1] ? '. Before a feminine noun that starts with a vowel, use ' + f[0] + '.' : '')), { hint: o }); },
    pays: (u, lvl, r) => { const k = pickOf(['au', 'en', 'aux', 'à', 'au', 'en'], r), n = pickOf(sp(PLACE[k]), r), name = n === 'Québec-Ville' ? 'Lyon' : n, v = pickOf(['J’habite', 'Nous allons', 'Elle travaille'], r); return make(r, 2, FILL, v + ' ___ ' + name + '.', k, ['au', 'en', 'aux', 'à'], L('여성 나라·모음으로 시작하는 나라 en, 남성 나라 au, 복수 aux, 도시와 일부 섬 à', 'en for feminine places or those starting with a vowel; au for masculine; aux for plural; à for cities and some islands')); },
    comp: (u, lvl, r) => { const [a, b] = pickOf([['Léa', 'f'], ['Paul', 'm'], ['Ma sœur', 'f'], ['Le train', 'm'], ['Cette ville', 'f']], r), x = pickOf([['grand', 'grande'], ['rapide', 'rapide'], ['calme', 'calme'], ['intéressant', 'intéressante'], ['important', 'importante'], ['célèbre', 'célèbre'], ['moderne', 'moderne'], ['agréable', 'agréable']], r)[b === 'f' ? 1 : 0], k = pickOf([['+', 'plus'], ['−', 'moins'], ['=', 'aussi']], r); return make(r, 2, L('비교하는 말을 고르세요 (' + k[0] + ')', 'Complete the comparison (' + k[0] + ')'), a + ' est ___ ' + x + ' ___ les autres. (' + k[0] + ')', k[1] + ' … que', ['plus … que', 'moins … que', 'aussi … que', k[1] + ' … de', 'autant … que'], L('plus … que(더), moins … que(덜), aussi … que(똑같이)', 'plus … que (more), moins … que (less), aussi … que (as … as)')); },
    cod: replace(COD), coi: replace(COI), yen: replace(YEN),
    ger: (u, lvl, r) => { const v = pickOf(Object.keys(MS.TAIL).filter(x => !MS.isRefl(x) && !/^(pouvoir|vouloir|devoir|être|avoir)$/.test(x)), r), f = MS.participant(v), S = pickOf(['On apprend beaucoup', 'Il réfléchit', 'Elle sourit'], r); return make(r, 2, FILL, S + ' en ___' + tail(v) + '.', f, [v, conj(v, 'pres', 2)[0], MS.participe(v), conj(v, 'pres', 3)[0]], L('en + 현재분사(nous 현재형 어간 + -ant): ~하면서', 'en + present participle (present nous stem + -ant): while / by doing'), { hint: v }); },
    infp: (u, lvl, r) => { const v = pickOf(Object.keys(MS.TAIL).filter(x => !MS.isRefl(x) && !/^(pouvoir|vouloir|devoir|être|avoir|savoir|croire|aimer|connaître|habiter|vivre)$/.test(x)), r), e = conj(v, 'pc', 2, 0)[0].startsWith('est '), p = MS.participe(v), good = (e ? 'être ' : 'avoir ') + p; return make(r, 2, FILL, 'Après ___' + tail(v) + ', il a souri.', good, [(e ? 'avoir ' : 'être ') + p, v, e ? 'étant ' + p : 'ayant ' + p], L('après + 부정사 과거(avoir/être + 과거분사): ~한 뒤에', 'après + past infinitive (avoir/être + past participle): after doing'), { hint: v }); }
  };
  MS.GENS = TABLE;
  const cache = {}, sig = q => q.ask.ko + '|' + (typeof q.q === 'string' ? q.q : q.q.ko) + '|' + (q.hint || '');
  /* 단원 × 단계마다 100문항 */
  MS.bank = (u, lvl) => {
    const key = u.id + ':b' + lvl; if (cache[key]) return cache[key];
    u.specs = u.specs || specs(u);
    const r = MS.seeded(key), seen = new Set(), out = [], tables = u.gens.filter(g => TABLE[g]).map(g => TABLE[g]);
    if (lvl === 2) u.gq.forEach(q => { seen.add(sig(Object.assign({ ask: FILL }, q))); out.push(Object.assign({}, q)); });
    for (let n = 0; n < 9000 && out.length < 100; n++) {
      const x = r(); let q;
      if (lvl === 1) q = tables.length && x < 0.3 ? pickOf(tables, r)(u, 1, r) : x < 0.55 ? vocItem(u, 1, r) : conjItem(u, 1, r);
      else if (lvl === 2) q = tables.length && x < 0.35 ? pickOf(tables, r)(u, 2, r) : x < 0.52 ? negItem(u, 2, r) : conjItem(u, 2, r);
      else q = x < 0.15 ? vocItem(u, 3, r) : x < 0.3 ? tenseItem(u, 3, r) : conjItem(u, 3, r);
      if (!q || seen.has(sig(q))) continue; seen.add(sig(q)); out.push(q);
    }
    return (cache[key] = MS.shuffle(out, r).map((q, i) => Object.assign(q, { id: key + '.' + i, unit: u.id })));
  };
  /* 번호로 문제 찾기 (오답노트) */
  MS.item = id => { if (MS.items[id]) return MS.items[id]; const m = /^(\w+):b([123])\.(\d+)$/.exec(id), u = m && MS.unit(m[1]); return u ? MS.bank(u, +m[2])[+m[3]] : null; };
  /* 보기를 섞어 내기 */
  MS.dealt = (q, r = Math.random) => { if (q.typed) return Object.assign({}, q); const o = MS.shuffle(q.choices.map((_, i) => i), r); return Object.assign({}, q, { choices: o.map(i => q.choices[i]), answer: o.indexOf(q.answer) }); };
  /* 비슷한 문제: 같은 단원·같은 단계에서 같은 힘을 쓰는 다른 문제 */
  MS.similar = (q, n = 3) => { const m = /:b([123])/.exec(q.id), u = MS.unit(q.unit), pool = (q.pid ? u.qs.filter(x => x.pid === q.pid) : MS.bank(u, m ? +m[1] : 2)).filter(x => x.id !== q.id && x.skill === q.skill), near = pool.filter(x => q.hint && x.hint === q.hint); return MS.shuffle(near).concat(MS.shuffle(pool.filter(x => !near.includes(x)))).slice(0, n); };
})(typeof window === 'undefined' ? globalThis : window);
