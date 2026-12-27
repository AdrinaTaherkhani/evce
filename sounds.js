/* Every sound is made here with the Web Audio API, no sound files. Each product has its own family with three versions; PICK chooses one. */
const PICK = Object.assign({ lamp: 0, tv: 1, lock: 1, blind: 0, temp: 0, cam: 2, music: 1 }, {});
const makeSounds = ac => {
  const bus = ac.createDynamicsCompressor(); bus.threshold.value = -14; bus.ratio.value = 5; bus.connect(ac.destination);
  /* a short room echo, so clicks sound like they happen inside a house */
  const room = ac.createConvolver(), wet = ac.createGain(), ib = ac.createBuffer(2, ac.sampleRate * .5, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4); } room.buffer = ib; wet.gain.value = .16; room.connect(wet).connect(bus);
  /* each family gets its own loudness, so a tick is not lost next to a door bolt */
  const LEVEL = { lamp: 2.4, tv: 1.9, lock: .55, blind: 1.1, temp: 6, cam: 1.7, tap: 8, scene: 1.4, plug: .6, music: 1.9 }; let out = bus;
  const level = n => { out = ac.createGain(); out.gain.value = LEVEL[n]; out.connect(bus); out.connect(room); };
  const send = n => n.connect(out);
  const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const osc = (f, t, d, v, type = 'sine', f2, a = .003) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); env(g, s, a, d, v); o.connect(g); send(g); o.start(s); o.stop(s + a + d + .05); };
  const hiss = (t, d, v, f, q = 1, f2, type = 'bandpass', a = .002) => { const n = Math.ceil(ac.sampleRate * (d + a)), b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(), u = ac.currentTime + t; s.buffer = b; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, u); if (f2) k.frequency.exponentialRampToValueAtTime(f2, u + d); env(g, u, a, d, v); s.connect(k).connect(g); send(g); s.start(u); };
  /* struck metal or glass: several uneven overtones that fade at different speeds */
  const strike = (f, t, d, v, parts = [1, 2.76, 5.4, 8.93]) => parts.forEach((p, i) => osc(f * p, t, d / (1 + i * .7), v / (1 + i * 1.3)));
  const knock = (f, t, v) => { osc(f, t, .09, v, 'sine', f * .5); hiss(t, .025, v * .8, f * 9, 1.2); };
  const S = {
    lamp: [
      on => { hiss(0, .012, .8, 3400, 2); knock(on ? 420 : 330, .004, .28); hiss(.035, .014, .5, on ? 5200 : 2600, 3); if (on) osc(120, .05, .5, .02, 'sawtooth', 122, .1); },
      on => on ? (hiss(0, .008, .35, 5000, 3), strike(1240, .01, 1.1, .16), strike(1860, .09, .9, .08)) : (hiss(0, .008, .35, 4000, 3), strike(930, .01, .55, .13)),
      on => { hiss(0, .02, .2, 1400, 1); (on ? [392, 494, 587] : [494, 392]).forEach((f, i) => osc(f, i * .07, .5, .1, 'triangle', 0, .04)); }
    ],
    tv: [
      on => { knock(150, 0, .5); if (on) { osc(200, .04, .5, .05, 'sawtooth', 7800, .05); hiss(.08, .55, .16, 5200, .6, 1500); osc(7900, .3, .5, .012); } else { osc(5200, .02, .28, .06, 'sine', 60); hiss(.05, .12, .12, 3000, 1, 500); } },
      on => (on ? [262, 392, 523, 784] : [523, 392, 262]).forEach((f, i) => { osc(f, i * .085, .75, .1, 'triangle', 0, .012); osc(f * 2, i * .085, .4, .03); }),
      on => { hiss(0, .01, .6, 2600, 2); if (on) for (let i = 0; i < 7; i++) hiss(.03 + i * .055, .05, .12 + Math.random() * .16, 2200 + Math.random() * 4500, .7); else hiss(.02, .3, .2, 4200, .8, 200); }
    ],
    lock: [
      on => { hiss(0, .03, .35, 1500, 2); hiss(on ? .03 : .02, .16, .3, on ? 900 : 1700, 3, on ? 2000 : 800); knock(on ? 105 : 160, .19, .95); strike(on ? 410 : 560, .19, .5, .2, [1, 1.58, 2.9, 4.3]); hiss(.2, .05, .55, 2300, 1.5); },
      on => { (on ? [1320, 1760] : [1760, 1320]).forEach((f, i) => osc(f, i * .11, .08, .09, 'square', 0, .004)); osc(on ? 95 : 130, .24, .34, .13, 'sawtooth', on ? 150 : 90, .03); hiss(.24, .34, .1, 1900, 4, on ? 2700 : 1500, 'bandpass', .03); knock(125, .6, .85); hiss(.6, .04, .5, 2000, 1.5); },
      on => { hiss(0, .05, .25, 3800, 4, 2600); [0, .05, .1, .15, .2].forEach((t, i) => { hiss(.09 + t, .012, .4, 3000 + i * (on ? 240 : -240), 4); osc(1900 + i * (on ? 130 : -130), .09 + t, .04, .05); }); knock(on ? 190 : 240, .38, .8); strike(on ? 980 : 1240, .385, .28, .08); }
    ],
    blind: [
      v => { for (let i = 0; i < 11; i++) { const t = i * .034 + Math.random() * .012; hiss(t, .022, .24 - i * .012, (v > 50 ? 2100 + i * 160 : 3700 - i * 160), 3); osc(700 + Math.random() * 500, t, .03, .03, 'triangle'); } knock(230, .4, .28); },
      v => { osc(v > 50 ? 150 : 110, 0, .62, .1, 'sawtooth', v > 50 ? 105 : 165, .06); osc(v > 50 ? 302 : 222, 0, .6, .04, 'square', v > 50 ? 212 : 332, .06); hiss(0, .6, .06, 900, 2, 1100, 'bandpass', .08); knock(180, .66, .22); },
      v => { hiss(0, .5, .42, v > 50 ? 2600 : 700, .8, v > 50 ? 600 : 2600, 'bandpass', .12); hiss(.42, .06, .16, 1100, 2); }
    ],
    temp: [
      () => { hiss(0, .008, .5, 4600, 4); osc(2100, 0, .018, .1, 'square'); },
      () => osc(780, 0, .09, .2, 'sine', 1500),
      () => { osc(880, 0, .05, .26, 'triangle', 760); hiss(0, .008, .3, 2400, 3); }
    ],
    cam: [
      on => { hiss(0, .018, .7, 5200, 1.5); hiss(.02, .035, .3, 2600, 2); hiss(.085, .02, .6, on ? 4300 : 3000, 1.5); knock(300, .085, .2); },
      on => { osc(on ? 340 : 520, 0, .26, .09, 'sawtooth', on ? 620 : 300, .02); osc(on ? 1020 : 1560, 0, .26, .03, 'square', on ? 1860 : 900, .02); hiss(.28, .02, .4, 2800, 2); },
      on => (on ? [880, 1175] : [1175, 784]).forEach((f, i) => osc(f, i * .12, .16, .13, 'sine', 0, .006))
    ],
    tap: [() => { hiss(0, .008, .22, 3600, 2.5); osc(520, 0, .03, .07, 'triangle', 420); }],
    scene: [() => [330, 415, 494, 659].forEach((f, i) => osc(f, i * .055, 1, .07, 'triangle', 0, .03))],
    plug: [() => { hiss(0, .09, .4, 900, 2, 1700); knock(88, .09, 1); hiss(.095, .04, .7, 2200, 1.4); hiss(.12, .05, .3, 7000, 1); osc(50, .16, 1.5, .16, 'sawtooth', 52, .3); osc(100, .16, 1.6, .07, 'triangle', 101, .3); [392, 494, 587, 784].forEach((f, i) => osc(f, .4 + i * .09, 1.2, .06, 'triangle', 0, .04)); }]
  };
  /* music for the speaker: one call plays one step, v is the volume 0 to 1 */
  const TUNES = [
    { ms: 400, step: (i, v) => { const n = [[220, 262, 330], [175, 220, 262], [262, 330, 392], [196, 247, 294]][(i >> 3) % 4]; if (i % 8 === 0) n.forEach(f => osc(f, 0, 2.4, .09 * v, 'triangle', 0, .05)); osc(n[[0, 1, 2, 1, 2, 0, 1, 2][i % 8]] * 2, 0, .8, .11 * v, 'sine', 0, .008); if (i % 4 === 0) osc(n[0] / 2, 0, .6, .22 * v); } },
    { ms: 260, step: (i, v) => { const n = [110, 110, 131, 98][(i >> 3) % 4]; if (i % 4 === 0) osc(120, 0, .2, .6 * v, 'sine', 42); if (i % 4 === 2) hiss(0, .05, .2 * v, 7000, 1); if (i % 8 === 4) hiss(0, .13, .3 * v, 1800, .8); if ([0, 3, 6].includes(i % 8)) osc(n, 0, .24, .16 * v, 'sawtooth', 0, .01); if (i % 8 === 0) [2, 3, 4.76].forEach(k => osc(n * k, 0, 1.6, .035 * v, 'triangle', 0, .04)); } },
    { ms: 520, step: (i, v) => strike([523, 659, 784, 988, 880, 784, 659, 587][(i * 3) % 8], 0, 2, .16 * v, [1, 2, 3.01, 4.2]) }
  ];
  return { play: (n, v) => { const L = S[n]; if (L) { level(n); (L[PICK[n] || 0] || L[0])(v); } }, tune: () => ({ ms: TUNES[PICK.music].ms, step: (i, v) => { level('music'); TUNES[PICK.music].step(i, v); } }), level, S, TUNES };
};
