/* Handwriting reader: a small neural network trained for this site. Runs in the browser, no server. */
const Reader = (() => {
  let net = null, wait = null;
  const load = () => wait = wait || fetch('hand.json').then(r => r.json()).then(j => {
    const bin = Uint8Array.from(atob(j.w), c => c.charCodeAt(0)), i8 = new Int8Array(bin.buffer);
    let p = 0; const L = j.layers.map(l => { const n = l.shape.reduce((a, b) => a * b), per = n / l.shape[0], w = new Float32Array(n); for (let o = 0; o < l.shape[0]; o++) for (let i = 0; i < per; i++) w[o * per + i] = i8[p++] * l.s[o]; return { ...l, w, b: Float32Array.from(l.b) }; });
    net = { L, ab: j.ab }; return net;
  });
  const conv2 = (x, C, H, W, l) => { const O = l.shape[0], y = new Float32Array(O * H * W); for (let o = 0; o < O; o++) { const yo = o * H * W; y.fill(l.b[o], yo, yo + H * W); for (let c = 0; c < C; c++) for (let ky = 0; ky < 3; ky++) for (let kx = 0; kx < 3; kx++) { const k = l.w[((o * C + c) * 3 + ky) * 3 + kx]; if (!k) continue; const y0 = Math.max(0, 1 - ky), y1 = Math.min(H, H + 1 - ky), x0 = Math.max(0, 1 - kx), x1 = Math.min(W, W + 1 - kx); for (let h = y0; h < y1; h++) { const a = yo + h * W, b = c * H * W + (h + ky - 1) * W + kx - 1; for (let i = x0; i < x1; i++) y[a + i] += k * x[b + i]; } } for (let i = yo; i < yo + H * W; i++) if (y[i] < 0) y[i] = 0; } return y; };
  const pool = (x, C, H, W, pw) => { const h2 = H >> 1, w2 = Math.floor(W / pw), y = new Float32Array(C * h2 * w2); for (let c = 0; c < C; c++) for (let h = 0; h < h2; h++) for (let i = 0; i < w2; i++) { let m = -1e9; for (let a = 0; a < 2; a++) for (let b = 0; b < pw; b++) { const v = x[(c * H + h * 2 + a) * W + i * pw + b]; if (v > m) m = v; } y[(c * h2 + h) * w2 + i] = m; } return [y, h2, w2]; };
  const conv1 = (x, C, W, l, d) => { const [O, , K] = l.shape, y = new Float32Array(O * W), r = (K >> 1) * d; for (let o = 0; o < O; o++) { const yo = o * W; y.fill(l.b[o], yo, yo + W); for (let c = 0; c < C; c++) for (let k = 0; k < K; k++) { const v = l.w[(o * C + c) * K + k], s = k * d - r, x0 = Math.max(0, -s), x1 = Math.min(W, W - s); for (let i = x0; i < x1; i++) y[yo + i] += v * x[c * W + i + s]; } } return y; };
  /* strokes -> 32 px high image, the same way the training pictures were made */
  const picture = strokes => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; strokes.forEach(s => s.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    const h = Math.max(y1 - y0, 1), w = Math.max(x1 - x0, 1); let k = 25 / h; if (h < w * .06) k = Math.min(k, 40 / w); if (w * k > 470) k = 470 / w;
    const W = Math.max(16, Math.ceil((w * k + 10) / 8) * 8), c = document.createElement('canvas'); c.width = W; c.height = 32; const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, W, 32); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; const oy = (32 - h * k) / 2;
    strokes.forEach(s => { g.beginPath(); s.forEach(([x, y], i) => { const a = (x - x0) * k + 5, b = (y - y0) * k + oy; i ? g.lineTo(a, b) : g.moveTo(a, b); }); if (s.length < 2) { const [x, y] = s[0]; g.lineTo((x - x0) * k + 5.1, (y - y0) * k + oy); } g.stroke(); });
    const d = g.getImageData(0, 0, W, 32).data, x = new Float32Array(W * 32); for (let i = 0; i < x.length; i++) x[i] = d[i * 4] / 255; return [x, W];
  };
  const run = (x, W) => {
    let C = 1, H = 32, i = 0; const L = net.L;
    for (; i < 5; i++) { x = conv2(x, C, H, W, L[i]); C = L[i].shape[0]; [x, H, W] = pool(x, C, H, W, i < 2 ? 2 : 1); }
    [1, 2, 1, 3].forEach(d => { const y = conv1(x, C, W, L[i++], d); for (let j = 0; j < x.length; j++) x[j] += Math.max(0, y[j]); });
    const y = conv1(x, C, W, L[i], 1), N = L[i].shape[0]; let p = 0, t = '', sure = 0, n = 0;
    for (let s = 0; s < W; s++) { let b = 0, m = -1e9, sum = 0; for (let c = 0; c < N; c++) { const v = y[c * W + s]; if (v > m) { m = v; b = c; } } for (let c = 0; c < N; c++) sum += Math.exp(y[c * W + s] - m); if (b && b !== p) { t += net.ab[b - 1]; sure += 1 / sum; n++; } p = b; }
    return { text: t.trim(), sure: n ? sure / n : 0 };
  };
  /* lines of writing: count the ink at every height, cut where there is almost none, then give small pieces (dots, tails) to the nearest line */
  const rows = strokes => {
    const B = 8, ink = [], mid = s => s.reduce((t, p) => t + p[1], 0) / s.length;
    strokes.forEach(s => s.forEach((p, i) => { const q = s[i - 1] || p, L = Math.hypot(p[0] - q[0], p[1] - q[1]) + 1, n = Math.ceil(L / 4); for (let k = 0; k < n; k++) { const y = Math.max(0, Math.floor((q[1] + (p[1] - q[1]) * k / n) / B)); ink[y] = (ink[y] || 0) + L / n; } }));
    const max = Math.max(...Object.values(ink)); let R = [], r = null;
    for (let y = 0; y <= ink.length; y++) { const v = ink[y] || 0; if (v > max * .07) { r = r || { a: y, w: 0 }; r.b = y; r.w += v; } else if (r) { R.push(r); r = null; } }
    const big = Math.max(...R.map(r => r.w)); R = R.filter(r => r.w > big * .22); const out = R.map(() => []);
    strokes.forEach(s => { const m = mid(s) / B; let b = 0, d = 1e9; R.forEach((r, i) => { const e = m < r.a ? r.a - m : m > r.b ? (m - r.b) * .8 : 0; if (e < d) { d = e; b = i; } }); out[b].push(s); });
    return out.filter(s => s.length);
  };
  return { load, read: async strokes => { await load(); const out = rows(strokes).map(r => run(...picture(r))); return { text: out.map(o => o.text).join(' ').trim(), sure: out.reduce((a, o) => a + o.sure, 0) / Math.max(1, out.length) }; } };
})();

