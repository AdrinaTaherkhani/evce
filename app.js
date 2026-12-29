/* Pages, menu, the phone panel, the map controls and the forms */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const IDS = Object.keys(DEV), ALL = ['tahta', ...IDS], nameOf = id => id === 'tahta' ? 'Tahta' : DEV[id].n;

/* ---------- controls used on the phone, the map and the product pages ---------- */
const key = (label, k, on = 1) => { const b = el('button', 'key'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', label); b.onclick = () => set(k, HS[k] ? 0 : on); watch(s => b.setAttribute('aria-checked', !!s[k])); return b; };
const slider = (label, k, a, z, step, text) => { const i = el('input'); Object.assign(i, { type: 'range', min: a, max: z, step }); i.setAttribute('aria-label', label); i.oninput = () => set(k, +i.value); watch(s => { i.value = s[k]; i.style.setProperty('--v', (s[k] - a) / (z - a) * 100 + '%'); i.setAttribute('aria-valuetext', text(s[k])); }); return i; };
const rowOf = (label, right) => { const r = el('div', 'r1'); r.append(el('span', '', label), right); return r; };
const lampCtl = l => { const d = el('div', 'ctl'), o = el('output'), w = el('span', 'r1'); w.append(o, key(l.n + ' lambası', l.id, 70)); watch(s => o.textContent = s[l.id] ? pct(s[l.id]) : L('Kapalı', 'Off')); d.append(rowOf(l.n, w), slider(l.n + ' lambası parlaklığı', l.id, 0, 100, 5, pct)); return d; };
const control = (id, lamp) => {
  const d = el('div', 'ctl');
  if (id === 'lamba') return lamp ? lampCtl(LAMPS.find(l => l.id === lamp)) : (LAMPS.forEach(l => d.append(lampCtl(l))), d);
  if (id === 'termostat') { const o = el('output', 'big deg'); watch(s => o.textContent = deg(s.temp)); d.append(o, slider('Sıcaklık', 'temp', 16, 28, .5, deg)); }
  if (id === 'perde') { const o = el('output'); watch(s => o.textContent = status.perde()); d.append(rowOf('Kapalılık', o), slider('Perde', 'blind', 0, 100, 5, pct)); const t = el('div', 'two'); [['Aç', 0], ['Kapat', 100]].forEach(([n, v]) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => set('blind', v); t.append(b); }); d.append(t); }
  if (id === 'kilit') { const t = el('div', 'two'); [['Kilitle', 1], ['Kilidi aç', 0]].forEach(([n, v]) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => set('lock', v); watch(s => b.setAttribute('aria-pressed', s.lock === v)); t.append(b); }); d.append(t); }
  if (id === 'tv') d.append(rowOf('Güç', key('TV', 'tv')));
  if (id === 'kamera') d.append(rowOf('Kayıt', key('Kamera', 'cam')));
  if (id === 'hoparlor') { const o = el('output'); watch(s => o.textContent = pct(s.vol)); d.append(rowOf('Müzik', key('Müzik', 'music')), rowOf('Ses', o), slider('Ses', 'vol', 0, 100, 5, pct)); }
  return d;
};

/* ---------- small plan of the house: used in the menu and on the phone ---------- */
const ROOMS = { salon: [-8, -5.5, 6.5, 5.5], mutfak: [-1.5, -5.5, 4.5, 5.5], cocuk: [3, -5.5, 5, 5.5], yatak: [-8, 0, 4.8, 5.5], calisma: [3, 0, 5, 5.5] };
const icon = id => `<svg class="icn" viewBox="-24 -24 48 48" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;
const NS = 'http://www.w3.org/2000/svg', sv = (tag, at, p) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); p.append(e); return e; };
let gid = 0;
const miniPlan = tapRoom => {
  const s = sv('svg', { class: 'mini', viewBox: '-8.2 -5.7 16.4 11.4' }, el('div')), g = 'gl' + gid++; s.innerHTML = `<defs><radialGradient id="${g}"><stop stop-color="#FFB35E" stop-opacity=".95"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient></defs>`;
  LAMPS.forEach(l => { const [x, y, w, h] = ROOMS[l.id], c = 'clip' + gid++; const cp = sv('clipPath', { id: c }, s); sv('rect', { x, y, width: w, height: h }, cp); const r = sv('g', { 'clip-path': `url(#${c})`, class: 'room' }, s), b = sv('circle', { cx: Math.max(x + 1, Math.min(x + w - 1, l.p[0])), cy: Math.max(y + 1, Math.min(y + h - 1, l.p[2])), r: 4.6, fill: `url(#${g})` }, r); watch(h => b.style.opacity = h[l.id] / 100);
    if (tapRoom) { const t = sv('rect', { x, y, width: w, height: h, class: 'hit', role: 'switch', tabindex: 0, 'aria-label': l.n + ' lambası' }, s); const f = () => set(l.id, HS[l.id] ? 0 : 70); t.onclick = f; t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; watch(h => t.setAttribute('aria-checked', !!h[l.id])); } });
  const p = sv('g', { class: 'pl' }, s); p.innerHTML = $('plan').innerHTML; return s;
};

