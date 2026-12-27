/* 읽어 주기 / read-aloud. 브라우저 음성 가운데 가장 자연스러운 것을 고르고,
   문장마다 나눠 읽어 숨 쉬는 자리를 넣고 지금 읽는 문장을 표시한다. */
(function () {
  'use strict';
  const MS = window.MS, synth = window.speechSynthesis;
  const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
  const FEMALE = /sylvie|am[eé]lie|audrey|aur[eé]lie|denise|[eé]lo[iï]se|vivienne|hortense|julie|caroline|charline|ariane|google fran|female/i;
  const score = v => {
    const n = v.name; let s = 0;
    if (NOVELTY.test(n) && !/natural|neural/i.test(n)) return -100;
    if (/natural|neural/i.test(n)) s += 100; else if (/premium|enhanced|siri/i.test(n)) s += 80; else if (/google/i.test(n)) s += 60; else if (/amelie|amélie|audrey|aurelie|thomas|nicolas/i.test(n)) s += 45;
    return s + ({ 'fr-CA': 15, 'fr-FR': 10, 'fr-BE': 5, 'fr-CH': 5 }[v.lang.replace('_', '-')] || 0);
  };
  const voices = localOnly => (synth ? synth.getVoices() : []).filter(v => /^fr/i.test(v.lang) && score(v) > -100 && (!localOnly || v.localService)).sort((a, b) => score(b) - score(a));
  const pref = { get voice() { try { return localStorage.getItem('frenchstudy.voice') || ''; } catch (e) { return ''; } }, set voice(v) { try { localStorage.setItem('frenchstudy.voice', v); } catch (e) { /* ignore */ } },
    get rate() { try { return +localStorage.getItem('frenchstudy.rate') || 0.95; } catch (e) { return 0.95; } }, set rate(v) { try { localStorage.setItem('frenchstudy.rate', v); } catch (e) { /* ignore */ } } };
  const pick = localOnly => { const l = voices(localOnly); return l.find(v => v.name === pref.voice) || l[0] || null; };
  /* 대화의 상대 역할은 다른 성별의 음성으로 */
  const other = (v, localOnly) => { const l = voices(localOnly).filter(x => x !== v); return l.find(x => FEMALE.test(x.name) !== FEMALE.test(v.name) && score(x) >= score(v) - 20) || l.find(x => FEMALE.test(x.name) !== FEMALE.test(v.name)) || l[0] || v; };

  let run = 0, keep = null, wait = null;
  const stop = () => { run++; clearTimeout(wait); keep = null; if (synth) synth.cancel(); };
  /* parts: [{ text, who, gap }]  on: { at(i), end(), fail() } */
  function speak(parts, from, on, opt = {}) {
    stop(); if (!synth) { on.fail && on.fail(); return; }
    const id = run; let local = !!opt.local;
    const say = i => {
      if (id !== run) return;
      if (i >= parts.length) { on.end && on.end(); return; }
      const main = pick(local), p = parts[i], v = main && p.who % 2 ? other(main, local) : main;
      if (local && !v) { on.fail && on.fail(); return; }
      const u = keep = new SpeechSynthesisUtterance(p.text.replace(/[“”]/g, '"').replace(/\s*—\s*/g, ', '));
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'fr-CA';
      u.rate = pref.rate;
      /* 소리를 막아 둔 화면은 시작 신호 없이 바로 '끝'만 보냄 → 들은 것으로 치지 않고 실패로 처리 */
      let began = 0; const asked = Date.now(); u.onstart = () => { began = 1; };
      u.onend = () => { if (id !== run) return; if (!began && Date.now() - asked < 80) { stop(); on.fail && on.fail(); return; } wait = setTimeout(() => say(i + 1), p.gap || 150); };
      u.onerror = e => {
        if (id !== run || e.error === 'canceled' || e.error === 'interrupted') return;
        if (!local && voices(true).length) { local = true; say(i); } else { stop(); on.fail && on.fail(); }
      };
      on.at && on.at(i); synth.speak(u);
    };
    say(from || 0);
  }
  const partsOf = p => p.paras.flatMap(x => x.s.map((text, i) => ({ text, who: x.who, gap: i < x.s.length - 1 ? 170 : p.kind === 'poem' ? 330 : 560 })));
  const say = text => speak([{ text, who: 0 }], 0, {});
  if (synth) synth.getVoices();
  MS.tts = { ok: !!synth, voices, pick, pref, speak, stop, say, partsOf, natural: v => !!v && score(v) >= 45 };
})();