/* Understanding: turns a Turkish or English sentence into an action and an answer. */
const Mind = (() => {
  const fold = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' })[c]).replace(/i̇/g, 'i');
  /* word: [meaning, language, proper spelling] */
  const V = {}, w = (tag, lang, list) => list.split(' ').forEach(x => V[fold(x.replace(/_/g, ' '))] = [tag, lang, x.replace(/_/g, ' ')]);
  w('lamp', 'tr', 'lamba lambası lambasını lambayı lambaları lambalar lambalari ışık ışığı ışıkları ışıklar'); w('lamp', 'en', 'light lights lamp lamps');
  w('on', 'tr', 'aç açar yak aydınlat'); w('on', 'en', 'on or ok om open'); w('off', 'tr', 'kapat kapa söndür'); w('off', 'en', 'off of close shut');
  w('up', 'tr', 'artır arttır yükselt'); w('up', 'en', 'brighter increase raise up'); w('down', 'tr', 'kıs azalt düşür loş'); w('down', 'en', 'dim decrease lower down');
  w('salon', 'tr', 'salon salonun salondaki'); w('salon', 'en', 'living'); w('mutfak', 'tr', 'mutfak mutfağın mutfaktaki'); w('mutfak', 'en', 'kitchen'); w('yatak', 'tr', 'yatak'); w('yatak', 'en', 'bedroom'); w('cocuk', 'tr', 'çocuk çocuklar'); w('cocuk', 'en', 'kids child children'); w('calisma', 'tr', 'çalışma'); w('calisma', 'en', 'study office');
  w('temp', 'tr', 'derece sıcaklık sıcaklığı termostat ısı'); w('temp', 'en', 'degree degrees temperature thermostat'); w('cold', 'tr', 'soğuk üşüdüm üşüyorum ısıt'); w('cold', 'en', 'cold freezing warmer'); w('hot', 'tr', 'sıcak terledim soğut'); w('hot', 'en', 'hot cooler');
  w('blind', 'tr', 'perde perdeyi perdeleri perdeler'); w('blind', 'en', 'curtain curtains blind blinds'); w('tv', 'tr', 'televizyon televizyonu'); w('tv', 'en', 'tv television');
  w('lock', 'tr', 'kilitle kilit'); w('lock', 'en', 'lock'); w('unlock', 'en', 'unlock'); w('door', 'tr', 'kapı kapıyı kilidi'); w('door', 'en', 'door');
  w('music', 'tr', 'müzik müziği şarkı hoparlör'); w('music', 'en', 'music song speaker'); w('play', 'tr', 'çal'); w('play', 'en', 'play'); w('stop', 'tr', 'durdur sustur dur'); w('stop', 'en', 'stop pause mute'); w('cam', 'tr', 'kamera kamerayı'); w('cam', 'en', 'camera');
  w('film', 'tr', 'film filmi izleyelim izle'); w('film', 'en', 'movie film watch'); w('sleep', 'tr', 'uyku uykum uyuyacağım yorgunum geceler'); w('sleep', 'en', 'sleep sleepy tired night'); w('study', 'tr', 'sınav sınavım ders ödev çalışacağım çalışıyorum'); w('study', 'en', 'exam test homework studying');
  w('hello', 'tr', 'merhaba selam günaydın'); w('hello', 'en', 'hello hi hey morning'); w('thanks', 'tr', 'teşekkürler teşekkür sağol'); w('thanks', 'en', 'thanks thank'); w('help', 'tr', 'yardım neler yapabilirsin'); w('help', 'en', 'help'); w('state', 'tr', 'durum nasıl nedir'); w('state', 'en', 'status how what'); w('clock', 'tr', 'saat'); w('clock', 'en', 'clock'); w('all', 'tr', 'hepsini bütün tüm evi'); w('all', 'en', 'all everything'); w('buy', 'tr', 'süt ekmek al market yumurta alışveriş'); w('buy', 'en', 'milk bread buy eggs shopping'); w('dark', 'tr', 'karanlık'); w('dark', 'en', 'dark');
  w('', 'tr', 've oda odası odasını yarın bugün var iyi bana lütfen yap olsun yüzde ev bir'); w('', 'en', 'the turn set to it is my room please and i am me good time make too percent in');
  const keys = Object.keys(V);
  const ed = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 0; i < a.length; i++) { const q = [i + 1]; for (let j = 0; j < b.length; j++) q.push(Math.min(p[j + 1] + 1, q[j] + 1, p[j] + (a[i] !== b[j]))); p = q; } return p[b.length]; };
  const near = t => { if (V[t]) return [t, 0]; if (/\d/.test(t) || t.length < 3) return [null, 9]; let b = null, m = 9; for (const k of keys) { if (Math.abs(k.length - t.length) > 2) continue; const d = ed(t, k); if (d < m || (d === m && k[0] === t[0] && b[0] !== t[0])) { m = d; b = k; } } return m <= (t.length < 4 ? 1 : t.length < 7 ? 2 : 3) && m / t.length <= .42 ? [b, m] : [null, 9]; };
  const num = v => (Math.round(v * 1000) / 1000).toLocaleString('tr-TR');
  const think = raw => {
    let text = fold(raw).replace(/[^a-z0-9%+\-=x*/:.,? ]/g, ' ').replace(/\s+/g, ' ').trim(); if (!text) return { ok: false, text: '' };
    const m = text.replace(/\s/g, '').replace(/[?=]+$/, '').replace(/,/g, '.').match(/^(\d+(?:\.\d+)?)([+\-x*/:])(\d+(?:\.\d+)?)$/);
    if (m) { const a = +m[1], b = +m[3], o = m[2], v = o === '+' ? a + b : o === '-' ? a - b : /[x*]/.test(o) ? a * b : b ? a / b : NaN; return { ok: true, text: `${m[1]} ${o === '*' ? 'x' : o === ':' ? '/' : o} ${m[3]}`, reply: isNaN(v) ? 'Sıfıra bölünemez.' : '= ' + num(v), lang: 'tr' }; }
    const T = new Set, shown = []; let tr = 0, en = 0, n = null, miss = 0;
    /* a gap read inside a word is closed when the joined word is known */
    let tk = text.replace(/%/g, ' % ').split(' ').filter(Boolean); for (let i = 0; i < tk.length - 1; i++) if (!V[tk[i]] && !/\d/.test(tk[i] + tk[i + 1]) && V[tk[i] + tk[i + 1]]) tk.splice(i, 2, tk[i] + tk[i + 1]);
    tk.forEach(t => { const d = t.match(/^\d+([.,]\d)?/); if (d) { n = +d[0].replace(',', '.'); shown.push(t); return; } const c = t.replace(/[^a-z]/g, ''); if (!c) return; const [k] = near(c); if (k) { const v = V[k]; if (v[0]) T.add(v[0]); v[1] === 'tr' ? tr++ : en++; shown.push(v[0] === 'on' && c !== 'open' && v[1] === 'en' ? 'on' : v[2]); } else { shown.push(c); if (c.length > 2) miss++; } });
    const E = en > tr, L = (a, b) => E ? b : a, has = (...x) => x.some(k => T.has(k)), out = (reply, act) => ({ ok: true, text: shown.join(' '), reply, act, lang: E ? 'en' : 'tr' });
    const rooms = LAMPS.filter(l => T.has(l.id)), onoff = has('on', 'play') ? 1 : has('off', 'stop') ? 0 : null;
    if (has('unlock') || (has('door') && has('on'))) return out(L('Kapının kilidi açıldı.', 'The door is unlocked.'), () => set('lock', 0));
    if (has('lock') || (has('door') && has('off'))) return out(L('Kapı kilitlendi.', 'The door is locked.'), () => set('lock', 1));
    if (has('film')) return out(L('Film düzeni hazır: ışıklar kısıldı, perde kapandı, TV açıldı.', 'Movie mode is on: lights dimmed, blinds closed, TV on.'), () => { LAMPS.forEach(l => set(l.id, l.id === 'salon' ? 20 : 0, 1)); set('blind', 100); set('tv', 1, 1); set('night', 1, 1); });
    if (has('lamp') || (rooms.length && (onoff !== null || n !== null || has('up', 'down')))) {
      const R = rooms.length ? rooms : LAMPS, name = rooms.length ? rooms.map(r => L(r.n, r.en[0].toUpperCase() + r.en.slice(1))).join(', ') : L('Bütün lambalar', 'All lamps');
      if (n !== null && !has('off')) { const v = Math.max(0, Math.min(100, n)); return out(L(`${name}: parlaklık %${v}.`, `${name}: brightness ${v}%.`), () => R.forEach((r, i) => set(r.id, v, i))); }
      if (has('up', 'down')) { const s = has('up') ? 25 : -25; return out(L(`${name}: ışık ${s > 0 ? 'artırıldı' : 'kısıldı'}.`, `${name}: ${s > 0 ? 'brighter' : 'dimmed'}.`), () => { R.forEach(r => set(r.id, Math.max(5, Math.min(100, HS[r.id] + s)), 1)); sound('tik'); }); }
      if (onoff !== null) return out(L(`${name}: ${onoff ? 'açıldı' : 'kapatıldı'}.`, `${name}: turned ${onoff ? 'on' : 'off'}.`), () => R.forEach((r, i) => set(r.id, onoff ? HS[r.id] || 70 : 0, i)));
      return out(L(status.lamba() + '. Açmamı ya da kapatmamı yazabilirsin.', `${lampsOn()} lamps are on. You can write "turn off the lights".`));
    }
    if (has('blind')) { if (n !== null) return out(L(`Perde %${n} kapalı.`, `Blinds ${n}% closed.`), () => set('blind', Math.min(100, n))); const c = has('off') ? 100 : 0; return out(c ? L('Perde kapatıldı.', 'The blinds are closed.') : L('Perde açıldı.', 'The blinds are open.'), () => set('blind', c)); }
    if (has('tv')) { const v = onoff === null ? 1 - HS.tv : onoff; return out(L(`TV ${v ? 'açıldı' : 'kapatıldı'}.`, `The TV is ${v ? 'on' : 'off'}.`), () => set('tv', v)); }
    if (has('music', 'play')) { const v = has('stop', 'off') ? 0 : 1; return out(v ? L('Müzik çalıyor.', 'Playing music.') : L('Müzik durduruldu.', 'The music is off.'), () => set('music', v)); }
    if (has('stop')) return out(L('Müzik durduruldu.', 'The music is off.'), () => set('music', 0));
    if (has('cam')) { const v = onoff === null ? 1 - HS.cam : onoff; return out(L(`Kamera ${v ? 'açıldı' : 'kapatıldı'}.`, `The camera is ${v ? 'on' : 'off'}.`), () => set('cam', v)); }
    if (has('temp') && n !== null) { const v = Math.max(16, Math.min(28, Math.round(n * 2) / 2)); return out(L(`Sıcaklık ${deg(v)} olarak ayarlandı.`, `Temperature set to ${v}°.`), () => set('temp', v)); }
    if (has('cold', 'hot')) { const v = Math.max(16, Math.min(28, HS.temp + (has('cold') ? 2 : -2))); return out(L(`Sıcaklık ${deg(v)} olarak ayarlandı.`, `Temperature set to ${v}°.`), () => set('temp', v)); }
    if (has('temp')) return out(L(`Ev şu anda ${deg(HS.temp)}.`, `The house is at ${HS.temp}°.`));
    if (has('sleep')) return out(L('Gece düzeni hazır: ışıklar kapandı, kapı kilitlendi.', 'Night mode is on: lights off, door locked.'), () => { LAMPS.forEach(l => set(l.id, 0, 1)); set('tv', 0, 1); set('music', 0, 1); set('blind', 100, 1); set('lock', 1); set('night', 1, 1); });
    if (has('study')) return out(L('Çalışma düzeni hazır: TV ve müzik kapandı, çalışma lambası açıldı.', 'Study mode is on: TV and music off, desk lamp on.'), () => { set('tv', 0, 1); set('music', 0, 1); set('calisma', 90); });
    if (has('all') && onoff !== null) return out(L(onoff ? 'Evdeki cihazlar açıldı.' : 'Evdeki cihazlar kapatıldı.', onoff ? 'Everything is on.' : 'Everything is off.'), () => { LAMPS.forEach((l, i) => set(l.id, onoff ? 70 : 0, i)); set('tv', onoff, 1); set('music', 0, 1); });
    if (has('dark')) return out(L('Lambalar açıldı.', 'The lamps are on.'), () => LAMPS.forEach((l, i) => set(l.id, 80, i)));
    if (has('buy')) return out(L('Alışveriş notu olarak kaydedildi.', 'Saved as a shopping note.'));
    if (has('clock')) return out(L('Saat ', 'It is ') + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + '.');
    if (has('help')) return out(L('Örnek: "lambayı kapat", "sıcaklık 23", "12+5=".', 'Try "turn off the lights", "set 23 degrees" or "12+5=".'));
    if (has('hello')) return out(L('Merhaba. Evde ne yapmamı istersin?', 'Hello. What should I do at home?'));
    if (has('thanks')) return out(L('Rica ederim.', 'You are welcome.'));
    if (has('state')) return out(L(`${status.lamba()}, ${deg(HS.temp)}, kapı ${HS.lock ? 'kilitli' : 'açık'}.`, `${lampsOn()} lamps on, ${HS.temp}°, door ${HS.lock ? 'locked' : 'unlocked'}.`));
    return { ok: false, text: shown.join(' ') || text, miss };
  };
  return { think };
})();