/* ---------- the phone ---------- */
const Phone = { on: false, cards: {} };
Phone.toggle = (v, id) => { Phone.on = v; $('tel').classList.toggle('on', v); $('tel').inert = !v; document.body.classList.toggle('phone', v); $('call').setAttribute('aria-expanded', v); sound('tap'); if (!v) { $('call').focus({ preventScroll: true }); return; } clock(); if (view === 'ana') { House.zoom(null); popups(); (innerWidth < 961 ? $('stage') : $('ev')).scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); } $('tx').focus({ preventScroll: true }); const c = Phone.cards[id]; Object.values(Phone.cards).forEach(x => x.classList.toggle('hit', x === c)); $('ts').scrollTop = c ? c.offsetTop - 80 : 0; };
const hm = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), clock = () => $('clk').textContent = hm(); clock(); setInterval(clock, 15000);
/* estimated power use, worked out from what is switched on */
const watts = s => Math.round(s.power * (9 + LAMPS.reduce((t, l) => t + s[l.id] * .12, 0) + s.tv * 85 + s.music * (6 + s.vol * .24) + s.cam * 5));
{ const st = el('div', 'tiles'); [['Sıcaklık', s => deg(s.temp)], ['Kapı', () => status.kilit()], ['Tüketim', s => watts(s) + ' W']].forEach(([n, f]) => { const t = el('div', '', `<span>${n}</span><b class="big"></b>`); watch(s => t.lastChild.textContent = f(s)); st.append(t); });
  const pl = el('section', 'pc', '<header><h3>Odalar</h3><span></span></header>'); watch(() => pl.querySelector('span').textContent = status.lamba()); pl.append(miniPlan(true), el('p', 'hint', 'Işığı açmak için odaya dokun'));
  const s = el('div', 'sc'), SI = ['M0-8A8 8 0 1 1-.1-8M0-18V-14M0 14V18M-18 0H-14M14 0H18M-13-13L-10-10M10 10L13 13M13-13L10-10M-10 10L-13 13', 'M8-14A15 15 0 1 0 14 10A13 13 0 0 1 8-14', 'M-16-12H16V12H-16ZM-4-6L6 0L-4 6Z', 'M0-17V-2M-9-12A14 14 0 1 0 9-12'];
  [['Sabah', () => { LAMPS.forEach(l => set(l.id, l.id === 'mutfak' ? 60 : 0, 1)); set('blind', 0, 1); set('night', 0, 1); }], ['Akşam', () => { LAMPS.forEach(l => set(l.id, 60, 1)); set('blind', 100, 1); set('night', 1, 1); }], ['Film', () => { LAMPS.forEach(l => set(l.id, l.id === 'salon' ? 20 : 0, 1)); set('blind', 100, 1); set('tv', 1, 1); set('night', 1, 1); }], ['Hepsini kapat', () => { LAMPS.forEach(l => set(l.id, 0, 1)); set('tv', 0, 1); set('music', 0, 1); }]].forEach(([n, f], i) => { const b = el('button', '', `<svg class="icn" viewBox="-24 -24 48 48" aria-hidden="true"><path d="${SI[i]}"/></svg><span>${n}</span>`); b.onclick = () => { f(); i === 3 ? sound('lamp', 0) : sound('scene'); }; s.append(b); });
  $('ts').append(st, pl, s);
  IDS.forEach(id => { const c = el('section', 'pc'), h = el('header', '', `${icon(id)}<h3>${DEV[id].n}</h3><span></span>`); watch(() => h.lastChild.textContent = status[id]()); c.append(h);
    if (id === 'hoparlor') { const e = el('div', 'eq', '<i></i>'.repeat(28)); [...e.children].forEach((b, i) => { b.style.animationDelay = -(i * .37 % 1.1) + 's'; b.style.setProperty('--h', .35 + .65 * Math.abs(Math.sin(i * 1.7))); }); watch(s => { e.classList.toggle('on', !!(s.music && s.power)); e.style.setProperty('--v', .2 + s.vol / 125); }); c.append(e); }
    if (id === 'perde') { const w = el('div', 'win', '<i></i>'); watch(s => w.firstChild.style.height = 6 + s.blind * .94 + '%'); c.append(w); }
    c.append(control(id));
    if (id === 'termostat') { const d = c.querySelector('.deg'), r = el('div', 'r1'), mk = (t, n, v) => { const b = el('button', 'pm', t); b.setAttribute('aria-label', n); b.onclick = () => set('temp', Math.max(16, Math.min(28, HS.temp + v))); return b; }; d.replaceWith(r); r.append(mk('−', 'Yarım derece azalt', -.5), d, mk('+', 'Yarım derece artır', .5)); }
    Phone.cards[id] = c; $('ts').append(c); });
  /* last things that happened in the house */
  const lg = el('section', 'pc', '<header><h3>Son işlemler</h3></header><ol class="log"></ol>'), list = [], names = { temp: ['termostat'], blind: ['perde'], tv: ['tv'], lock: ['kilit'], music: ['hoparlor'], vol: ['hoparlor'], cam: ['kamera'] };
  const show = () => { lg.lastChild.replaceChildren(...list.map(e => { const l = LAMPS.find(l => l.id === e.k), i = el('li', '', `<time>${e.t}</time><span></span><b></b>`); i.children[1].textContent = l ? say(l.n + ' lambası') : say(DEV[names[e.k][0]].n); i.children[2].textContent = l ? (e.v ? pct(e.v) : L('Kapalı', 'Off')) : e.k === 'temp' ? deg(e.v) : e.k === 'blind' ? pct(e.v) : e.k === 'vol' ? L('Ses ', 'Volume ') + pct(e.v) : e.k === 'lock' ? (e.v ? L('Kilitlendi', 'Locked') : L('Açıldı', 'Unlocked')) : e.v ? L('Açıldı', 'On') : L('Kapandı', 'Off'); return i; })); lg.hidden = !list.length; };
  watch((s, k) => { if (k && (names[k] || LAMPS.some(l => l.id === k))) { if (list[0] && list[0].k === k) list.shift(); list.unshift({ k, v: s[k], t: hm() }); list.length = Math.min(list.length, 6); } show(); }); $('ts').append(lg); }
