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

/* ---------- the phone ---------- */
const Phone = { on: false, cards: {} };
Phone.toggle = (v, id) => { Phone.on = v; $('tel').classList.toggle('on', v); $('tel').inert = !v; document.body.classList.toggle('phone', v); $('call').setAttribute('aria-expanded', v); if (!v) { $('call').focus({ preventScroll: true }); return; } if (view === 'ana') { House.zoom(null); popups(); if (innerWidth < 961) $('stage').scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); else $('ev').scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); } $('tx').focus({ preventScroll: true }); const c = Phone.cards[id]; Object.values(Phone.cards).forEach(x => x.classList.toggle('hit', x === c)); $('ts').scrollTop = c ? c.offsetTop - 80 : 0; };
{ const s = el('div', 'sc');
  [['Sabah', () => { LAMPS.forEach(l => set(l.id, l.id === 'mutfak' ? 60 : 0, 1)); set('blind', 0); set('night', 0); }], ['Akşam', () => { LAMPS.forEach(l => set(l.id, 60, 1)); sound('on'); set('blind', 100, 1); set('night', 1); }], ['Film', () => { LAMPS.forEach(l => set(l.id, l.id === 'salon' ? 20 : 0, 1)); set('blind', 100); set('tv', 1, 1); set('night', 1); }], ['Hepsini kapat', () => { LAMPS.forEach(l => set(l.id, 0, 1)); set('tv', 0, 1); set('music', 0, 1); sound('off'); }]].forEach(([n, f]) => { const b = el('button', '', n); b.onclick = f; s.append(b); });
  $('ts').append(s);
  IDS.forEach(id => { const c = el('section', 'pc'), h = el('header', '', `<h3>${DEV[id].n}</h3><span></span>`); watch(() => h.lastChild.textContent = status[id]()); c.append(h, control(id)); Phone.cards[id] = c; $('ts').append(c); }); }
$('call').onclick = $('call2').onclick = () => Phone.toggle(true); $('tx').onclick = () => Phone.toggle(false);

/* ---------- list of devices: menu and the end of every page ---------- */
document.querySelectorAll('[data-objs]').forEach(box => { [...IDS.slice(0, 7)].forEach(id => { const a = el('a', '', `<b class="big">${DEV[id].n}</b><small></small>`); a.href = '#' + id; watch(() => a.lastChild.textContent = status[id]()); box.append(a); }); const b = el('button', '', '<b class="big">Telefon</b><small>Hepsini yönet</small>'); b.onclick = () => { menu(false); Phone.toggle(true); }; box.append(b); });

