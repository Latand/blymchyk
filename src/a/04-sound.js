/* All sounds are made here, there are no audio files. Nothing breaks when sound is not available. */
const Snd = (() => {
  let ac = null, out = null, last = 0, asked = -1e4; const PEN = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26], hz = n => 349.2 * Math.pow(2, n / 12), pen = i => PEN[((i % 12) + 12) % 12];
  function on() {
    if (!Store.d.snd) return;
    try {
      if (!ac) { const C = self.AudioContext || self.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = .5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); }
      if (ac.state !== 'running') { asked = self.performance.now(); const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { ac = null; }
  }
  function tone(f, at = 0, d = .25, type = 'sine', v = .3, f2) {
    if (!ac || !Store.d.snd || !(f > 0) || (ac.state !== 'running' && self.performance.now() - asked > 400)) return;   // just being woken: its clock stands still till then, so the notes are not lost
    try {
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03);
    } catch (e) { /* silence */ }
  }
  /* a plucked metal tongue: a soft body and a short bright click */
  const kal = (n, at = 0, v = .24) => { const f = hz(n); tone(f, at, .9, 'sine', v); tone(f * 2, at, .4, 'sine', v * .22); tone(f * 5.4, at, .07, 'sine', v * .18); };
  return {
    on, close() { if (ac && ac.state === 'running') { const p = ac.suspend(); if (p && p.catch) p.catch(() => {}); } }, kal: (i, at, v) => kal(pen(i), at, v),
    tap: () => tone(520, 0, .08, 'sine', .2, 760), lift: () => tone(330, 0, .16, 'triangle', .16, 700),
    good(i) { kal(pen(i), 0); kal(pen(i + 2), .1); kal(pen(i + 4), .2, .2); }, land: i => { kal(pen(i) + 12, 0, .15); },
    bad() { tone(240, 0, .16, 'triangle', .16, 170); tone(170, .13, .22, 'triangle', .12, 130); },
    bead(i) { const n = self.performance.now(); if (n - last < 45) return; last = n; kal(pen(i % 11), 0, .09); },
    win() { [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((n, i) => kal(n, i * .13, .22)); }, friend() { [12, 16, 19, 24].forEach((n, i) => kal(n, i * .11, .22)); [0, 4, 7].forEach(n => kal(n, .5, .13)); },
    giggle(p = 1) { [0, 1, 2, 3].forEach(i => tone((620 + (i % 2) * 110) * p, i * .1, .09, 'triangle', .22, (500 + (i % 2) * 70) * p)); }, sneeze() { tone(300, 0, .3, 'triangle', .14, 640); tone(1500, .34, .16, 'square', .05, 300); },
    magic() { for (let i = 0; i < 9; i++) kal(pen(i) + 12, i * .055, .11); }, whoosh() { tone(1400, 0, .7, 'sine', .09, 260); }, yawn() { tone(300, 0, .9, 'sine', .14, 150); }, page: () => tone(420, 0, .07, 'triangle', .12, 520),
  };
})();