$('call').onclick = $('call2').onclick = () => Phone.toggle(true); $('tx').onclick = () => Phone.toggle(false);

/* ---------- list of devices: menu and the end of every page ---------- */
document.querySelectorAll('[data-objs]').forEach(box => { [...IDS.slice(0, 7)].forEach(id => { const a = el('a', '', `<b class="big">${DEV[id].n}</b><small></small>`); a.href = link(id); a.dataset.id = id; watch(() => a.lastChild.textContent = status[id]()); box.append(a); }); const b = el('button', '', '<b class="big">Telefon</b><small>Hepsini yönet</small>'); b.onclick = () => { menu(false); Phone.toggle(true); }; box.append(b); });

/* the plan in the menu: pointing at a device shows where it lives and how it reaches the hub */
{ const m = miniPlan(), HUB = [.75, -2], seen = {}; m.classList.add('mm'); $('mmap').append(m);
  [...ALL].forEach(id => { const P = DOTS.filter(d => d.id === id), g = sv('g', { class: 'dv1' }, m); P.forEach(d => { const x = Math.max(-7.6, Math.min(7.6, d.p[0])), z = Math.max(-5.1, Math.min(5.3, d.p[2])); sv('path', { class: 'wa', d: `M${x} ${z}V${HUB[1]}H${HUB[0]}` }, g); sv('circle', { cx: x, cy: z, r: .17 }, g); }); seen[id] = g; g.onclick = () => { go(id); menu(false); }; g.onpointerenter = () => point(id); });
  sv('circle', { cx: HUB[0], cy: HUB[1], r: .42, class: 'hub' }, m); sv('circle', { cx: HUB[0], cy: HUB[1], r: .16, class: 'hub2' }, m);
  const point = id => { m.classList.toggle('sel', !!id); ALL.forEach(k => seen[k].classList.toggle('on', k === id || id === 'telefon')); const t = !id ? 'Bir cihazın üzerine gel, evdeki yerini gör' : id === 'telefon' ? 'Bütün cihazları tek yerden yönetir.' : id === 'tahta' ? 'El yazını okur, evi ona göre ayarlar.' : DEV[id].t; $('mcap').textContent = say(t); point.id = id; };
  $('full').querySelectorAll('.objs > *, .pages a[data-v="tahta"]').forEach(a => { const id = a.dataset.id || a.dataset.v || 'telefon'; a.addEventListener('pointerenter', () => point(id)); a.addEventListener('focus', () => point(id)); a.addEventListener('pointerleave', () => point(null)); });
  m.addEventListener('pointerleave', () => point(null)); point(null); onLang.push(() => point(point.id)); }

