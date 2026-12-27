/* 직접 그린 SVG 그림 / original SVG art */
(function (G) {
  const MS = G.MS;
  const C = { ink: '#27304a', blue: '#4f7cff', sky: '#bfe3ff', pink: '#ff7aa2', rose: '#ffd3e0', yellow: '#ffc83d', cream: '#fff1c2', green: '#35c28f', mint: '#c9f2e1', purple: '#8b6cf6', lav: '#e3dbff', orange: '#ff914d', peach: '#ffe0cb', red: '#ef5466', white: '#ffffff', grey: '#aab3c5' };

  const svg = (w, h, body, cls) => '<svg viewBox="0 0 ' + w + ' ' + h + '" class="' + (cls || 'pic') + '" aria-hidden="true">' + body + '</svg>';
  const attr = o => Object.keys(o).map(k => k + '="' + o[k] + '"').join(' ');
  const rect = (x, y, w, h, fill, r = 8, more = {}) => '<rect ' + attr(Object.assign({ x, y, width: w, height: h, rx: r, fill }, more)) + '/>';
  const circ = (cx, cy, r, fill, more = {}) => '<circle ' + attr(Object.assign({ cx, cy, r, fill }, more)) + '/>';
  const path = (d, stroke = C.ink, fill = 'none', w = 3, more = {}) => '<path ' + attr(Object.assign({ d, stroke, fill, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, more)) + '/>';
  const text = (x, y, s, size = 16, fill = C.ink, anchor = 'middle', weight = 700) => '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '" text-anchor="' + anchor + '" font-weight="' + weight + '">' + String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
  const badge = (x, y, s, fill = C.yellow, size = 15) => { if (s === '') return ''; const w = Math.max(28, String(s).length * size * 0.62 + 14); return rect(x - w / 2, y - size, w, size * 1.7, fill, size * 0.8) + text(x, y + size * 0.22, s, size); };
  const star = (cx, cy, r, fill = C.yellow, more = {}) => { let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return '<path ' + attr(Object.assign({ d: d + 'Z', fill }, more)) + '/>'; };
  const arrow = (x1, y1, x2, y2, col = C.ink, w = 3) => { const a = Math.atan2(y2 - y1, x2 - x1), p = s => (x2 - 10 * Math.cos(a + s)).toFixed(1) + ' ' + (y2 - 10 * Math.sin(a + s)).toFixed(1); return path('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + p(0.5) + 'L' + x2 + ' ' + y2 + 'L' + p(-0.5), col, 'none', w); };
  const ball = (x, y, fill, r = 14) => circ(x, y, r, fill) + circ(x - r * 0.35, y - r * 0.35, r * 0.25, '#fff', { opacity: 0.7 });

  /* 아기 너구리 마스코트. 얼굴은 img/logo.svg 와 같은 그림 / raccoon mascot */
  const raccoon = (mood = 'happy', cls = 'mascot') => {
    const F = { dark: '#37424a', fur: '#7c8b96', black: '#1b2329', teal: '#1e7f74', mint: '#4db6ac' }, dx = mood === 'think' ? 3 : 0, dy = mood === 'sad' ? 3 : mood === 'think' ? -4 : 0;
    const eye = (x, s) => mood === 'cheer' ? path('M' + (x - 9) + ' 71q9 -13 18 0', C.white, 'none', 4.5) : circ(x, 68, 10, C.white) + circ(x + s + dx, 69 + dy, 7, F.black) + circ(x + s + 2.5 + dx, 66 + dy, 2.5, C.white);
    const half = path('M60 58C50 46 30 48 22 62C17 71 17 80 23 84C36 89 54 84 60 70Z', 'none', F.dark) + circ(42, 67, 19, F.mint, { 'fill-opacity': 0.35 });
    const flip = s => '<g transform="matrix(-1 0 0 1 128 0)">' + s + '</g>', ear = circ(33, 35, 15, F.dark) + circ(34.5, 37, 7.5, F.mint), brow = path('M24 53C31 41 46 38 56 45L50 54H26Z', 'none', C.white);
    const shine = x => path('M' + x + ' 65l10 -12', C.white, 'none', 3.5, { opacity: 0.85 }) + path('M' + (x + 2) + ' 72l3 -3.5', C.white, 'none', 2.5, { opacity: 0.85 });
    const mouth = mood === 'cheer' ? path('M55 95q9 4 18 0q-2 10 -9 10t-9 -10Z', F.black, C.pink, 2.5) : mood === 'sad' ? path('M56 101q8 -8 16 0', F.black, 'none', 2.5) : path('M55 96Q60 101 64 96Q68 101 73 96', F.black, 'none', 2.5);
    const head = ear + flip(ear) + path('M64 25C90 25 108 42 110 65C111 74 117 79 114 84C107 99 87 109 64 109C41 109 21 99 14 84C11 79 17 74 18 65C20 42 38 25 64 25Z', 'none', F.fur) +
      path('M14 84C11 79 17 74 18 65C34 56 52 60 64 74C76 60 94 56 110 65C111 74 117 79 114 84C107 99 87 109 64 109C41 109 21 99 14 84Z', 'none', C.white) + brow + flip(brow) +
      path('M64 25C68 25 71 26 71 29L67 62H61L57 29C57 26 60 25 64 25Z', 'none', F.dark) + half + flip(half) + eye(44, 1) + eye(84, -1) + shine(29) + shine(73) +
      circ(42, 67, 19, 'none', { stroke: F.teal, 'stroke-width': 5 }) + circ(86, 67, 19, 'none', { stroke: F.teal, 'stroke-width': 5 }) + path('M60 63Q64 59 68 63M23 64L17 61M105 64L111 61', F.teal, 'none', 5) +
      path('M57 85C57 82 60 81 64 81C68 81 71 82 71 85C71 89 67 92 64 92C61 92 57 89 57 85Z', 'none', F.black) + mouth;
    const tail = 'M80 116C100 120 111 106 105 88';
    return svg(120, 130, path(tail, F.fur, 'none', 17) + path(tail, F.dark, 'none', 17, { 'stroke-linecap': 'butt', 'stroke-dasharray': '7 8' }) +
      '<ellipse cx="60" cy="98" rx="29" ry="26" fill="' + F.fur + '"/><ellipse cx="60" cy="102" rx="18" ry="19" fill="' + C.white + '"/>' +
      (mood === 'cheer' ? path('M36 90L9 62M84 90L111 62', F.dark, 'none', 11) + star(9, 26, 8) + star(111, 26, 8) : path('M35 90q-9 9 -3 20M85 90q9 9 3 20', F.dark, 'none', 11)) +
      '<ellipse cx="47" cy="122" rx="11" ry="6" fill="' + F.dark + '"/><ellipse cx="73" cy="122" rx="11" ry="6" fill="' + F.dark + '"/>' +
      '<g transform="translate(3.7 -16) scale(.88)">' + head + '</g>' + (mood === 'think' ? text(110, 24, '?', 28, C.orange) : ''), cls);
  };

  /* 학생 아바타 / avatars. 순서를 바꾸면 이미 고른 그림이 바뀌므로 새 동물은 뒤에 추가 */
  const AVATARS = [['cat', '고양이', 'Cat'], ['rabbit', '토끼', 'Rabbit'], ['fox', '여우', 'Fox'], ['panda', '판다', 'Panda'], ['turtle', '거북이', 'Turtle'], ['dog', '강아지', 'Dog'], ['bear', '곰', 'Bear'], ['frog', '개구리', 'Frog'], ['penguin', '펭귄', 'Penguin'], ['lion', '사자', 'Lion'], ['koala', '코알라', 'Koala'], ['chick', '병아리', 'Chick']];
  const avatar = (i, cls = 'ava') => {
    const S = { stroke: C.ink, 'stroke-width': 3 }, el = (x, y, rx, ry, f, line = true) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (line ? ' stroke="' + C.ink + '" stroke-width="3"' : '') + '/>';
    const head = f => circ(40, 46, 29, f, S), eyes = (y = 43) => circ(29, y, 4, C.ink) + circ(51, y, 4, C.ink) + circ(30.5, y - 1.5, 1.3, C.white) + circ(52.5, y - 1.5, 1.3, C.white);
    const cheeks = circ(20, 55, 5, C.pink, { opacity: 0.45 }) + circ(60, 55, 5, C.pink, { opacity: 0.45 }), smile = path('M33 61q7 7 14 0'), nose = circ(40, 54, 4, C.pink), snout = eyes() + nose + smile + cheeks;
    const beak = path('M32 53H48L40 63Z', C.ink, C.orange, 2.5);
    const D = {
      cat: () => path('M14 30L16 6L32 20ZM66 30L64 6L48 20Z', C.ink, C.peach) + head(C.peach) + snout + path('M4 50l13 3M4 60l13 -2M76 50l-13 3M76 60l-13 -2', C.ink, 'none', 2),
      rabbit: () => el(28, 16, 8, 17, C.rose) + el(52, 16, 8, 17, C.rose) + head(C.rose) + snout,
      fox: () => path('M12 34L10 6L34 22ZM68 34L70 6L46 22Z', C.ink, C.orange) + head(C.orange) + el(40, 60, 17, 11, C.white, false) + snout,
      panda: () => circ(18, 22, 11, C.ink) + circ(62, 22, 11, C.ink) + head(C.white) + circ(29, 42, 9, C.ink) + circ(51, 42, 9, C.ink) + circ(29, 42, 3, C.white) + circ(51, 42, 3, C.white) + nose + smile + cheeks,
      turtle: () => path('M8 58L2 63L12 64Z', C.ink, '#8fdc7a', 2.5) + el(19, 66, 7, 6, '#8fdc7a') + el(45, 66, 7, 6, '#8fdc7a') + path('M50 58Q56 60 58 48', C.ink, '#8fdc7a', 3) + circ(64, 40, 13, '#8fdc7a', S) + path('M6 60A27 32 0 0 1 58 60Z', C.ink, '#2f9e6b') + path('M25 38H39L45 48L39 58H25L19 48Z', C.ink, '#6fd19a', 2.5) + path('M25 38L21 32M39 38L43 32M45 48H54M19 48H10', C.ink, 'none', 2.5) + rect(4, 57, 56, 7, C.yellow, 3.5, { stroke: C.ink, 'stroke-width': 2.5 }) + circ(67, 37, 3.2, C.ink) + circ(68, 36, 1.1, C.white) + path('M63 46q5 4 9 -1', C.ink, 'none', 2.5) + circ(60, 43, 2.6, C.pink, { opacity: 0.6 }),
      dog: () => head('#ffe9c9') + '<ellipse cx="51" cy="42" rx="10" ry="11" fill="#c98b52"/>' + path('M18 24Q2 22 6 46Q10 58 18 48Q22 36 26 24ZM62 24Q78 22 74 46Q70 58 62 48Q58 36 54 24Z', C.ink, '#a8683a') + snout + path('M36 65q4 10 8 0', C.ink, C.pink, 2.5),
      bear: () => circ(17, 22, 11, '#b97a4b', S) + circ(63, 22, 11, '#b97a4b', S) + circ(17, 22, 5, C.peach) + circ(63, 22, 5, C.peach) + head('#b97a4b') + el(40, 58, 13, 10, C.peach, false) + eyes() + el(40, 53, 5, 3.5, C.ink, false) + smile + cheeks,
      frog: () => circ(22, 20, 12, '#7ed957', S) + circ(58, 20, 12, '#7ed957', S) + head('#7ed957') + circ(22, 20, 7, C.white) + circ(58, 20, 7, C.white) + circ(23, 21, 4, C.ink) + circ(57, 21, 4, C.ink) + path('M20 52Q40 74 60 52', C.ink, 'none', 3.5) + circ(36, 43, 1.8, C.ink) + circ(44, 43, 1.8, C.ink) + cheeks,
      penguin: () => head('#33415f') + el(30, 48, 13, 15, C.white, false) + el(50, 48, 13, 15, C.white, false) + el(40, 58, 18, 13, C.white, false) + eyes(44) + beak + cheeks,
      lion: () => Array.from({ length: 12 }, (_, k) => circ((40 + 29 * Math.cos(k * Math.PI / 6)).toFixed(1), (43 + 29 * Math.sin(k * Math.PI / 6)).toFixed(1), 9, '#b8621b', { stroke: C.ink, 'stroke-width': 2.5 })).join('') + circ(40, 43, 28, '#b8621b') + circ(22, 23, 7, C.yellow, S) + circ(58, 23, 7, C.yellow, S) + circ(40, 45, 24, C.yellow, S) + '<g transform="translate(0 -4)">' + snout + '</g>' + path('M10 48l12 2M10 56l12 -2M70 48l-12 2M70 56l-12 -2', C.ink, 'none', 2),
      koala: () => circ(13, 28, 13, C.grey, S) + circ(67, 28, 13, C.grey, S) + circ(13, 28, 6, C.rose) + circ(67, 28, 6, C.rose) + head(C.grey) + eyes(42) + el(40, 52, 6, 9, C.ink, false) + path('M34 65q6 4 12 0') + cheeks,
      chick: () => path('M40 18Q30 4 40 6Q38 0 46 4Q52 8 40 18Z', C.ink, C.orange, 2.5) + head('#ffe066') + eyes() + beak + cheeks
    };
    return svg(80, 80, D[AVATARS[i % AVATARS.length][0]](), cls);
  };

  const trophy = stars => svg(220, 130, path('M80 24h60v22a30 30 0 0 1 -60 0z', C.ink, C.yellow) + path('M80 30H62q0 24 24 28M140 30h18q0 24 -24 28') + path('M110 76v20M86 108h48l-6 -12h-36z', C.ink, C.orange) + [0, 1, 2].map(i => star(44 + i * 66, i === 1 ? 14 : 92, 14, i < stars ? C.yellow : '#e3e7f0', { stroke: C.ink, 'stroke-width': 2 })).join(''), 'pic trophy');

  Object.assign(MS, { art: { C, svg, rect, circ, path, text, badge, star, arrow, ball, raccoon, avatar, AVATARS, trophy } });
})(typeof window !== 'undefined' ? window : globalThis);
