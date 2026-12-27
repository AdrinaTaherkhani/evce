/* The whiteboard: drawing, reading the handwriting and answering */
const Board = (() => {
  const wb = $('wb'), g = wb.getContext('2d'), PAPER = '#FBFBFA', FOOT = 505;
  let color = '#1F2022', width = 8, eraser = false, touched = false, line = 95, pend = [], cur = null, timer, last = null, reply = '';
  const show = () => House.board();
  const foot = () => { g.fillStyle = '#E4E6E8'; g.fillRect(0, FOOT, 1000, 110); if (!reply) return; let s = 46; g.fillStyle = '#2B2D2F'; do { g.font = `600 ${s--}px Archivo, sans-serif`; } while (g.measureText(reply).width > 900 && s > 20); g.fillText(reply, 50, FOOT + 70); };
  const answer = (t, read) => { reply = t; foot(); show(); $('rp').textContent = t; if (read) $('rd').textContent = read; };
  const wipe = () => { g.fillStyle = PAPER; g.fillRect(0, 0, 1000, 615); line = 95; pend = []; last = null; foot(); show(); };
  const hello = () => { if (touched) return; reply = ''; wipe(); g.fillStyle = '#6A6D70'; g.font = '600 64px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(L('Buraya yaz', 'Write here'), 500, 280); g.textAlign = 'left'; show(); };
  const first = () => { if (!touched) { touched = true; wipe(); } };
  const ink = (a, b) => { g.strokeStyle = eraser ? PAPER : color; g.lineWidth = eraser ? 60 : width; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .01, b[1]); g.stroke(); if (Math.max(a[1], b[1]) > FOOT - 32) foot(); show(); };
  const box = S => { const p = S.flat(); return { x0: Math.min(...p.map(q => q[0])), x1: Math.max(...p.map(q => q[0])), y0: Math.min(...p.map(q => q[1])), y1: Math.max(...p.map(q => q[1])) }; };
  const type = s => { if (line > FOOT - 20) wipe(); g.fillStyle = '#3B3C3D'; let z = 60; do { g.font = `500 ${z--}px Archivo, sans-serif`; } while (g.measureText(s).width > 900); g.fillText(s, 50, line); line += 80; show(); };
  const obey = r => { if (r.act) r.act(); answer(r.reply, r.text); };
  const readNow = async () => {
    const S = pend; if (!S.length) return; $('rp').textContent = say('Okunuyor');
    let r; try { r = await Reader.read(S); } catch (e) { $('rp').textContent = L('Okuma modeli yüklenemedi. Klavyeyle yazabilirsin.', 'The reading model did not load. You can type instead.'); return; }
    if (S !== pend || cur) return;
    const m = Mind.think(r.text), b = box(S); last = { t: Date.now(), ok: m.ok, ...b };
    if (m.ok) { obey(m); if (m.reply.startsWith('= ') && b.x1 < 760 && b.y1 < FOOT) { const h = Math.max(50, Math.min(120, b.y1 - b.y0)); g.fillStyle = '#C8640C'; g.font = `700 ${h}px Archivo, sans-serif`; g.fillText(r.text.trim().endsWith('=') ? m.reply.slice(2) : m.reply, b.x1 + 24, b.y1, 960 - b.x1); show(); } return; }
    if (!m.text || r.sure < .62 || m.text.replace(/\s/g, '').length < 2) answer(L('Çizimin tahtaya kaydedildi.', 'Your drawing is on the board.'), L('Çizim', 'A drawing'));
    else answer(L('Bunu bir komutla eşleştiremedim: ', 'I could not match this to a command: ') + m.text, m.text);
  };
  const B = {
    down(p) { first(); clearTimeout(timer); cur = [p]; ink(p, p); if (eraser) return;
      if (last) { const near = Date.now() - last.t < 6000 && p[0] > last.x0 - 40 && p[1] > last.y0 - 50 && p[1] < last.y1 + 40; if (!near) pend = []; last = null; } },
    move(p) { if (!cur) return; ink(cur[cur.length - 1], p); cur.push(p); },
    up() { if (!cur) return; if (!eraser) { pend = [...pend, cur]; timer = setTimeout(readNow, 1100); } cur = null; },
    write(t) { first(); pend = []; type(t); const r = Mind.think(t); r.ok ? obey(r) : answer(L('Not olarak kaydedildi.', 'Saved as a note.'), t); }, wipe, hello, _read: readNow
  };
  const at = e => { const r = wb.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 615 / r.height]; };
  wb.onpointerdown = e => { wb.setPointerCapture(e.pointerId); Reader.load().catch(() => {}); B.down(at(e)); };
  wb.onpointermove = e => { if (!cur) return; (e.getCoalescedEvents?.() || [e]).forEach(q => B.move(at(q))); if (!e.getCoalescedEvents?.().length) B.move(at(e)); };
  wb.onpointerup = wb.onpointercancel = () => B.up();
  const pens = [...document.querySelectorAll('.pens [data-c]'), $('er')];
  pens.forEach(b => b.onclick = () => { pens.forEach(q => q.setAttribute('aria-pressed', q === b)); eraser = !b.dataset.c; if (!eraser) color = b.dataset.c; pend = []; });
  $('cl').onclick = () => { touched = true; reply = ''; wipe(); $('rd').textContent = say('Tahta boş'); $('rp').textContent = say('Kalemi kaldırdığında okumaya başlar'); };
  $('ad').onclick = () => { const v = $('wt').value.trim(); if (!v) return $('wt').focus(); B.write(v); $('wt').value = ''; };
  $('wt').onkeydown = e => { if (e.key === 'Enter') $('ad').click(); };
  const chip = (p, t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; $(p).append(b); };
  ['lambayı kapat', 'turn on the lights', 'sıcaklık 23', 'movie time', 'kapıyı kilitle', '12+5=', 'good night'].forEach(t => chip('try', t, () => B.write(t)));
  const rule = (x0, y0, x1, y1, c = '#B9BCBF') => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  Object.entries({
    'Haftalık plan': () => { g.font = '600 32px Archivo, sans-serif'; g.fillStyle = '#3B3C3D'; L('Pzt Sal Çar Per Cum Cmt Paz', 'Mon Tue Wed Thu Fri Sat Sun').split(' ').forEach((d, i) => { const x = 20 + i * 137; g.fillText(d, x + 38, 54); if (i) rule(x, 16, x, FOOT - 14); }); rule(20, 76, 980, 76); line = 150; },
    'Ders notu': () => { for (let y = 104; y < FOOT; y += 80) rule(40, y, 960, y, '#C6C9CC'); rule(34, 16, 34, FOOT - 14, '#F08A2C'); line = 95; }, 'Boş sayfa': () => {}
  }).forEach(([t, f]) => chip('tpl', t, () => { touched = true; reply = ''; wipe(); f(); show(); }));
  let n = 0;
  $('sv').onclick = () => { const c = document.createElement('canvas'), b = document.createElement('button'); c.width = 1000; c.height = 615; c.getContext('2d').drawImage(wb, 0, 0); b.setAttribute('aria-label', 'Bu sayfayı geri aç'); b.append(c); b.onclick = () => { touched = true; pend = []; g.drawImage(c, 0, 0); show(); }; if (!n++) $('mem').textContent = ''; $('mem').prepend(b); while ($('mem').children.length > 4) $('mem').lastChild.remove(); };
  hello(); document.fonts?.load('600 64px Archivo').then(hello).catch(() => {});
  onLang.push(hello);
  return B;
})();