/* ---------- the map ---------- */
let view = '', sel = DOTS[0];
const info = $('info'), infos = {};
const infoOf = o => infos[o.lamp || o.id] ||= (() => {
  const d = el('div'), id = o.id, p = DEV[id], l = LAMPS.find(l => l.id === o.lamp);
  d.append(el('h2', 'big', p ? p.n : 'Tahta'), el('p', '', p ? p.t : 'El yazını okur, evi ona göre ayarlar. Doğrudan duvardaki tahtaya yaz ya da büyük tahtayı aç.'));
  const c = el('div', 'path', `<span>${l ? l.n : p ? p.n : 'Tahta'}</span><span>${p ? p.net : 'Wi-Fi'}</span><span>Ev merkezi</span>`), t = el('button', '', 'Telefon'); t.onclick = () => Phone.toggle(true, id); c.append(t); d.append(c);
  if (p) d.append(control(id, o.lamp));
  const a = el('a', 'btn pri', p ? 'Ürünü incele' : 'Tahtayı aç'); a.href = link(id); d.append(a);
  if (l) { const z = el('button', 'btn', 'Yaklaş'); z.style.marginLeft = '8px'; z.onclick = () => zoom(o); d.append(z); }
  return d;
})();
let ft; const showInfo = o => { info.classList.add('out'); clearTimeout(ft); ft = setTimeout(() => { info.replaceChildren(infoOf(o)); translate(info); info.classList.remove('out'); }, info.firstChild ? 200 : 0); };
const popups = () => { const z = House.zoomed && HS.power && !Phone.on; [['dial', 'termostat'], ['lum', 'lamba']].forEach(([i, id]) => { const v = z && sel.id === id; $(i).classList.toggle('on', v); $(i).tabIndex = v ? 0 : -1; }); lumi(); House.place(); };
const zoom = o => { if (o && innerWidth < 961) $('stage').scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); House.zoom(o); popups(); };
const choose = o => { sel = House.sel = o; showInfo(o); DOTS.forEach(d => { if (d.tab) d.tab.setAttribute('aria-pressed', d.id === o.id); }); House.sync(); };
/* where each point is on the still picture, until the 3D house takes over */
const SPOT = [[78.7,4.7],[36.5,36.2],[45.1,8.4],[9,57.2],[88.7,7.6],[75.9,71.3],[38.6,6.3],[51,4.7],[24.5,12.6],[60.8,89.4],[14.8,8.6],[9.6,4.9]];
DOTS.forEach(o => {
  const l = LAMPS.find(l => l.id === o.lamp), n = l ? l.n + ' lambası' : nameOf(o.id);
  o.el = el('button', 'dot' + (l ? ' lamp' : '')); o.el.setAttribute('aria-label', n); o.tag = el('span', 'tag', l ? l.n : n); $('dots').append(o.el, o.tag); const at = SPOT[DOTS.indexOf(o)]; [o.el, o.tag].forEach(e => { e.style.left = at[0] + '%'; e.style.top = at[1] + '%'; });
  /* a lamp switches straight away, everything else is shown up close */
  o.el.onclick = () => { if (view !== 'ana') { go(o.id); return; } choose(o); if (l) set(l.id, HS[l.id] ? 0 : 70); else { sound('tap'); zoom(o); } };
});
[...new Set(DOTS.map(o => o.id))].forEach(id => { const o = DOTS.find(o => o.id === id), b = el('button', '', nameOf(id)); b.onclick = () => { choose(o); zoom(id === 'lamba' ? null : o); }; DOTS.filter(d => d.id === id).forEach(d => d.tab = b); $('tabs').append(b); });
$('home').onclick = () => zoom(null);
/* round thermostat control */
const polar = (a, q) => [120 + q * Math.sin(a * Math.PI / 180), 120 - q * Math.cos(a * Math.PI / 180)], arc = (a, b, q) => `M${polar(a, q)}A${q} ${q} 0 ${b - a > 180 ? 1 : 0} 1 ${polar(b, q)}`;
$('tr').setAttribute('d', arc(-135, 135, 92)); $('tk').innerHTML = [...Array(25)].map((_, i) => { const a = i * 11.25 - 135; return `<path d="M${polar(a, 72)}L${polar(a, i % 2 ? 76 : 79)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>`; }).join('');
const heat = t => set('temp', Math.max(16, Math.min(28, Math.round(t * 2) / 2)));
watch(s => { const a = (s.temp - 16) * 22.5 - 135, k = polar(a, 92); $('ta').setAttribute('d', arc(-135, Math.max(-134.9, a), 92)); $('kn').setAttribute('cx', k[0]); $('kn').setAttribute('cy', k[1]); $('tv').textContent = deg(s.temp); $('dial').setAttribute('aria-valuenow', s.temp); });
const drag = (e, f) => { let on = false; e.onpointerdown = v => { v.stopPropagation(); v.preventDefault(); e.focus({ preventScroll: true }); on = true; e.setPointerCapture(v.pointerId); f(v); }; e.onpointermove = v => on && f(v); e.onpointerup = e.onpointercancel = () => on = false; };
const keys = (e, f) => e.onkeydown = v => { const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[v.key]; if (s) { v.preventDefault(); f(s); } };
drag($('dial'), e => { const b = $('dial').getBoundingClientRect(); let a = Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180 / Math.PI; const c = (HS.temp - 16) * 22.5 - 135; if (Math.abs(a) > 135) a = a > 0 ? 135 : -135; if (Math.abs(a - c) > 200) return; heat((a + 135) / 22.5 + 16); });
keys($('dial'), s => heat(HS.temp + s / 2));
/* lamp brightness by sliding up and down */
const lampSet = v => sel.lamp && set(sel.lamp, Math.round(Math.max(0, Math.min(100, v))));
const lumi = () => { const v = HS[sel.lamp] || 0; $('lf').style.transform = `translateY(${100 - v}%)`; $('lp').textContent = pct(v); $('lp').style.color = v > 54 ? '#2A2B2B' : '#fff'; $('lum').setAttribute('aria-valuenow', v); };
drag($('lum'), e => { const b = $('lum').getBoundingClientRect(); lampSet((b.bottom - e.clientY) / b.height * 100); }); keys($('lum'), s => lampSet((HS[sel.lamp] || 0) + s * 5)); watch(lumi);
House.place = () => { if (!House.scr) return; Lost.redraw(); const [W, H] = House.size(), z = W < 700 ? 104 : 122, q = House.scr(...DOTS.find(o => o.id === 'termostat').p), u = House.scr(...(sel.lamp ? sel.p : DOTS[1].p)); $('dial').style.left = Math.max(z, Math.min(W - z, q[0] + z * 1.15)) + 'px'; $('dial').style.top = Math.max(z, Math.min(H - z, q[1] + 20)) + 'px'; $('lum').style.left = Math.max(56, Math.min(W - 60, u[0] + (W < 700 ? 74 : 120))) + 'px'; $('lum').style.top = Math.max(130, Math.min(H - 130, u[1] + 30)) + 'px'; };
/* ways to look at the house */
const press = (b, v) => $(b).setAttribute('aria-pressed', v);
$('night').onclick = () => set('night', HS.night ? 0 : 1); watch(s => press('night', !!s.night));
$('all').onclick = () => { House.all = !House.all; press('all', House.all); House.overlay(); };
$('eye').onclick = () => { House.eyes = !House.eyes; press('eye', House.eyes); $('stage').classList.add('sw'); setTimeout(() => { document.body.classList.toggle('eyes', House.eyes); House.sync(); setTimeout(() => $('stage').classList.remove('sw'), 90); }, 240); };
const TITLE = $('oda').innerHTML; $('plug').onclick = () => { set('power', HS.power ? 0 : 1); sound(HS.power ? 'plug' : 'lamp', 0); };
watch((s, k) => { if (k && k !== 'power' && k !== 'lang') return; document.body.classList.toggle('off', !s.power); press('plug', !s.power); $('oda').innerHTML = s.power ? TITLE : 'Elektrik<br>kesildi'; translate($('oda')); if (k === 'power') { melody(); zoom(null); } });
watch(() => $('stat').textContent = L(`${status.lamba()}. Sıcaklık ${deg(HS.temp)}. Kapı ${HS.lock ? 'kilitli' : 'açık'}. TV ${HS.tv ? 'açık' : 'kapalı'}.`, `${status.lamba()}. Temperature ${deg(HS.temp)}. Door ${HS.lock ? 'locked' : 'unlocked'}. TV ${HS.tv ? 'on' : 'off'}.`));