/* ---------- the map ---------- */
let view = '', sel = DOTS[0];
const info = $('info'), infos = {};
const infoOf = o => infos[o.lamp || o.id] ||= (() => {
  const d = el('div'), id = o.id, p = DEV[id], l = LAMPS.find(l => l.id === o.lamp);
  d.append(el('h2', 'big', p ? p.n : 'Tahta'), el('p', '', p ? p.t : 'El yazını okur, evi ona göre ayarlar. Doğrudan duvardaki tahtaya yaz ya da büyük tahtayı aç.'));
  const c = el('div', 'path', `<span>${l ? l.n : p ? p.n : 'Tahta'}</span><span>${p ? p.net : 'Wi-Fi'}</span><span>Ev merkezi</span>`), t = el('button', '', 'Telefon'); t.onclick = () => Phone.toggle(true, id); c.append(t); d.append(c);
  if (p) d.append(control(id, o.lamp));
  const a = el('a', 'btn pri', p ? 'Ürünü incele' : 'Tahtayı aç'); a.href = '#' + id; d.append(a);
  if (l) { const z = el('button', 'btn', 'Yaklaş'); z.style.marginLeft = '8px'; z.onclick = () => zoom(o); d.append(z); }
  return d;
})();
let ft; const showInfo = o => { info.classList.add('out'); clearTimeout(ft); ft = setTimeout(() => { info.replaceChildren(infoOf(o)); translate(info); info.classList.remove('out'); }, info.firstChild ? 200 : 0); };
const popups = () => { const z = House.zoomed && HS.power && !Phone.on; [['dial', 'termostat'], ['lum', 'lamba']].forEach(([i, id]) => { const v = z && sel.id === id; $(i).classList.toggle('on', v); $(i).tabIndex = v ? 0 : -1; }); lumi(); House.place(); };
const zoom = o => { if (o && innerWidth < 961) $('stage').scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); House.zoom(o); popups(); };
const choose = o => { sel = House.sel = o; showInfo(o); DOTS.forEach(d => { if (d.tab) d.tab.setAttribute('aria-pressed', d.id === o.id); }); House.sync(); };
DOTS.forEach(o => {
  const l = LAMPS.find(l => l.id === o.lamp), n = l ? l.n + ' lambası' : nameOf(o.id);
  o.el = el('button', 'dot' + (l ? ' lamp' : '')); o.el.setAttribute('aria-label', n); o.tag = el('span', 'tag', l ? l.n : n); $('dots').append(o.el, o.tag);
  /* a lamp switches straight away, everything else is shown up close */
  o.el.onclick = () => { if (view !== 'ana') { location.hash = o.id; return; } choose(o); if (l) set(l.id, HS[l.id] ? 0 : 70); else { sound('tik'); zoom(o); } };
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
drag($('dial'), e => { const b = $('dial').getBoundingClientRect(); let a = Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180 / Math.PI; const c = (HS.temp - 16) * 22.5 - 135; if (Math.abs(a) > 135) a = a > 0 ? 135 : -135; if (Math.abs(a - c) > 200) return; const o = HS.temp; heat((a + 135) / 22.5 + 16); if (o !== HS.temp) sound('tik'); });
keys($('dial'), s => heat(HS.temp + s / 2));
/* lamp brightness by sliding up and down */
const lampSet = v => sel.lamp && set(sel.lamp, Math.round(Math.max(0, Math.min(100, v))));
const lumi = () => { const v = HS[sel.lamp] || 0; $('lf').style.transform = `translateY(${100 - v}%)`; $('lp').textContent = pct(v); $('lp').style.color = v > 54 ? '#2A2B2B' : '#fff'; $('lum').setAttribute('aria-valuenow', v); };
drag($('lum'), e => { const b = $('lum').getBoundingClientRect(); lampSet((b.bottom - e.clientY) / b.height * 100); }); keys($('lum'), s => lampSet((HS[sel.lamp] || 0) + s * 5)); watch(lumi);
House.place = () => { if (!House.scr) return; const [W, H] = House.size(), z = W < 700 ? 104 : 122, q = House.scr(...DOTS.find(o => o.id === 'termostat').p), u = House.scr(...(sel.lamp ? sel.p : DOTS[1].p)); $('dial').style.left = Math.max(z, Math.min(W - z, q[0] + z * 1.15)) + 'px'; $('dial').style.top = Math.max(z, Math.min(H - z, q[1] + 20)) + 'px'; $('lum').style.left = Math.max(56, Math.min(W - 60, u[0] + (W < 700 ? 74 : 120))) + 'px'; $('lum').style.top = Math.max(130, Math.min(H - 130, u[1] + 30)) + 'px'; };
/* ways to look at the house */
const press = (b, v) => $(b).setAttribute('aria-pressed', v);
$('night').onclick = () => set('night', HS.night ? 0 : 1); watch(s => press('night', !!s.night));
$('all').onclick = () => { House.all = !House.all; press('all', House.all); House.overlay(); };
$('eye').onclick = () => { House.eyes = !House.eyes; press('eye', House.eyes); $('stage').classList.add('sw'); setTimeout(() => { document.body.classList.toggle('eyes', House.eyes); House.sync(); setTimeout(() => $('stage').classList.remove('sw'), 90); }, 240); };
const TITLE = $('oda').innerHTML; $('plug').onclick = () => { set('power', HS.power ? 0 : 1); if (!HS.power) sound('off'); else sound('on'); };
watch((s, k) => { if (k && k !== 'power' && k !== 'lang') return; document.body.classList.toggle('off', !s.power); press('plug', !s.power); $('oda').innerHTML = s.power ? TITLE : 'Elektrik<br>kesildi'; translate($('oda')); if (k === 'power') { melody(); zoom(null); } });
watch(() => $('stat').textContent = L(`${status.lamba()}. Sıcaklık ${deg(HS.temp)}. Kapı ${HS.lock ? 'kilitli' : 'açık'}. TV ${HS.tv ? 'açık' : 'kapalı'}.`, `${status.lamba()}. Temperature ${deg(HS.temp)}. Door ${HS.lock ? 'locked' : 'unlocked'}. TV ${HS.tv ? 'on' : 'off'}.`));

/* ---------- build your house ---------- */
const swatches = {};
for (const k in PAL) { const h = el('h2', '', `${PAL[k][0]} <span></span>`), s = el('div', 'sw'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', PAL[k][0]); PAL[k][1].forEach((c, i) => { const b = el('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', NAMES[c]); b.title = NAMES[c]; b.onclick = () => { U[k] = i; sound('tik'); choices(); }; s.append(b); }); swatches[k] = [h.lastChild, s]; $('kur').append(h, s); }
const devBox = el('div', 'dv'), devH = el('h2'); $('kur').append(devH, devBox);
ALL.forEach(id => { const b = el('button', '', nameOf(id)); b.onclick = () => { U.dev = U.dev.includes(id) ? U.dev.filter(x => x !== id) : ALL.filter(x => x === id || U.dev.includes(x)); sound('tik'); choices(); }; b.dataset.id = id; devBox.append(b); });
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
const note = () => L('Bu site bir okul projesi olduğu için form henüz gerçek bir adrese iletilmiyor.', 'This site is a school project, so the form is not sent to a real address yet.');
$('frm').onsubmit = e => { e.preventDefault(); $('ok').textContent = check([['fa', 'ea', full], ['fe', 'ee', mail], ['fm', 'em', v => v.trim().length > 4 ? '' : L('Mesajını biraz daha ayrıntılı yaz.', 'Write a little more in your message.')]]) ? (set('lock', 0), L(`Teşekkürler ${$('fa').value.trim()}, mesajın hazır.`, `Thank you ${$('fa').value.trim()}, your message is ready.`) + ' ' + note()) : ''; };
$('ord').onsubmit = e => { e.preventDefault(); if (!check([['oa', 'xa', full], ['oe', 'xe', mail], ['oc', 'xc', full]])) return $('ok2').textContent = ''; store.put('siparis', { ev: U.name || 'Bizim ev', secim: Object.fromEntries(Object.keys(PAL).map(k => [k, pickName(k)])), cihaz: U.dev, tip: $('oh').value, sehir: $('oc').value, not: $('on').value }); sound('on'); $('ok2').textContent = L(`Teşekkürler ${$('oa').value.trim()}, "${U.name || 'Bizim ev'}" tasarımın hazır.`, `Thank you ${$('oa').value.trim()}, your design "${U.name || 'Our house'}" is ready.`) + ' ' + note(); };

/* ---------- pages ---------- */
const menu = v => { document.body.classList.toggle('open', v); $('full').inert = !v; $('menu').setAttribute('aria-expanded', v); $('menu').textContent = say(v ? 'Kapat' : 'Menü'); };
$('menu').onclick = () => menu(!document.body.classList.contains('open')); menu(false);
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (document.body.classList.contains('open')) menu(false); else if (Phone.on) Phone.toggle(false); else if (House.zoomed && view === 'ana') zoom(null); });
let page = '';
const title = () => { const n = { ana: '', tahta: 'Tahta', 'evini-kur': 'Evini kur', iletisim: 'İletişim', hakkinda: 'Bu evin arkasında', yok: '404' }[page] ?? DEV[page].n; document.title = n ? say(n) + ' | Evce' : 'Evce'; };
const route = () => {
  const h = location.hash.slice(1), p = DEV[h] || ['tahta', 'evini-kur', 'iletisim', 'hakkinda'].includes(h) ? h : ['ana', 'ev'].includes(h) || (!h && !document.body.dataset.lost) ? 'ana' : 'yok', v = DEV[p] ? 'urun' : p; menu(false);
  if (p === page) return; page = p; view = v; document.body.dataset.view = v;
  document.querySelectorAll('[data-in]').forEach(e => e.hidden = !e.dataset.in.split(' ').includes(v));
  document.querySelectorAll('[data-v]').forEach(a => a.dataset.v === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  title();
  House.mode = v === 'evini-kur' ? 'kur' : v; if (v !== 'ana' && House.eyes) $('eye').click(); if (v !== 'ana' && v !== 'yok' && !HS.power) set('power', 1);
  if (v === 'urun') Product.open(p); else Product.close();
  if (v === 'yok') Lost.open(); else Lost.close();
  if (['ana', 'yok', 'evini-kur', 'iletisim'].includes(v)) { House.zoom(v === 'iletisim' ? DOTS.find(o => o.id === 'kilit') : null); popups(); if (v !== 'ana') { $('dial').classList.remove('on'); $('lum').classList.remove('on'); } }
  dots(); if (h !== 'ev') scrollTo(0, 0); House.overlay(); if (v === 'tahta') Reader.load().catch(() => {});
};
/* "Haritada gör" on a product page */
const onMap = id => { const o = DOTS.find(d => d.id === id); choose(o); location.hash = 'ev'; setTimeout(() => { $('ev').scrollIntoView(); zoom(id === 'lamba' ? null : o); }, 60); };
addEventListener('hashchange', route);
try { buildHouse($('wb')); } catch (e) { console.error(e); $('c3').outerHTML = '<p style="padding:200px 24px">3D ev bu cihazda açılamadı.</p>'; }
$('plan2').innerHTML = $('plan').innerHTML;
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { sound('tik'); setLang(b.dataset.l); });
onLang.push(choices, () => { if (page) title(); $('ok').textContent = $('ok2').textContent = ''; document.querySelectorAll('.er').forEach(e => e.textContent = ''); });
choose(DOTS[0]); choices(); route(); setLang(lang);
