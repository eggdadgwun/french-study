/* 쓰기 1차 채점: 인터넷이나 AI 없이 규칙으로 찾은 근거로 네 범주의 수준을 매김. 시작점이며 공식 채점이 아님.
   MS.grade(글, 단원) → { lv: {K,T,C,A}, why: {K:[{ok,t}] …}, need: [{t, got, want}], n, off }
   뜻, 사실, 생각의 깊이, 자연스러움은 판단하지 못함. 그래서 4+는 주지 않음 */
(function (G) {
  const MS = G.MS, L = MS.L, P = '[\\p{L}]';
  /* 글을 " j' ai faim . " 처럼 낱말과 문장 부호 사이를 모두 띄운 줄로 바꿈 */
  const flat = s => ' ' + s.toLowerCase().normalize('NFC').replace(/[’`´]/g, "'").replace(/([\p{L}])'/gu, "$1' ").replace(/aujourd' hui/g, 'aujourdhui').replace(/[^\p{L}\p{N}'\s]/gu, ' $& ').replace(/\s+/g, ' ').trim() + ' ';
  const memo = {}, re = p => memo[p] || (memo[p] = new RegExp(' (?:' + p + ')(?= )', 'gu'));
  const hits = (t, p) => (t.match(re(p)) || []).map(x => x.trim()), num = (t, p) => hits(t, p).length;

  /* ---------- 동사 꼴 찾기 ---------- */
  const ADV = '(?: (?:pas|jamais|plus|rien|beaucoup|bien|mal|aussi|déjà|toujours|souvent|tout|tous|trop|vite|presque|encore|enfin|ensuite|peu|même|tant|autant|un|de|suite|donc|alors|-|t|je|tu|il|elle|on|nous|vous|ils|elles|[\\p{L}]+ment))*';
  const IR = 'eu|fait|pu|voulu|dû|due|su|lu|vu|revu|bu|cru|reçu|tenu|obtenu|retenu|venu|plu|fallu|valu|fini|choisi|réussi|grandi|réfléchi|réagi|établi|rempli|senti|ressenti|servi|menti|dormi|sorti|parti|suivi|failli|souri|ri|accueilli|puni|guéri|rougi|saisi|vendu|attendu|répondu|perdu|entendu|défendu|descendu|rendu|battu|couru|connu|reconnu|disparu|paru|apparu|vécu|survécu|convaincu|mis|remis|pris|appris|compris|permis|promis|surpris|repris|assis|admis|dit|écrit|décrit|inscrit|conduit|construit|produit|traduit|détruit|ouvert|offert|couvert|découvert|souffert|craint|peint|rejoint';
  const PP = ' (?:' + P + '{2,}é(?:e|s|es)?|(?:' + IR + ')(?:e|s|es)?)', PE = ' (?:(?:allé|arrivé|entré|rentré|resté|tombé|retourné|monté|passé|descendu|venu|revenu|devenu|parti|reparti|sorti|né|mort)(?:e|s|es)?)';
  const RF = "(?:me|m'|te|t'|se|s'|nous|vous) ";
  const comp = (a, e) => '(?:(?:' + a + ')' + ADV + PP + '|(?:' + e + ')' + ADV + PE + '|' + RF + '(?:' + e + ')' + ADV + PP + ')';
  const PC = comp('ai|as|a|avons|avez|ont', 'suis|es|est|sommes|êtes|sont'), PCA = '(?:ai|as|a|avons|avez|ont)' + ADV + PP, PCE = '(?:suis|es|est|sommes|êtes|sont)' + ADV + PE + '|' + RF + '(?:suis|es|est|sommes|êtes|sont)' + ADV + PP;
  const PQP = comp('avais|avait|avions|aviez|avaient', 'étais|était|étions|étiez|étaient'), FUTA = comp('aurai|auras|aura|aurons|aurez|auront', 'serai|seras|sera|serons|serez|seront'), SUBP = comp('aie|aies|ait|ayons|ayez|aient', 'sois|soit|soyons|soyez|soient');
  const STEM = '(?:' + P + '*(?:[^aeiouéèê\\s]|[iuyé])er|' + P + '*ir|ser|aur|saur|fer|pourr|voudr|devr|' + P + '*verr|' + P + '*iendr|' + P + '*[nr]dr|' + P + '*ttr|' + P + '*ivr|' + P + '*cevr|' + P + '*courr|mourr|' + P + '*aîtr|' + P + '*oir|faudr|vaudr)';
  const NOTIR = /^(tir|retir|attir|respir|inspir|admir|désir|soupir|vir|environ)/;
  const fut = t => hits(t, STEM + '(?:ai|as|a|ons|ez|ont)').filter(w => !NOTIR.test(w) && w !== 'hier'), cond = t => hits(t, STEM + '(?:ais|ait|ions|iez|aient)').filter(w => !NOTIR.test(w));
  const NOTIMP = new Set('mais jamais désormais fais sais vais plais frais mauvais palais relais ait aient fait lait parfait souhait trait extrait portrait retrait satisfait distrait bienfait forfait français anglais japonais portugais irlandais écossais hollandais finlandais libanais sénégalais camerounais congolais gabonais antillais marseillais lyonnais ontarien connais reconnais parais disparais biais'.split(' '));
  const isCond = w => re(STEM + '(?:ais|ait|ions|iez|aient)').test(' ' + w + ' ') && !NOTIR.test(w);
  const imps = t => hits(t, P + '+(?:ais|ait|aient)').concat(hits(t, "nous (?:(?:ne|n'|nous|le|la|les|l'|y|en) )*" + P + '+ions')).filter(w => { re(STEM + '(?:ais|ait|ions|iez|aient)').lastIndex = 0; return !NOTIMP.has(w) && !isCond(w.split(' ').pop()); });
  /* 접속법: que 뒤의 접속법 꼴, 또는 접속법을 부르는 말 + que 뒤에 직설법이 없는 것 */
  const SUBF = re("sois|soit|soyons|soyez|soient|aie|aies|ait|ayons|ayez|aient|puiss\\p{L}+|fass\\p{L}+|aille|ailles|aillent|sach\\p{L}+|veuill\\p{L}+|faille|" + P + "*(?:prenne|vienne|tienne)(?:s|nt)?|doive(?:s|nt)?|(?:dis|lis|écriv|décriv|mett|promett|permett|reçoiv|boiv|voi|croi|viv|serv|suiv|sort|part|dorm|cour|attend|entend|réponde|perd|vend|rend|connaiss|paraiss|disparaiss|construis|conduis)(?:e|es)|" + P + "{2,}iss(?:e|es)");
  const TRIG = re("(?:faut|faudrait|important|essentiel|utile|nécessaire|normal|juste|injuste|temps|dommage|possible|impossible|préférable|bon|triste|veux|veut|voulons|voulez|veulent|voudrais|aimerais|souhaite|souhaitent|préfère|préfèrent|préférerais|exige|exigent|demande|accepte|acceptent|refuse|doute|peur|content|contente|contents|heureux|heureuse|fier|fière|surpris|surprise|désolé|désolée|arrive|peut|bien|pour|quoi|avant|sans|afin|condition|ce|pense pas|crois pas|et|ni|ou) (?:que|qu')");
  const IND = re("est|sont|suis|a|ont|ai|va|vont|fait|font|peut|peuvent|sait|veut|veulent|doit|doivent|sera|seront|était|avait");
  const subj = t => t.split(/ [.!?;:«»] /).reduce((n, s) => { const x = (' ' + s.trim() + ' ').split(/(?= qu(?:e|') )/); return n + x.slice(1).filter((c, i) => { [SUBF, TRIG, IND].forEach(r => { r.lastIndex = 0; }); const head = c.split(' , ')[0] + ' ', before = (x[i].split(' ').slice(-5).join(' ') + c.slice(0, c.indexOf(' ', 2)) + ' ').replace(/^ ?/, ' '); return SUBF.test(head) || (!/ (?:et|ni|ou|ce) qu/.test(before) && TRIG.test(before) && !IND.test(' ' + c.split(' ').slice(2, 7).join(' ') + ' ')) || (/ (?:et|ni|ou|jusqu' à ce) qu/.test(before) && !IND.test(head)); }).length; }, 0);
  const impe = t => hits(t, "(?:(?:ne|n'|le|la|les|l'|lui|leur|y|en) )*(?:" + P + "{2,}ez|faites|dites)(?: - vous)?").filter((w, i, a) => !/vous$|(^| )(chez|assez|nez)$/.test(w)).length - num(t, "vous (?:(?:ne|n'|le|la|les|l'|lui|leur|y|en|me|m'|nous|vous) )*(?:" + P + '{2,}ez|faites|dites)');
  const siImp = t => t.split(/ [.!?;] /).reduce((n, s) => n + (' ' + s + ' ').split(/ (?:si|s'(?= ils?)) /).slice(1).filter(c => imps(' ' + c.split(' , ')[0] + ' ').length).length, 0);
  const all = (...f) => t => f.reduce((a, x) => a + (typeof x === 'function' ? [].concat(x(t)).length : num(t, x)), 0);

  const QUE = "(?: que| qu')", OBJ = "(?:le|la|les|l'|lui|leur|y|en)", INF = P + '{2,}(?:er|ir|re|oir)';
  const F = {
    pc: t => num(t, PC), pca: t => num(t, PCA), pce: t => num(t, PCE), pqp: t => num(t, PQP), futa: t => num(t, FUTA), subjp: t => num(t, SUBP),
    imp: t => Math.max(0, imps(t).length - num(t, PQP)), fut: t => fut(t).length, cond: t => cond(t).length, subj, impe, siImp,
    irrfut: t => new Set(hits(t, "(?:ser|aur|ir|fer|pourr|voudr|devr|saur|" + P + "*viendr|" + P + "*tiendr|" + P + "*verr|faudr|" + P + "*cevr)(?:ai|as|a|ons|ez|ont)").map(w => w.replace(/(ai|as|a|ons|ez|ont)$/, ''))).size,
    fp: t => num(t, "(?:vais|vas|va|allons|allez|vont)(?: (?:pas|aussi|bientôt|ensuite|" + OBJ.slice(3, -1) + "|me|m'|te|t'|se|s'|nous|vous))* " + INF),
    ob: t => num(t, "(?:je|j'|tu|il|elle|on|ils|elles|nous|vous|ne|n'|qui|me|m'|te|t'|vais|va|veux|veut|peux|peut|dois|doit|pour|de) (?:lui|leur|y|en|le(?= " + P + "+(?:e|es|ent|s|t|ons|ez|er|ir|re) )|(?:la|les)(?= " + P + "+)|l'(?= (?:ai|as|a|avons|avez|ont|" + P + "+e) ))") + num(t, '- ' + OBJ.replace("l'|", '')),
    dbl: t => num(t, "(?:me|m'|te|t'|se|s') (?:le|la|les|l'|en|y)|(?:il|elle|on|ils|elles|tu|je|qui) (?:ne )?(?:nous|vous) (?:le|la|les|l'|en)|(?:le|la|les) (?:lui|leur)|(?:lui|leur) en|l' y|- (?:le|la|les) - (?:moi|lui|leur|nous|toi)|- (?:m'|t'|lui|leur) en"),
    comp: t => num(t, '(?:plus|moins) (?!que |tard |tôt |loin )' + P + '{3,}|(?:plus|moins|autant) de ' + P + '+|plus tôt que|aussi ' + P + '+' + QUE + '|(?:meilleur|pire)(?:e|s|es)?') - num(t, "(?:le|la|les|l'|ne|n') (?:plus|moins|meilleur(?:e|s|es)?|pire)"),
    sup: t => num(t, '(?:le|la|les|mon|ma|mes) (?:plus|moins|pire|meilleur(?:e|s|es)?)'), refl: t => num(t, "(?:je|tu|il|elle|on|ils|elles) (?:ne )?(?:me|m'|te|t'|se|s')|nous nous|vous vous"),
    ant: t => hits(t, "en (?:(?:le|la|les|l'|me|m'|se|s'|nous|y|lui|leur|ne) )*" + P + '{2,}ant').filter(w => !/ (avant|tant|enfant|restaurant|croissant)$/.test(w)).length,
    ment: t => hits(t, P + '{3,}ment').filter(w => !/^(moment|vêtement|gouvernement|logement|document|appartement|bâtiment|médicament|argument|sentiment|environnement|mouvement|changement|développement|élément|comment|événement|évènement|instrument|paiement|enseignement|aliment|compliment|monument|jugement|équipement|divertissement|règlement|département|traitement|abonnement)$/.test(w)).length,
    q: t => num(t, '\\?')
  };
  const LINKS = "et|mais|parce que|parce qu'|car|donc|alors|ensuite|puis|enfin|d' abord|cependant|pourtant|puisque|puisqu'|de plus|par conséquent|premièrement|deuxièmement|ainsi|quand|si|lorsque|lorsqu'|bien que|bien qu'|pendant que|pendant qu'|dès que|dès qu'|aussitôt que|une fois que|après|avant de|avant d'|d' ailleurs|en effet|par contre|en revanche|tandis que|tandis qu'|en somme|grâce à|grâce au|à cause de|afin de|afin que|quant à|d' un côté|au lieu de|au lieu d'|même si|par exemple|c' est pourquoi|pour que|plutôt que|plutôt qu'|quoique|comme|peu à peu|surtout";
  const CAUSE = "parce que|parce qu'|car|donc|alors|ainsi|puisque|puisqu'|comme|en effet|par conséquent|c' est pourquoi|à cause d(?:e|es|u|')|grâce (?:à|au|aux)|afin (?:de|d'|que|qu')|pour que|pour qu'|par exemple|selon moi|à mon avis|d' après moi|je pense|je crois|je trouve|c' est";

  /* ---------- 과제마다 찾을 것: 단원 | 한국어 | English | 개수 | 찾기 이름이나 꼴 ---------- */
  const NEED = {}, want = (id, ko, en, n, f) => (NEED[id] || (NEED[id] = [])).push({ t: L(ko, en), want: n, f: typeof f === 'function' ? f : F[f] || (t => num(t, f)) });
  const HEURE = '(?:une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|\\d+) (?:heures?|h)(?: \\d+)?|\\d+h\\d*|midi|minuit', AV = "(?:ai|as|a|avons|avez|ont|avoir|avais|avait|aura|aurai)" + ADV + "(?: (?:très|si|toujours|grand))* (?:faim|soif|sommeil|besoin|hâte|peur|froid|chaud|raison|tort|envie|honte|mal|l' habitude|l' air|" + P + '+ ans|\\d+ ans)';
  const POSS = '(?:mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs)', DATE = '(?:dernier|dernière|hier|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|matin|soir)';
  want('g7u1', '이름', 'Name', 1, "m' appelle|mon nom est|mon nom"); want('g7u1', '나이', 'Age', 1, "j' ai (?:" + P + '+ ){0,3}ans|j\' ai \\d+ ans'); want('g7u1', '사는 곳', 'Where you live', 1, "habite|vis à|viens d(?:e|u|')"); want('g7u1', '좋아하는 것', 'Likes', 1, "j' aime|j' adore|je préfère|préférée?s?"); want('g7u1', '싫어하는 것', 'Dislikes', 1, "n' aime pas|déteste|n' aime plus");
  want('g7u2', '시간', 'Times', 2, HEURE); want('g7u2', '좋아하는 과목', 'Favourite subject', 1, "préférée?|j' aime|j' adore|favorie?|favorite"); want('g7u2', '까닭', 'Reason', 1, "parce que|parce qu'|car"); want('g7u2', '해야 하는 일 (devoir, il faut)', 'Things you must do (devoir, il faut)', 2, 'dois|doit|devons|devez|doivent|il faut');
  want('g7u3', '부분관사 (du, de la, de l’, des)', 'Partitives (du, de la, de l’, des)', 5, "du|de la|de l'|des"); want('g7u3', '조언', 'Advice', 2, "il (?:ne )?faut|il est (?:très )?(?:important|nécessaire|bon|essentiel)|tu (?:ne )?(?:dois|devrais|peux)|c' est important|je propose|évite|mange|bois|partage");
  want('g7u4', '있는 곳', 'Where you are', 1, "(?:je|nous) (?:suis|sommes) (?:en|à|au|aux|dans)"); want('g7u4', '날씨', 'Weather', 1, "il fait|il pleut|il neige|il y a du (?:soleil|vent)|la météo|soleil|pluie|neige"); want('g7u4', '곧 할 일 (aller + 동사원형)', 'Plans (aller + infinitive)', 3, 'fp');
  want('g7u5', '복합과거', 'passé composé', 5, 'pc'); want('g7u5', 'd’abord', 'd’abord', 1, "d' abord"); want('g7u5', 'ensuite', 'ensuite', 1, 'ensuite'); want('g7u5', 'enfin', 'enfin', 1, 'enfin'); want('g7u5', '부정문', 'Negative sentence', 1, "(?:ne|n') (?:" + P + "+'? ){1,3}(?:pas|jamais|rien|plus)");
  want('g7u6', '비교급', 'Comparatives', 3, 'comp'); want('g7u6', '의견', 'Opinion', 1, "à mon avis|d' après moi|selon moi|je (?:pense|crois|trouve|préfère)"); want('g7u6', '까닭', 'Reason', 1, "parce que|parce qu'|car|puisque");
  want('g8u1', 'être 동사의 복합과거', 'passé composé with être', 4, 'pce'); want('g8u1', 'avoir 동사의 복합과거', 'passé composé with avoir', 3, 'pca');
  want('g8u2', '대명동사', 'Reflexive verbs', 5, 'refl'); want('g8u2', '시간', 'Times', 2, HEURE); want('g8u2', '주말', 'The weekend', 1, 'fin de semaine|week - end|samedi|dimanche');
  want('g8u3', '반과거', 'imparfait', 5, 'imp'); want('g8u3', '살던 곳', 'Where you lived', 1, "habitais|habitait|habitions|vivais|vivions"); want('g8u3', '되풀이하던 습관', 'Habits', 1, "chaque|tous les|toutes les|toujours|souvent|d' habitude|le (?:samedi|dimanche|soir|matin)"); want('g8u3', '지금과 비교', 'Comparison with today', 1, 'aujourdhui|maintenant|de nos jours|à présent|ne (?:' + P + '+ )?plus');
  want('g8u4', '대명사 y', 'Pronoun y', 2, "(?:j'|je|tu|t'|on|nous|vous|n'|ne|ils?|elles?|vais|va|veux|peux|allons|-) y(?! a )"); want('g8u4', '대명사 en', 'Pronoun en', 3, "(?:j'|je|tu|t'|il|elle|on|nous|vous|ils|elles|n'|m'|-) en|en (?:acheter|prendre|avoir|manger|vendre)"); want('g8u4', 'je voudrais', 'je voudrais', 1, 'je voudrais');
  want('g8u5', '단순미래', 'futur simple', 6, 'fut'); want('g8u5', '서로 다른 불규칙 어간', 'Different irregular stems', 4, 'irrfut'); want('g8u5', 'si 문장', 'si sentence', 1, "si|s'(?= ils?)");
  want('g8u6', '조건법', 'Conditional', 5, 'cond'); want('g8u6', '격식 있는 인사', 'Formal greeting', 1, 'madame|monsieur'); want('g8u6', '끝인사', 'Closing', 1, "cordialement|remercie|merci|salutations|respectueusement");
  want('g9u1', 'avoir 표현', 'avoir expressions', 4, AV); want('g9u1', '시간 표현', 'Time markers', 2, HEURE + "|le matin|le soir|après l' école|d' habitude|toujours|souvent"); want('g9u1', 'depuis', 'depuis', 1, 'depuis'); want('g9u1', 'Awa와 비교', 'Comparison with Awa', 1, 'awa');
  want('g9u2', '수량 표현', 'Expressions of quantity', 4, "(?:beaucoup|peu|trop|assez|plus|moins|autant|combien|plein|tasses?|bols?|kilos?|litres?|morceaux?|boîtes?|plats?|année) (?:de|d')|plusieurs|quelques|la plupart"); want('g9u2', '접속사', 'Conjunctions', 4, "et|mais|ou|car|donc|parce que|parce qu'|quand|si|puisque|lorsque|pendant que|d' ailleurs"); want('g9u2', '소유 형용사', 'Possessive adjectives', 2, POSS);
  want('g9u3', 'futur proche', 'futur proche', 2, 'fp'); want('g9u3', 'futur simple', 'futur simple', 6, 'fut'); want('g9u3', 'quand 또는 dès que', 'quand or dès que', 1, "quand|dès que|dès qu'|lorsque|lorsqu'");
  want('g9u4', '반과거 (배경)', 'imparfait (background)', 4, 'imp'); want('g9u4', '복합과거 (사건)', 'passé composé (events)', 4, 'pc'); want('g9u4', 'soudain', 'soudain', 1, "soudain|tout à coup"); want('g9u4', '교훈 (낱말로 찾음)', 'Lesson (found by keywords)', 1, "depuis ce (?:jour|moment)|la (?:leçon|morale)|appris|apprend|compris|comprend|il (?:ne )?faut|vaut mieux|jamais|toujours|désormais");
  want('g9u5', '목적 대명사', 'Object pronouns', 5, 'ob'); want('g9u5', '공손한 조건법', 'Polite conditionals', 4, 'cond');
  want('g9u6', 'qui', 'qui', 3, 'qui'); want('g9u6', 'que', 'que', 2, "que|qu'"); want('g9u6', 'où', 'où', 1, 'où'); want('g9u6', '과거 시제', 'Past tenses', 4, all(t => hits(t, PC), t => imps(t))); want('g9u6', '내 의견', 'Your opinion', 1, "à mon avis|selon moi|d' après moi|je (?:pense|crois|trouve|admire|l' admire)|j' admire|quant à moi|pour moi|m' inspire");
  want('g10u1', '반과거', 'imparfait', 6, 'imp'); want('g10u1', '복합과거', 'passé composé', 4, 'pc'); want('g10u1', 'ne … plus', 'ne … plus', 1, "(?:ne|n') (?:" + P + "+'? ){1,3}plus");
  want('g10u2', '명령', 'Commands', 8, 'impe'); want('g10u2', '명령문 속 대명사', 'Pronouns in commands', 3, "(?:" + P + "+ez|faites) - (?:le|la|les|lui|leur|y|en|moi)|(?:ne|n') (?:le|la|les|l'|lui|leur|y|en) " + P + '+ez'); want('g10u2', 'il ne faut pas', 'il ne faut pas', 1, 'il ne faut pas');
  want('g10u3', '목적 대명사, y, en', 'Object pronouns, y, en', 8, 'ob'); want('g10u3', '편지 인사', 'Greeting', 1, 'salut|bonjour|chère?|coucou|allô');
  want('g10u4', 'si + 반과거', 'si + imparfait', 3, 'siImp'); want('g10u4', '원인·결과 표현', 'Cause-and-effect expressions', 4, "à cause d(?:e|es|u|')|grâce (?:à|au|aux)|par conséquent|parce que|parce qu'|car|donc|puisque|puisqu'|alors|ainsi|c' est pourquoi|en effet|comme");
  want('g10u5', '접속법', 'Subjunctive', 5, 'subj'); want('g10u5', '공손한 조건법', 'Polite conditionals', 2, 'cond'); want('g10u5', '반대 의견에 답하기 (낱말로 찾음)', 'Answer to an objection (found by keywords)', 1, "certains|certaines|on (?:me )?(?:dira|dit)|je sais que|je sais qu'|cependant|pourtant|il est vrai|même si|toutefois");
  want('g10u6', '비교급', 'Comparatives', 4, 'comp'); want('g10u6', '최상급', 'Superlatives', 2, 'sup'); want('g10u6', '소유·지시 대명사', 'Possessive or demonstrative pronouns', 3, "(?:le|la|les|au|aux|du|des) (?:mien|mienne|tien|tienne|sien|sienne|nôtre|vôtre)s?|celui|celle|ceux|celles");
  want('g11u1', '대과거', 'plus-que-parfait', 5, 'pqp'); want('g11u1', '반과거', 'imparfait', 2, 'imp'); want('g11u1', '복합과거', 'passé composé', 3, 'pc'); want('g11u1', '시간 표현', 'Time expressions', 3, "quand|lorsque|depuis|pendant|ensuite|dès que|dès qu'|jusqu' à|ce jour - là|la veille|le lendemain|soudain|il y a (?:" + P + '+ ){1,2}ans|après|avant|puis|enfin|d\' abord');
  want('g11u2', '접속법', 'Subjunctive', 8, 'subj'); want('g11u2', '접속법을 부르는 접속사', 'Conjunctions with the subjunctive', 3, "(?:pour|bien|à condition|avant|sans|afin|jusqu' à ce|à moins|pourvu) (?:que|qu')|quoique|quoiqu'");
  want('g11u3', 'si 문장', 'si sentences', 3, "si(?= (?:je|j'|tu|on|nous|vous|elles?|mes|mon|ma|le|la|les|l'|un|une))|s'(?= ils?)"); want('g11u3', 'si + 반과거나 대과거', 'si + imparfait or plus-que-parfait', 2, 'siImp'); want('g11u3', 'j’aurais dû / j’aurais pu', 'j’aurais dû / j’aurais pu', 1, "aurais(?: pas| jamais| peut - être| aussi)? (?:dû|pu)");
  want('g11u4', 'en + 현재분사', 'en + present participle', 5, 'ant'); want('g11u4', '-ment 부사', '-ment adverbs', 3, 'ment'); want('g11u4', '말하지 않는 것 (낱말로 찾음)', 'What is left out (found by keywords)', 1, "(?:ne|n') (?:" + P + "+ ){0,2}(?:dit|montre|mentionne|parle|explique|précise)|absence|absences|cache|oublie");
  want('g11u5', 'dont', 'dont', 2, '(?!ce )dont'); want('g11u5', 'ce qui / ce que / ce dont', 'ce qui / ce que / ce dont', 3, "ce (?:qui|que|qu'|dont)"); want('g11u5', '자리에 따라 뜻이 바뀌는 형용사', 'Adjectives whose meaning depends on position', 2, "anciens?|anciennes?|propres?|grande?s?|chère?s?|pauvres?|derni(?:er|ère)s?|seule?s?|curieux|curieuses?|certaine?s?|vraie?s?|simples?|brave|sacrée?");
  want('g11u6', '서로 다른 연결어', 'Different connectors', 6, t => new Set(hits(t, LINKS)).size); want('g11u6', '수동태', 'Passive verbs', 2, t => num(t, "été" + ADV + PP) + num(t, "(?:est|sont|était|étaient|sera|seront|serait|seraient)" + ADV + PP + '(?= (?:' + P + "+ ){0,2}(?:par|,) )")); want('g11u6', '반대 의견 인정 (낱말로 찾음)', 'Concession (found by keywords)', 1, "il est vrai|certes|je (?:comprends|sais|reconnais|conviens)|même si|bien que|bien qu'"); want('g11u6', '격식 있는 인사', 'Formal greeting', 1, 'madame|monsieur');
  want('g12u1', '전미래', 'futur antérieur', 6, 'futa'); want('g12u1', '단순미래', 'futur simple', 4, 'fut'); want('g12u1', '시간 접속사', 'Time conjunctions', 4, "dès que|dès qu'|une fois que|une fois qu'|lorsque|lorsqu'|quand|aussitôt que|aussitôt qu'|après que"); want('g12u1', '어려움 (낱말로 찾음)', 'Obstacle (found by keywords)', 1, "facile|difficile|difficiles|difficultés?|obstacles?|problèmes?|défis?|décourage|abandonner|manquer|manquera");
  want('g12u2', '이중 대명사', 'Double pronouns', 8, 'dbl'); want('g12u2', '대화', 'Dialogue', 2, '«|—|–|"|“'); want('g12u2', '명령문의 이중 대명사', 'Double pronouns in a command', 1, "- (?:le|la|les|m'|lui) - (?:moi|lui|leur|nous|toi|en)|- (?:m'|lui|leur) en|ne (?:me|te|nous|le|la|les) (?:le|la|les|lui|leur) " + P + '+(?:e|ez|s)');
  want('g12u3', 'après + 부정사 과거', 'après + past infinitive', 4, "après (?:ne pas )?(?:(?:me|m'|se|s'|l'|les|nous) )?(?:avoir|être)"); want('g12u3', 'avant de', 'avant de', 2, "avant (?:de|d')"); want('g12u3', 'depuis', 'depuis', 1, 'depuis'); want('g12u3', 'il y a', 'il y a', 1, 'il y a'); want('g12u3', 'pendant', 'pendant', 1, 'pendant'); want('g12u3', 'en + 걸린 시간', 'en + time taken', 1, "en (?:" + P + '+|\\d+) (?:minutes?|heures?|jours?|semaines?|mois|ans?|années?)');
  want('g12u4', '확신 표현 + que', 'Certainty + que', 3, "(?:il est (?:évident|certain|clair|vrai|sûr)|je suis (?:certaine?|sûre?|convaincue?|persuadée?)|je (?:sais|pense|crois|constate)|il me semble|on sait|nul doute)(?: " + P + '+)?' + QUE + "|c' est vrai|dit|répondra que"); want('g12u4', '접속법', 'Subjunctive', 6, 'subj'); want('g12u4', '접속법 과거', 'Past subjunctive', 2, 'subjp');
  want('g12u5', '전치사 + lequel', 'Preposition + lequel', 4, '(?:avec|sur|dans|pour|par|sans|sous|chez|selon|vers|contre|entre|parmi|de|à) (?:lequel|laquelle|lesquels|lesquelles)|auquel|auxquels|auxquelles|duquel|desquels|desquelles'); want('g12u5', 'faire + 동사원형', 'faire + infinitive', 2, '(?:fais|fait|faisons|faites|font|faire|faisais|faisait|faisaient|fera|feront|ferai|ferait|fasse|fassent) ' + INF); want('g12u5', 'se faire / se laisser', 'se faire / se laisser', 1, RF + "(?:(?:suis|es|est|sommes|êtes|sont) )?(?:fai|fer|fass|laiss)" + P + '*');
  want('g12u6', '직유 (comme …)', 'Simile (comme …)', 1, "comme (?:une?|des|le|la|les|l'|si)|tel(?:le)?s? (?:une?|que)|ressembl" + P + '+'); want('g12u6', '질문', 'Question', 1, 'q'); want('g12u6', '간접 화법', 'Reported speech', 2, "(?:dit|disait|demandé|demandait|répondu|répondait|expliqué|expliquait|raconté|affirmé|affirme|affirment|constate|ajouté|avoué|répondent|disent|déclaré)(?: " + P + "+)?(?: que| qu'| si| s')"); 
  /* 앱이 찾지 못하는 조건 */
  const BLIND = { g11u6: L('주장이 둘인지와 예가 구체적인지', 'whether there are two arguments and a specific example'), g12u6: L('은유가 있는지', 'whether there is a metaphor'), g10u6: L('비교한 내용이 맞는지', 'whether the comparison is accurate'), g9u6: L('인물에 대한 사실이 맞는지', 'whether the facts about the person are true') };

  /* ---------- 틀린 곳 찾기: 확실한 것만 ---------- */
  const VERBS = Object.keys(MS.TAIL).filter(v => !/^se |^s’/.test(v)), FORMS = {};
  VERBS.forEach(v => ['pres', 'imp', 'fut', 'cond', 'subj'].forEach(k => { for (let i = 0; i < 6; i++) MS.conj(v, k, i).forEach(w => { (FORMS[w] || (FORMS[w] = new Set())).add(i); }); }));
  const WHO = { je: 0, "j'": 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }, CL = new Set("ne n' me m' te t' se s' le la les l' lui leur y en nous vous".split(' '));
  let GEN = null; const genders = () => { if (GEN) return GEN; const m = {}, f = {}; MS.units.forEach(u => u.words.forEach(w => { const x = /^(le|la) ([\p{L}]+)$/u.exec(w.fr); if (x) (x[1] === 'le' ? m : f)[x[2]] = 1; })); GEN = {}; Object.keys(m).forEach(w => { if (!f[w]) GEN[w] = 'm'; }); Object.keys(f).forEach(w => { if (!m[w]) GEN[w] = 'f'; }); ['guide', 'livre', 'tour', 'mode', 'poste', 'voile', 'critique', 'politique', 'mémoire', 'manche', 'vase'].forEach(w => delete GEN[w]); return GEN; };
  const errors = t => {
    const out = [], w = t.trim().split(' '), g = genders();
    w.forEach((x, i) => {
      const p = w[i - 1] || '.', n = w[i + 1] || '';
      if (/^(je|le|la|de|ne|que|me|te|se)$/.test(x) && /^(?:[aeiouéèêàâîôû]|habit|heure|histoi|homme|hiver|hôtel|hôpital|herbe|huile)/.test(n) && p !== '-' && !/^(onze|onzième|oui|un|huit|ouistiti|uns|yaourt)$/.test(n)) out.push([x + ' ' + n, x[0] + '’' + n]);
      if (x === 'de' && (n === 'le' || n === 'les') && g[w[i + 2]] ) out.push(['de ' + n, n === 'le' ? 'du' : 'des']);
      if (x === 'à' && (n === 'le' || n === 'les') && g[w[i + 2]]) out.push(['à ' + n, n === 'le' ? 'au' : 'aux']);
      if (/^(un|ce|mon|ton|son)$/.test(x) && g[n] === 'f' && !/^[aeiouhéèê]/.test(n)) out.push([x + ' ' + n, { un: 'une', ce: 'cette', mon: 'ma', ton: 'ta', son: 'sa' }[x] + ' ' + n]);
      if (/^(une|cette|ma|ta|sa)$/.test(x) && g[n] === 'm') out.push([x + ' ' + n, { une: 'un', cette: /^[aeiouhéèê]/.test(n) ? 'cet' : 'ce', ma: 'mon', ta: 'ton', sa: 'son' }[x] + ' ' + n]);
      if (x in WHO && p !== '-' && p !== 'et' && p !== 'ou') {
        const k = WHO[x]; if ((k === 3 || k === 4) && !/^([.,;:!?«»—]|et|mais|que|qu'|quand|si|où|puis|ensuite|car|aujourdhui|demain)$/.test(p)) return;
        let j = i + 1; while (CL.has(w[j])) j++; const v = w[j], f = FORMS[v]; if (f && !f.has(k) && w[j - 1] !== '-') { const inf = VERBS.find(y => MS.conj(y, 'pres', 0).concat(...[1, 2, 3, 4, 5].map(i => MS.conj(y, 'pres', i))).includes(v)); out.push([w.slice(i, j + 1).join(' ').replace(/' /g, '’'), inf ? w.slice(i, j).concat(MS.conj(inf, 'pres', k)[0]).join(' ').replace(/\b(je|ne|me|te|se|le|la) (?=[aeiouéèêàâîôû]|habit)/g, x => x[0] + '’').replace(/' /g, '’') : '']); }
      }
    });
    return out;
  };
  const FW = ("le|la|les|l'|un|une|des|du|de|d'|et|je|j'|tu|il|elle|on|nous|vous|ils|elles|est|suis|sont|ai|a|ont|à|au|aux|en|dans|avec|pour|que|qu'|qui|ne|n'|pas|mon|ma|mes|ce|c'|très|mais|sur|y|se|s'|me|m'|plus|son|sa|ses|notre|nos|leur"), EN = ('the|and|is|are|my|with|because|was|have|you|of|to|it|this|that|i');

  /* 모범 글이나 단원 지문을 그대로 옮긴 문장의 비율 */
  const copied = (text, u) => { const key = s => MS.bare(s).replace(/[^a-z ]/g, '').trim(), src = new Set(MS.sentences(u.model.join(' ')).concat(...['read', 'listen'].map(k => MS.passages[u.id + '.' + k].paras.flatMap(p => p.s))).map(key)), mine = MS.sentences(text.replace(/\n+/g, ' ')).map(key).filter(s => s.split(' ').length >= 4); return mine.length ? mine.filter(s => src.has(s)).length / mine.length : 0; };

  /* own: 모범 글 자체를 검사할 때만 true */
  MS.grade = (text, u, own) => {
    const t = flat(text), n = MS.count(text), min = u.task.min, r = n / min, hi = u.g >= 11 ? 2 : u.g >= 9 ? 1 : 0, off = !n ? 'empty' : num(t, FW) / n < 0.22 || num(t, EN) / n > 0.12 || /[가-힣]/.test(text) && (text.match(/[가-힣]/g).length > text.length * 0.1) ? 'notfr' : '';
    const need = NEED[u.id].map(x => ({ t: x.t, want: x.want, got: Math.max(0, x.f(t)) }));
    const no = (v, t) => ({ lv: { K: v, T: v, C: v, A: v }, why: Object.fromEntries(Object.keys(MS.CATS).map(c => [c, [{ ok: false, t }]])), need, n, min, off, blind: BLIND[u.id] });
    if (off === 'empty') return no(0, L('쓴 글이 없어요.', 'There is no text.'));
    if (off) return no(6, L('프랑스어 글로 보이지 않아요.', 'This does not look like a text in French.'));
    if (!own && copied(text, u) >= 0.5) return Object.assign(no(0, L('모범 글이나 지문과 같은 문장이 절반 이상이에요. 내 문장으로 다시 써 보세요.', 'At least half of the sentences match the model or a passage. Rewrite them in your own words.')), { off: 'copy' });
    const why = { K: [], T: [], C: [], A: [] }, add = (c, ok, ko, en) => { why[c].push({ ok: !!ok, t: L(ko, en) }); return ok ? 1 : 0; };
    const cap = v => (v > 0 ? Math.min(v, r >= 1 ? 4 : r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1) : 6), at = (v, c) => cap(v)
    /* K: 단원 단어와 확실히 틀린 곳 */
    const used = MS.unitWords(text, u), bad = errors(t), rate = bad.length * 50 / Math.max(50, n), acc = /[éèêàâçîôûùëï]/i.test(text);
    add('K', used >= 3, '단원 단어 ' + used + '개 (3개 이상)', used + ' unit words (goal: 3)'); add('K', acc, '악센트를 썼어요', 'Accents are used'); if (!acc) why.K[1].t = L('악센트(é, è, à, ç…)가 없어요', 'No accents (é, è, à, ç…)');
    add('K', !bad.length, '관사, 줄임, 동사 꼴에서 분명히 틀린 곳을 찾지 못했어요', 'No clear errors found in articles, elision or verb forms'); if (bad.length) why.K[2].t = L('고칠 곳 ' + bad.length + '군데: ', bad.length + ' to fix: '), bad.slice(0, 6).forEach(b => { const s = '“' + b[0].replace(/'$/, '’') + '”' + (b[1] ? ' → “' + b[1] + '”' : ''); why.K[2].t.ko += s + ' '; why.K[2].t.en += s + ' '; });
    const K = (rate === 0 ? 4 : rate <= 1 ? 3 : rate <= 3 ? 2 : 1) - (used >= 3 ? 0 : used ? 1 : 2) - (acc ? 0 : 1);
    /* T: 까닭, 연결, 펼치기 */
    const links = new Set(hits(t, LINKS)).size, wl = 3 + (hi ? 1 : 0), wr = hi > 1 ? 2 : 1, why2 = num(t, CAUSE), sents = MS.sentences(text.replace(/\n+/g, ' ')), ws = Math.max(4, Math.round(min / 18));
    const T = add('T', links >= wl, '서로 다른 연결어 ' + links + '가지 (' + wl + '가지 이상)', links + ' different linking words (goal: ' + wl + ')') + add('T', why2 >= wr, '까닭, 예, 의견을 나타내는 말 ' + why2 + '번 (' + wr + '번 이상)', why2 + ' expressions of reason, example or opinion (goal: ' + wr + ')') + add('T', sents.length >= ws, '문장 ' + sents.length + '개 (' + ws + '개 이상)', sents.length + ' sentences (goal: ' + ws + ')') + add('T', r >= 1, n + '단어 (목표 ' + min + '개 이상)', n + ' words (goal: ' + min + ')');
    /* C: 문장과 글의 꼴 */
    const capOk = sents.filter(x => /^[«“"\s–—-]*[\p{Lu}\p{N}]/u.test(x)).length / sents.length, keys = sents.map(MS.bare), dup = keys.length - new Set(keys).size, avg = n / sents.length, uniq = new Set(hits(t, P + '{3,}')).size / Math.max(1, num(t, P + '{3,}')), end = /(?:[.!?»”"]|[,.\n] ?\p{Lu}[\p{L}-]+(?: \p{Lu}[\p{L}-]+){0,2})\s*$/u.test(text);
    const C = add('C', capOk >= 0.9 && end, '문장을 대문자로 시작하고 마침표로 끝내요', 'Sentences start with a capital and end with punctuation') + add('C', avg >= 5 && avg <= 28, '한 문장에 평균 ' + Math.round(avg) + '단어 (5~28)', 'Average of ' + Math.round(avg) + ' words per sentence (5 to 28)') + add('C', !dup, dup ? '같은 문장이 되풀이돼요' : '되풀이된 문장이 없어요', dup ? 'Some sentences are repeated' : 'No repeated sentences') + add('C', uniq >= 0.45, '다른 낱말의 비율 ' + Math.round(uniq * 100) + '% (45% 이상)', Math.round(uniq * 100) + '% different words (goal: 45%)');
    /* A: 과제에서 쓰라고 한 것을 이 글에 썼는지 */
    const share = need.reduce((a, x) => a + Math.min(1, x.got / x.want), 0) / need.length; need.forEach(x => add('A', x.got >= x.want, x.t.ko + ' ' + x.got + '/' + x.want, x.t.en + ' ' + x.got + '/' + x.want));
    const A = share >= 0.95 ? 4 : share >= 0.75 ? 3 : share >= 0.5 ? 2 : share >= 0.2 ? 1 : 0;
    /* 같은 문장을 되풀이해 길이만 채운 글 */
    const pad = dup >= 2 || uniq < 0.3 ? 2 : 4, lv = { K: at(Math.max(1, K)), T: at(T), C: at(C), A: at(A) }; Object.keys(lv).forEach(c => { if (lv[c] !== 6) lv[c] = Math.min(lv[c], pad); });
    return { lv, why, need, n, min, off, blind: BLIND[u.id] };
  };
  MS.NEED = NEED;
})(typeof window === 'undefined' ? globalThis : window);