/* ---------- build your house ---------- */
const swatches = {};
for (const k in PAL) { const h = el('h2', '', `${PAL[k][0]} <span></span>`), s = el('div', 'sw'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', PAL[k][0]); PAL[k][1].forEach((c, i) => { const b = el('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', NAMES[c]); b.title = NAMES[c]; b.onclick = () => { U[k] = i; sound('tap'); choices(); }; s.append(b); }); swatches[k] = [h.lastChild, s]; $('kur').append(h, s); }
const devBox = el('div', 'dv'), devH = el('h2'); $('kur').append(devH, devBox);
ALL.forEach(id => { const b = el('button', '', nameOf(id)); b.onclick = () => { U.dev = U.dev.includes(id) ? U.dev.filter(x => x !== id) : ALL.filter(x => x === id || U.dev.includes(x)); sound('tap'); choices(); }; b.dataset.id = id; devBox.append(b); });
const pickName = k => say(NAMES[PAL[k][1][U[k]]]);
const choices = () => {
  for (const k in PAL) { swatches[k][0].textContent = pickName(k); [...swatches[k][1].children].forEach((b, i) => b.setAttribute('aria-pressed', i === U[k])); }
  [...devBox.children].forEach(b => b.setAttribute('aria-pressed', U.dev.includes(b.dataset.id))); devH.textContent = `${say('Cihazlar')} (${U.dev.length})`;
  $('cname').textContent = U.name || say('Bizim ev'); const low = k => pickName(k).toLocaleLowerCase(lang);
  $('cdesc').textContent = L(`${pickName('wall')} duvar, ${low('sofa')} koltuk, ${low('floor')} zemin ve ${U.dev.length} akıllı cihaz.`, `${pickName('wall')} walls, ${low('sofa')} sofa, ${low('floor')} floor and ${U.dev.length} smart ${U.dev.length === 1 ? 'device' : 'devices'}.`);
  $('list').innerHTML = Object.keys(PAL).map(k => `<dt>${say(PAL[k][0])}</dt><dd>${pickName(k)}</dd>`).join('') + `<dt>${say('Cihazlar')}</dt><dd>${U.dev.map(id => say(nameOf(id))).join(', ') || say('Seçilmedi')}</dd>`;
  store.put('ev2', U); House.paint(); House.overlay(); dots();
};
const dots = () => DOTS.forEach(o => o.el.hidden = view === 'evini-kur' && !U.dev.includes(o.id));
$('hn').value = U.name; $('hn').oninput = () => { U.name = $('hn').value.trim(); $('cname').textContent = U.name || say('Bizim ev'); store.put('ev2', U); };

/* ---------- forms ---------- */
const full = v => v.trim() ? '' : L('Bu alan boş kalmış.', 'This field is empty.'), mail = v => /^\S+@\S+\.\S+$/.test(v) ? '' : L('E-posta adresini kontrol et. Örnek: ad@site.com', 'Check your email address. Example: name@site.com');
const check = L => { let bad; L.forEach(([i, m, f]) => { const t = f($(i).value); $(m).textContent = t; $(i).setAttribute('aria-invalid', !!t); if (t && !bad) bad = $(i); }); if (bad) bad.focus(); return !bad; };
/* messages go to our inbox through formsubmit.co. The address is stored encoded, so simple spam robots do not find it. */
const INBOX = 'YWRyaW5hdGFoZXJraGFuaTIwMDhAZ21haWwuY29t';
const post = async (form, out, subject, data, thanks) => {
  const b = form.querySelector('.snd-b'); if (b.disabled) return; b.disabled = true; out.textContent = L('Gönderiliyor', 'Sending');
  try {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
    const r = await fetch('https://formsubmit.co/ajax/' + atob(INBOX), { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: subject, _template: 'table', ...data }) }), j = await r.json(); clearTimeout(t);
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message); out.textContent = thanks; form.reset(); return true;
  } catch (e) {
    /* no connection to the service: offer the visitor's own mail app, already filled in */
    const a = el('a', '', L('E-posta uygulamanla gönder', 'Send it with your mail app')); a.href = 'mailto:' + atob(INBOX) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(Object.entries(data).map(([k, v]) => k + ': ' + v).join('\n'));
    out.replaceChildren(L('Mesaj şu anda gönderilemedi, yazdıkların duruyor. ', 'The message could not be sent right now. Your text is still here. '), a);
  } finally { b.disabled = false; }
};
$('frm').onsubmit = async e => { e.preventDefault(); $('ok').textContent = ''; if (!check([['fa', 'ea', full], ['fe', 'ee', mail], ['fm', 'em', v => v.trim().length > 4 ? '' : L('Mesajını biraz daha ayrıntılı yaz.', 'Write a little more in your message.')]])) return;
  const n = $('fa').value.trim(); if (await post($('frm'), $('ok'), 'Evce: yeni mesaj', { ad: n, email: $('fe').value.trim(), mesaj: $('fm').value.trim() }, L(`Teşekkürler ${n}, mesajın bize ulaştı.`, `Thank you ${n}, we got your message.`))) set('lock', 0); };
