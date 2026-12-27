/* 동사 변화 엔진 / conjugation engine
   MS.conj(동사, 시제, 인칭 0~5, 여성?) → 맞는 형태 목록 (첫째가 대표형) */
(function (G) {
  const MS = G.MS, sp = s => s.split(' ');
  /* 불규칙: 현재 6형 | 과거분사 | 미래 어간 | 접속법 6형(생략하면 규칙) | 현재분사(생략하면 규칙) */
  const IRR = {
    'être': ['suis es est sommes êtes sont', 'été', 'ser', 'sois sois soit soyons soyez soient', 'étant'],
    'avoir': ['ai as a avons avez ont', 'eu', 'aur', 'aie aies ait ayons ayez aient', 'ayant'],
    'aller': ['vais vas va allons allez vont', 'allé', 'ir', 'aille ailles aille allions alliez aillent'],
    'faire': ['fais fais fait faisons faites font', 'fait', 'fer', 'fasse fasses fasse fassions fassiez fassent'],
    'pouvoir': ['peux peux peut pouvons pouvez peuvent', 'pu', 'pourr', 'puisse puisses puisse puissions puissiez puissent'],
    'vouloir': ['veux veux veut voulons voulez veulent', 'voulu', 'voudr', 'veuille veuilles veuille voulions vouliez veuillent'],
    'devoir': ['dois dois doit devons devez doivent', 'dû', 'devr'], 'savoir': ['sais sais sait savons savez savent', 'su', 'saur', 'sache saches sache sachions sachiez sachent', 'sachant'],
    'venir': ['viens viens vient venons venez viennent', 'venu', 'viendr'], 'revenir': ['reviens reviens revient revenons revenez reviennent', 'revenu', 'reviendr'], 'devenir': ['deviens deviens devient devenons devenez deviennent', 'devenu', 'deviendr'], 'tenir': ['tiens tiens tient tenons tenez tiennent', 'tenu', 'tiendr'],
    'prendre': ['prends prends prend prenons prenez prennent', 'pris', 'prendr'], 'apprendre': ['apprends apprends apprend apprenons apprenez apprennent', 'appris', 'apprendr'], 'comprendre': ['comprends comprends comprend comprenons comprenez comprennent', 'compris', 'comprendr'],
    'mettre': ['mets mets met mettons mettez mettent', 'mis', 'mettr'], 'dire': ['dis dis dit disons dites disent', 'dit', 'dir'], 'lire': ['lis lis lit lisons lisez lisent', 'lu', 'lir'], 'écrire': ['écris écris écrit écrivons écrivez écrivent', 'écrit', 'écrir'],
    'voir': ['vois vois voit voyons voyez voient', 'vu', 'verr'], 'croire': ['crois crois croit croyons croyez croient', 'cru', 'croir'], 'boire': ['bois bois boit buvons buvez boivent', 'bu', 'boir'], 'recevoir': ['reçois reçois reçoit recevons recevez reçoivent', 'reçu', 'recevr'],
    'partir': ['pars pars part partons partez partent', 'parti', 'partir'], 'sortir': ['sors sors sort sortons sortez sortent', 'sorti', 'sortir'], 'dormir': ['dors dors dort dormons dormez dorment', 'dormi', 'dormir'], 'courir': ['cours cours court courons courez courent', 'couru', 'courr'],
    'ouvrir': ['ouvre ouvres ouvre ouvrons ouvrez ouvrent', 'ouvert', 'ouvrir'], 'offrir': ['offre offres offre offrons offrez offrent', 'offert', 'offrir'], 'connaître': ['connais connais connaît connaissons connaissez connaissent', 'connu', 'connaîtr'],
    'suivre': ['suis suis suit suivons suivez suivent', 'suivi', 'suivr'], 'vivre': ['vis vis vit vivons vivez vivent', 'vécu', 'vivr'], 'conduire': ['conduis conduis conduit conduisons conduisez conduisent', 'conduit', 'conduir'], 'construire': ['construis construis construit construisons construisez construisent', 'construit', 'construir']
  };
  /* 동사 뒤에 올 말 */
  const TAIL = MS.TAIL = {
    parler: 'à Marie', aimer: 'le hockey', habiter: 'à Ottawa', jouer: 'au soccer', regarder: 'la télé', 'écouter': 'la radio', manger: 'à la cafétéria', commencer: 'les devoirs', travailler: 'à la bibliothèque', 'étudier': 'le français', visiter: 'le musée', acheter: 'les billets', trouver: 'la réponse', aider: 'les voisins', chanter: 'dans la chorale', danser: 'à la fête', voyager: 'au Québec', rencontrer: 'les élèves', partager: 'le repas', inviter: 'les voisins', 'protéger': 'la forêt', utiliser: 'le dictionnaire', gagner: 'le match', 'préparer': 'le souper', 'participer': 'au concours', recycler: 'le papier', cultiver: 'la terre', refuser: 'cette offre', marcher: 'dans le parc', demander: 'le prix', expliquer: 'la règle', changer: 'les choses', 'créer': 'l’affiche', organiser: 'la fête', 'présenter': 'le projet',
    finir: 'le projet', choisir: 'le bon livre', 'réussir': 'à l’examen', grandir: 'à Sudbury', 'réfléchir': 'à la question', 'réagir': 'à la nouvelle', 'établir': 'les règles', remplir: 'le formulaire',
    payer: 'les billets', vendre: 'le vélo', attendre: 'l’autobus', 'répondre': 'à la question', perdre: 'les clés', entendre: 'la musique', 'défendre': 'cette idée',
    'être': 'en retard', avoir: 'raison', faire: 'la cuisine', pouvoir: 'aider', vouloir: 'comprendre', devoir: 'partir', savoir: 'la vérité', prendre: 'le train', apprendre: 'la chanson', comprendre: 'le texte', mettre: 'la table', dire: 'la vérité', lire: 'le journal', 'écrire': 'à Paul', voir: 'le problème', croire: 'cette histoire', boire: 'le jus', recevoir: 'le message', dormir: 'dans la tente', courir: 'dans le parc', ouvrir: 'la porte', offrir: 'le cadeau', 'connaître': 'la région', suivre: 'le cours', vivre: 'en français', conduire: 'la voiture', construire: 'le pont', 'découvrir': 'la région', convaincre: 'les parents', survivre: 'à la tempête', oublier: 'la clé', tenir: 'la promesse',
    essayer: 'le chandail', 'naître': 'à Dakar', mourir: 'à Paris', aller: 'au cinéma', venir: 'à la réunion', revenir: 'à la maison', partir: 'en voyage', sortir: 'avec des amis', arriver: 'à l’école', entrer: 'dans la salle', rester: 'à la maison', tomber: 'dans la neige', retourner: 'en classe', monter: 'dans l’autobus', devenir: 'plus calme',
    'se lever': 'à sept heures', 'se coucher': 'à dix heures', 'se laver': 'avant le déjeuner', 's’amuser': 'au parc', 'se dépêcher': 'le matin', 's’habiller': 'chaudement', 'se reposer': 'après l’école', 'se préparer': 'pour la fête', 's’intéresser': 'à la musique', 's’adapter': 'à la ville', 's’inscrire': 'au club', 's’installer': 'à Moncton'
  };
  const ETRE = new Set(sp('aller venir revenir devenir naître mourir partir sortir arriver entrer rester tomber retourner monter'));
  const REFL = [['me', 'm’'], ['te', 't’'], ['se', 's’'], ['nous', 'nous'], ['vous', 'vous'], ['se', 's’']], TON = ['moi', 'toi', 'lui', 'nous', 'vous', 'eux'];
  const vowel = w => /^[aeiouhâàéèêîïôûœ]/i.test(w), VOW = vowel;
  IRR.convaincre = ['convaincs convaincs convainc convainquons convainquez convainquent', 'convaincu', 'convaincr']; IRR.survivre = ['survis survis survit survivons survivez survivent', 'survécu', 'survivr'];
  IRR['découvrir'] = ['découvre découvres découvre découvrons découvrez découvrent', 'découvert', 'découvrir']; IRR['naître'] = ['nais nais naît naissons naissez naissent', 'né', 'naîtr']; IRR['mourir'] = ['meurs meurs meurt mourons mourez meurent', 'mort', 'mourr', 'meure meures meure mourions mouriez meurent'];
  IRR['inscrire'] = ['inscris inscris inscrit inscrivons inscrivez inscrivent', 'inscrit', 'inscrir'];
  const base = v => v.replace(/^se |^s’/, '');
  const grave = (b, on) => (!on ? b : /(acheter|lever)$/.test(b + 'er') ? b.replace(/e([tv])$/, 'è$1') : /(protég|préfér)$/.test(b) ? b.replace(/é(g|r)$/, 'è$1') : b);
  const pres = v => {
    if (IRR[v]) return sp(IRR[v][0]);
    if (/er$/.test(v)) { const b = v.slice(0, -2), n = /g$/.test(b) ? b + 'e' : b.replace(/c$/, 'ç'), s = grave(b, true); return [s + 'e', s + 'es', s + 'e', n + 'ons', b + 'ez', s + 'ent']; }
    if (/ir$/.test(v)) { const b = v.slice(0, -1); return [b + 's', b + 's', b + 't', b + 'ssons', b + 'ssez', b + 'ssent']; }
    if (/re$/.test(v)) { const b = v.slice(0, -2); return [b + 's', b + 's', b, b + 'ons', b + 'ez', b + 'ent']; }
    throw new Error('모르는 동사 ' + v);
  };
  const pp = v => (IRR[v] ? IRR[v][1] : /er$/.test(v) ? v.slice(0, -2) + 'é' : /ir$/.test(v) ? v.slice(0, -1) : v.slice(0, -2) + 'u');
  const futs = v => (IRR[v] ? [IRR[v][2]] : /re$/.test(v) ? [v.slice(0, -1)] : /(acheter|lever)$/.test(v) ? [grave(v.slice(0, -2), true) + 'er'] : /ayer$/.test(v) ? [v.replace(/yer$/, 'ier'), v] : /protéger$/.test(v) ? ['protéger', 'protèger'] : [v]);
  const impf = v => { const s = v === 'être' ? 'ét' : pres(v)[3].replace(/ons$/, ''); return ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map(e => (e[0] === 'i' && !IRR[v] ? s.replace(/ge$/, 'g').replace(/ç$/, 'c') : s) + e); };
  const subj = v => { if (IRR[v] && IRR[v][3]) return sp(IRR[v][3]); const s = pres(v)[5].replace(/ent$/, ''), i = impf(v); return [s + 'e', s + 'es', s + 'e', i[3], i[4], s + 'ent']; };
  const FUT = ['ai', 'as', 'a', 'ons', 'ez', 'ont'], CON = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
  const ppr = v => (IRR[v] && IRR[v][4]) || pres(v)[3].replace(/ons$/, 'ant');
  const SIMPLE = { pres: v => pres(v).map((x, i) => (/ayer$/.test(v) && i !== 3 && i !== 4 ? [x.replace('ay', 'ai'), x] : [x])), imp: v => impf(v).map(x => [x]), subj: v => subj(v).map(x => [x]), fut: v => FUT.map(e => futs(v).map(s => s + e)), cond: v => CON.map(e => futs(v).map(s => s + e)) };
  const COMP = { pc: 'pres', pqp: 'imp', futa: 'fut', condp: 'cond', subjp: 'subj' };
  const agree = (p, i, fem) => { const f = p + 'e', pl = p + 's', fp = p + 'es'; if (i === 2) return [fem ? f : p]; if (i === 5) return [fem ? fp : pl]; if (i === 3) return [pl, fp]; if (i === 4) return [pl, fp, p, f]; return [p, f]; };
  const refl = (i, w) => { const [a, b] = REFL[i], r = VOW(w) ? b : a; return r + (/’$/.test(r) ? '' : ' ') + w; };
  const isRefl = v => /^se |^s’/.test(v);
  function conj(v, t, i, fem) {
    const r = isRefl(v), b = base(v);
    if (t === 'fp') return [pres('aller')[i] + ' ' + (r ? refl(i, b) : b)];
    if (t === 'impe') { let f = b === 'être' || b === 'avoir' || b === 'savoir' ? ({ 'être': sp('. sois . soyons soyez'), avoir: sp('. aie . ayons ayez'), savoir: sp('. sache . sachons sachez') })[b][i] : pres(b)[i]; if (i === 1 && /[ea]s$/.test(f)) f = f.slice(0, -1); return [r ? f + '-' + TON[i] : f]; }
    if (COMP[t]) { const e = r || ETRE.has(b), aux = SIMPLE[COMP[t]](e ? 'être' : 'avoir')[i][0]; let p = pp(b); return (e ? agree(p, i, fem) : [p]).map(x => (r ? refl(i, aux) : aux) + ' ' + x); }
    return SIMPLE[t](b)[i].map(x => (r ? refl(i, x) : x));
  }
  MS.TENSES = { pres: ['présent', '현재', 'present'], fp: ['futur proche', '가까운 미래', 'near future'], pc: ['passé composé', '복합과거', 'passé composé'], imp: ['imparfait', '반과거', 'imperfect'], fut: ['futur simple', '단순미래', 'simple future'], cond: ['conditionnel présent', '조건법 현재', 'present conditional'], subj: ['subjonctif présent', '접속법 현재', 'present subjunctive'], impe: ['impératif', '명령법', 'imperative'], pqp: ['plus-que-parfait', '대과거', 'pluperfect'], condp: ['conditionnel passé', '조건법 과거', 'past conditional'], futa: ['futur antérieur', '전미래', 'future perfect'], subjp: ['subjonctif passé', '접속법 과거', 'past subjunctive'] };
  Object.assign(MS, { conj, vowel, participe: pp, participant: ppr, isRefl, verbBase: base });
})(typeof window === 'undefined' ? globalThis : window);