$('ord').onsubmit = async e => { e.preventDefault(); $('ok2').textContent = ''; if (!check([['oa', 'xa', full], ['oe', 'xe', mail], ['oc', 'xc', full]])) return;
  const n = $('oa').value.trim(), home = U.name || 'Bizim ev', d = { ad: n, email: $('oe').value.trim(), sehir: $('oc').value.trim(), ev_tipi: $('oh').value, evin_adi: home }; for (const k in PAL) d[PAL[k][0]] = NAMES[PAL[k][1][U[k]]]; d.Cihazlar = U.dev.map(nameOf).join(', ') || 'Seçilmedi'; d.not = $('on').value.trim() || '-';
  if (await post($('ord'), $('ok2'), 'Evce: yeni ev tasarımı', d, L(`Teşekkürler ${n}, tasarımın bize ulaştı.`, `Thank you ${n}, we got your design.`))) sound('scene'); };

/* ---------- pages ---------- */
const menu = v => { document.body.classList.toggle('open', v); $('full').inert = !v; $('menu').setAttribute('aria-expanded', v); $('menu').textContent = say(v ? 'Kapat' : 'Menü'); };
$('menu').onclick = () => (sound('tap'), menu(!document.body.classList.contains('open'))); menu(false);
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (document.body.classList.contains('open')) menu(false); else if (Phone.on) Phone.toggle(false); else if (House.zoomed && view === 'ana') zoom(null); });
let page = '';
const FIRST = document.title;
const title = () => { if (FILES && lang === 'tr' && page === document.body.dataset.page) { document.title = FIRST; return; } const n = { ana: '', tahta: 'Tahta', 'evini-kur': 'Evini kur', iletisim: 'İletişim', hakkinda: 'Hakkımızda', yok: '404' }[page] ?? DEV[page].n; document.title = n ? say(n) + ' | Evce' : 'Evce'; };
/* which page does the address ask for */
const address = () => { const h = location.hash.slice(1), f = location.pathname.split('/').pop().replace(/\.html$/, ''); return !FILES || (h && h !== 'ev') ? h : f === 'index' ? '' : f || (location.pathname === new URL('./', document.baseURI).pathname ? '' : 'yok'); };
const route = () => {
  const h = address(), p = DEV[h] || ['tahta', 'evini-kur', 'iletisim', 'hakkinda'].includes(h) ? h : ['', 'ana', 'ev'].includes(h) ? 'ana' : 'yok', v = DEV[p] ? 'urun' : p; menu(false);
  if (p === page) return; page = p; view = v; document.body.dataset.view = v;
  document.querySelectorAll('[data-in]').forEach(e => e.hidden = !e.dataset.in.split(' ').includes(v));
  document.querySelectorAll('[data-v]').forEach(a => a.dataset.v === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  title();
  House.mode = v === 'evini-kur' ? 'kur' : v; if (v !== 'ana' && House.eyes) $('eye').click(); if (v !== 'ana' && v !== 'yok' && !HS.power) set('power', 1);
  if (v === 'urun') Product.open(p); else Product.close();
  if (v === 'yok') Lost.open(); else Lost.close();
  if (['ana', 'yok', 'evini-kur', 'iletisim'].includes(v)) { House.zoom(v === 'iletisim' ? DOTS.find(o => o.id === 'kilit') : null); popups(); if (v !== 'ana') { $('dial').classList.remove('on'); $('lum').classList.remove('on'); } }
  if (['evini-kur', 'iletisim', 'yok'].includes(v)) House.start();
  dots(); if (h !== 'ev') scrollTo(0, 0); House.overlay(); if (v === 'tahta') Reader.load().catch(() => {});
};
/* "Haritada gör" on a product page */
const onMap = id => { const o = DOTS.find(d => d.id === id); choose(o); go('ana').then(() => setTimeout(() => { $('ev').scrollIntoView(); zoom(id === 'lamba' ? null : o); }, 60)); };
addEventListener('hashchange', route); addEventListener('popstate', route);
/* page links change the page without loading everything again, so the 3D house stays ready */
if (FILES) addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.origin !== location.origin || a.getAttribute('href')[0] === '#') return; e.preventDefault(); if (a.href === location.href) { menu(false); return; } history.pushState(null, '', a.href); turn(() => { route(); menu(false); }); });
/* the house starts when it is needed: at the first move or touch on the home page, at once on the other pages that show it */
let begun;
House.start = () => begun = begun || load3D().then(() => { buildHouse($('wb')); House.zoom(House.want || null); popups(); dots(); }).catch(e => { console.error(e); if (!House.ready) { $('stage').classList.add('ready'); $('c3').insertAdjacentHTML('afterend', '<p style="position:absolute;inset:40% 24px auto">' + say('3D ev bu cihazda açılamadı.') + '</p>'); } });
House.zoom = o => { House.want = o; House.zoomed = false; };
['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'].forEach(k => addEventListener(k, () => { if (view !== 'urun' && view !== 'tahta' && view !== 'hakkinda') House.start(); }, { passive: true }));
$('plan2').innerHTML = $('plan').innerHTML;
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { sound('tap'); setLang(b.dataset.l); });
onLang.push(choices, () => { if (page) title(); $('ok').textContent = $('ok2').textContent = ''; document.querySelectorAll('.er').forEach(e => e.textContent = ''); });
choose(DOTS[0]); choices(); route(); setLang(lang);

/* ---------- movement: the plan is drawn line by line, then the pointer works like a lamp on it ---------- */
if (!RM) {
  const p = $('plan'), top = p.parentNode;
  if (matchMedia('(hover: hover)').matches) {
    const lit = p.cloneNode(true); lit.removeAttribute('id'); lit.classList.add('lit'); p.after(lit);
    let x = 0, y = 0, tx = 0, ty = 0, run = 0;
    const step = () => { x += (tx - x) * .16; y += (ty - y) * .16; lit.style.setProperty('--x', x + 'px'); lit.style.setProperty('--y', y + 'px'); run = Math.hypot(tx - x, ty - y) > .5 ? requestAnimationFrame(step) : 0; };
    top.addEventListener('pointermove', e => { const r = lit.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!lit.classList.contains('on')) { x = tx; y = ty; lit.classList.add('on'); } run = run || requestAnimationFrame(step); });
    top.addEventListener('pointerleave', () => lit.classList.remove('on'));
  }
  if (view === 'ana') { [...p.querySelectorAll('path,rect,circle,line')].forEach((e, i) => { e.setAttribute('pathLength', 1); e.style.animationDelay = Math.min(i * 28, 900) + 'ms'; }); top.classList.add('draw'); setTimeout(() => { top.classList.remove('draw'); p.querySelectorAll('[pathLength]').forEach(e => e.removeAttribute('pathLength')); }, 2600); }
}
