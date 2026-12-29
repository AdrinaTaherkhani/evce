/* Product pages: one 3D model for each device, its parts, its connection and its setup */
const SETUP = {
  lamba: ['Lambayı prize tak.', 'Telefonda "Cihaz ekle" düğmesine dokun.', 'Hangi odada olduğunu seç.'],
  termostat: ['Kombinin gücünü kapat, eski termostatı çıkar.', 'İki kabloyu Evce termostata bağla.', 'Emin değilsen bu adımı servise bırak.'],
  perde: ['Üst kasayı iki vidayla pencereye sabitle.', 'Telefonda "Cihaz ekle" düğmesine dokun.', 'Perdenin en üst ve en alt noktasını kaydet.'],
  tv: ['TV ile ev merkezini aynı Wi-Fi ağına bağla.', 'Telefonda "Cihaz ekle" düğmesine dokun.', 'Film düzeninde ne olacağını seç.'],
  kilit: ['Kapının iç tarafındaki kolu sök.', 'Kilidi aynı vidalarla yerine tak.', 'Telefonda şifreni belirle.'],
  hoparlor: ['Hoparlörü prize tak.', 'Aynı Wi-Fi ağına bağla.', 'Bulunduğu odayı seç.'],
  kamera: ['Kamerayı tavana ya da duvara sabitle.', 'Aynı Wi-Fi ağına bağla.', 'Kayıt saatlerini belirle.']
};
const ICON = {
  lamba: 'M0-20V16M-12 18H12M-14-20H14L9-10H-9Z', termostat: 'M0-19A19 19 0 1 1-.1-19M0-19V-10', perde: 'M-17-17H17M-17-9H17M-17-1H17M-17 7H17M-17 15H17', tv: 'M-20-14H20V12H-20ZM-9 18H9', kilit: 'M-13-3H13V17H-13ZM-8-3V-10A8 8 0 0 1 8-10V-3', hoparlor: 'M-12-20H12V20H-12ZM0 0A7 7 0 1 1-.1 0M0-13A2 2 0 1 1-.1-13', kamera: 'M-18-9H8V9H-18ZM8-3L18-9V9L8 3', hub: 'M-15-6H15V8H-15ZM-7 1H-6M-10-12Q0-20 10-12', tel: 'M-10-19H10V19H-10ZM-3 14H3'
};
const Product = (() => {
  let R, S, C, G, live, id = null, yaw = .5, pit = .16, vy = 0, raf = 0, pts = [], keyL, st = {}, t0 = 0;
  const box = $('urun'); let T, v;
  const pageOf = p => {
    const d = DEV[p], i = IDS.indexOf(p), a = IDS[(i + 6) % 7], b = IDS[(i + 1) % 7]; box.replaceChildren();
    const top = el('div', 'pd'), side = el('div'), V = el('div', 'view3'), cv = R ? R.domElement : el('p', 'wait', T ? '3D model bu cihazda açılamadı.' : '3D model yükleniyor');
    side.append(el('h1', 'big', d.n), el('p', 'lead', d.d)); const c = control(p, p === 'lamba' ? 'salon' : null); c.style.maxWidth = '400px'; side.append(c);
    const g = el('div'); g.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:24px'; const m = el('button', 'pri', 'Evde gör'), t = el('button', '', 'Telefondan yönet'); m.onclick = () => onMap(p); t.onclick = () => Phone.toggle(true, p); g.append(m, t); side.append(g);
    const lab = () => cv.setAttribute('aria-label', say(d.n) + L(' modeli. Döndürmek için sürükle.', ' model. Drag to turn it.')); cv.setAttribute('role', 'img'); onLang.label = lab; lab(); V.append(cv); top.append(side, V); box.append(top);
    const P = el('ul', 'parts'); pts = d.pts.map(([n, x, v], k) => { const li = el('li'), bt = el('button', '', `<b>${k + 1}. ${n}</b>${x}`), h = el('button', 'hs', k + 1), f = () => pick(k); h.setAttribute('aria-label', n); bt.onclick = h.onclick = f; li.append(bt); P.append(li); V.append(h); return { h, bt, v: T && new T.Vector3(...v) }; }); box.append(P);
    /* connection drawing, with the same moving dashes as on the map */
    const N = el('section', 'sec', `<h2 class="big">Nasıl bağlanır</h2><svg class="net" viewBox="0 0 1000 190" aria-hidden="true">${[[110, 500], [500, 890]].map(([x, y], k) => `<path class="wa" d="M${x + 46} 62H${y - 46}"/><path class="wp" pathLength="100" d="M${x + 46} 62H${y - 46}" style="animation-delay:-${k}s"/>`).join('')}${[[110, p, d.n], [500, 'hub', 'Ev merkezi'], [890, 'tel', 'Telefon']].map(([x, ic, n]) => `<circle cx="${x}" cy="62" r="44"/><path class="ic" transform="translate(${x} 62)" d="${ICON[ic]}"/><text x="${x}" y="142">${n}</text>`).join('')}<text class="s" x="305" y="42">${d.net}</text><text class="s" x="695" y="42">Ev ağı</text></svg><p class="netp"><span>${NETS[d.net]}</span> <span>Komutlar evin içinde kalır. İnternet yalnızca evden uzaktayken gerekir.</span></p>`); box.append(N);
    box.append(el('section', 'sec half', `<div><h2 class="big">Özellikler</h2><dl>${d.spec.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div><div><h2 class="big">Kurulum</h2><ol>${SETUP[p].map(s => `<li>${s}</li>`).join('')}</ol></div>`));
    box.append(el('div', 'pn big', `<a href="${link(a)}">${DEV[a].n}</a><a href="${link(b)}">${DEV[b].n}</a>`)); V.onpointerdown = e => { if (e.target.closest('button')) return; const o = [e.clientX, e.clientY, yaw, pit]; V.setPointerCapture(e.pointerId); V.onpointermove = q => { yaw = o[2] + (q.clientX - o[0]) * .008; pit = Math.max(-.35, Math.min(.9, o[3] + (q.clientY - o[1]) * .005)); }; V.onpointerup = V.onpointercancel = () => V.onpointermove = null; };
  };
  const pick = k => { pts.forEach((p, i) => { p.h.setAttribute('aria-pressed', i === k); p.bt.setAttribute('aria-pressed', i === k); }); const v = pts[k].v; if (v) { goal = [Math.abs(v.x) > .3 ? -Math.sign(v.x) * .55 : .12, .14]; } sound('tap'); };
  let goal = null;

  /* ---------- materials and helpers ---------- */
  let M, steel, dark, lac, pale, glass;
  const init = () => {
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__still }); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    S = new T.Scene(); const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .03).texture; C = new T.PerspectiveCamera(26, 1, .1, 50);
    keyL = new T.DirectionalLight('#FFF6EA', 1.7); keyL.position.set(3, 5, 4); keyL.castShadow = true; keyL.shadow.mapSize.setScalar(2048); keyL.shadow.radius = 7; keyL.shadow.bias = -.0004; keyL.shadow.normalBias = .02; Object.assign(keyL.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, far: 14 }); const rim = new T.DirectionalLight('#DCE8FF', 1.1); rim.position.set(-4, 3, -3); S.add(keyL, rim);
    M = (color, roughness = .5, metalness = 0, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, envMapIntensity: .75, ...o });
    const br = tx(512, 512, k => { k.fillStyle = '#808080'; k.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { const v = 95 + Math.random() * 70 | 0; k.fillStyle = `rgba(${v},${v},${v},.5)`; k.fillRect(Math.random() * 512 - 100, Math.random() * 512, 120 + Math.random() * 400, 1); } });
    steel = M('#B4B7BA', .34, 1, { roughnessMap: br, bumpMap: br, bumpScale: .0006 }); dark = M('#1B1C1E', .45, .2); lac = M('#0D0E0F', .16, 0, { clearcoat: 1, clearcoatRoughness: .06 }); pale = M('#E9EAEB', .55); glass = M('#0A0B0C', .06, 0, { clearcoat: 1, clearcoatRoughness: .03 });
    const fl = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: .34 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.name = 'floor'; S.add(fl);
  };
  const tx = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const pic = (w, h, f) => { const t = tx(w, h, f); t.encoding = T.sRGBEncoding; return t; };
  const ad = (g, m, x = 0, y = 0, z = 0, p = G) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const rb = (w, h, d, r = .05, s = 6) => new T.RoundedBoxGeometry(w, h, d, s, r), cy = (a, b, h, s = 96, o = false) => new T.CylinderGeometry(a, b, h, s, 1, o), turn = (p, s = 128) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), s);
  const flat = o => { o.rotation.x = Math.PI / 2; return o; };

  /* ---------- the seven models: each returns how it reacts to the state of the house ---------- */
  const BUILD = {
    lamba() {
      const shade = M('#F3F1EC', .7, 0, { emissive: '#FFB45E', emissiveIntensity: 0, side: 2 }), L = new T.PointLight('#FFB061', 0, 6, 1.6); L.position.set(0, 2.2, 0); G.add(L);
      ad(turn([[0, 0], [.38, 0], [.4, .015], [.4, .035], [.37, .055], [.07, .07], [.045, .1], [.03, .16]]), lac); ad(cy(.022, .022, 1.75), steel, 0, 1, 0); ad(cy(.036, .036, .07), dark, 0, 1.05, 0); ad(turn([[.02, 1.84], [.06, 1.85], [.13, 1.88], [.3, 1.98], [.46, 2.12], [.47, 2.125], [.455, 2.13], [.29, 2.0], [.12, 1.9], [.02, 1.875]]), shade); ad(cy(.075, .06, .1), steel, 0, 1.84, 0);
      const led = ad(new T.CircleGeometry(.12, 48), M('#fff', 1, 0, { emissive: '#FFD9A0', emissiveIntensity: 0 }), 0, 1.925, 0); led.rotation.x = -Math.PI / 2; led.castShadow = false;
      const cd = new T.CatmullRomCurve3([[.05, .03, -.34], [.2, .015, -.62], [.7, .015, -.7], [1.1, .015, -.4]].map(p => new T.Vector3(...p))); ad(new T.TubeGeometry(cd, 60, .012, 10), dark);
      return { mid: 1.08, dist: 6.4, floor: 0, go: () => ({ l: HS.salon / 100 }), up: s => { shade.emissiveIntensity = s.l * .85; led.material.emissiveIntensity = s.l * 3; L.intensity = s.l * 2.6; } };
    },
    termostat() {
      const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
      ad(rb(2.3, 2.3, .08, .04), pale, 0, 0, -.16).receiveShadow = true; flat(ad(cy(.86, .9, .14), dark, 0, 0, -.05)); const ring = new T.Group(); G.add(ring); const rg = flat(ad(turn([[.68, .0], [.84, 0], [.87, .03], [.87, .2], [.85, .25], [.8, .27], [.7, .27], [.67, .24], [.67, 0]]), steel, 0, 0, .0, ring)); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, o = ad(rb(.012, .03, .17, .004, 2), dark, Math.sin(a) * .868, Math.cos(a) * .868, .115, ring); o.rotation.z = -a; } ad(rb(.03, .1, .02, .008, 3), dark, 0, .75, .275, ring);
      flat(ad(cy(.665, .665, .2), glass, 0, 0, .1)); const f = ad(new T.CircleGeometry(.6, 96), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, .203); f.castShadow = false; ad(new T.SphereGeometry(.018, 20, 14), glass, 0, -.8, .275); let old;
      return { mid: 0, dist: 5.6, go: () => ({ t: HS.temp }), up: s => { ring.rotation.z = -(s.t - 22) * .39; const v = Math.round(s.t * 2) / 2; if (v + lang === old) return; old = v + lang; k.fillStyle = '#0B0C0D'; k.fillRect(0, 0, 512, 512); k.lineCap = 'round'; k.lineWidth = 16; k.strokeStyle = '#3A3C3F'; k.beginPath(); k.arc(256, 256, 214, 2.36, 7.07); k.stroke(); k.strokeStyle = '#fff'; k.beginPath(); k.arc(256, 256, 214, 2.36, 2.37 + (v - 16) / 12 * 4.7); k.stroke(); k.fillStyle = '#fff'; k.textAlign = 'center'; k.font = '700 150px Archivo,sans-serif'; k.fillText(deg(v), 270, 305); k.font = '500 34px Archivo,sans-serif'; k.fillStyle = '#C9CCCF'; k.fillText(v >= 21 ? L('Isıtıyor', 'Heating') : L('Beklemede', 'Idle'), 256, 372); t.needsUpdate = true; } };
    },
    perde() {
      const w = 2.3, sky = pic(256, 256, k => { const g = k.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8FA6BA'); g.addColorStop(.6, '#D9DEE0'); g.addColorStop(1, '#B7BABB'); k.fillStyle = g; k.fillRect(0, 0, 256, 256); });
      const fr = M('#2A2C2E', .4, .5); [[0, 1.02, w + .2, .1], [0, -1.02, w + .2, .1], [-w / 2 - .05, 0, .1, 2.1], [w / 2 + .05, 0, .1, 2.1], [0, 0, .06, 2.1]].forEach(([x, y, a, b]) => ad(rb(a, b, .14, .015, 3), fr, x, y, -.08)); const p = ad(new T.PlaneGeometry(w, 2), new T.MeshBasicMaterial({ map: sky }), 0, 0, -.12); p.castShadow = false; ad(rb(w + .16, .17, .2, .03), steel, 0, .99, .1);
      const sl = M('#D5D7D9', .32, .75), N = 26, a = [...Array(N)].map(() => ad(rb(w, .012, .1, .005, 2), sl, 0, 0, .1)), bar = ad(rb(w + .02, .06, .11, .02), steel, 0, 0, .1), rope = [-.8, .8].map(x => ad(cy(.006, .006, 1, 8), pale, x, 0, .16));
      return { mid: 0, dist: 6, go: () => ({ b: HS.blind / 100 }), up: s => { const len = .12 + s.b * 1.74; a.forEach((o, i) => { o.position.y = .89 - len * (i + 1) / (N + 1); o.rotation.x = .25 + s.b * .75; }); bar.position.y = .87 - len; if (pts[2] && pts[2].v) pts[2].v.y = .87 - len; rope.forEach(o => { o.scale.y = len; o.position.y = .9 - len / 2; }); } };
    },
    tv() {
      const body = M('#2A2B2D', .5, .15), on = pic(1024, 768, k => { const g = k.createLinearGradient(0, 0, 0, 768); g.addColorStop(0, '#26313D'); g.addColorStop(.52, '#D58A4E'); g.addColorStop(.56, '#F2C48D'); g.addColorStop(.57, '#2D3338'); g.addColorStop(1, '#101315'); k.fillStyle = g; k.fillRect(0, 0, 1024, 768); k.fillStyle = '#FBE3BC'; k.beginPath(); k.arc(660, 400, 62, 0, 7); k.fill(); k.fillStyle = '#1B2126'; k.beginPath(); k.moveTo(0, 430); [[120, 350], [260, 410], [400, 290], [560, 431]].forEach(p => k.lineTo(...p)); k.lineTo(0, 432); k.fill(); k.fillStyle = 'rgba(251,227,188,.35)'; for (let i = 0; i < 12; i++) k.fillRect(620 - i * 4 + (i % 3) * 14, 446 + i * 20, 70 + i * 6, 5); });
      ad(rb(2.3, 1.95, .62, .09, 8), body, 0, .02, .22); const back = ad(rb(1.9, 1.5, .55, .16, 8), body, 0, -.08, -.2), b2 = ad(rb(1.3, 1.05, .5, .16, 8), body, 0, -.16, -.5);
      ad(rb(2.02, 1.5, .06, .05), lac, 0, .17, .53); const sg = new T.PlaneGeometry(1.78, 1.3, 40, 30), p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .055 * (1 - (p.getX(i) / .89) ** 2 * .5 - (p.getY(i) / .65) ** 2 * .5)); sg.computeVertexNormals(); const m = M('#050506', .12, 0, { emissive: '#fff', emissiveMap: on, emissiveIntensity: 0, clearcoat: 1, clearcoatRoughness: .05 }); ad(sg, m, 0, .17, .562).castShadow = false;
      for (let i = 0; i < 16; i++) ad(rb(.018, .16, .02, .006, 2), dark, -.95 + i * .045, -.77, .535); [.62, .76, .9].forEach(x => flat(ad(cy(.035, .035, .04, 40), steel, x, -.77, .545))); const led = ad(new T.SphereGeometry(.014, 16, 12), M('#fff', .4, 0, { emissive: '#fff' }), .45, -.77, .54); const L = new T.PointLight('#FFC58C', 0, 4); L.position.set(0, .2, 1.4); G.add(L); ad(rb(1.7, .06, .5, .02), dark, 0, -.98, .1);
      return { mid: 0, dist: 6.6, floor: -1.01, go: () => ({ v: HS.tv }), up: s => { m.emissiveIntensity = s.v * 1.05; L.intensity = s.v * .5; led.material.emissiveIntensity = .3 + s.v * 1.5; } };
    },
    kilit() {
      ad(rb(1.7, 2.5, .16, .02, 3), M('#3A3C3F', .55, .1), -.42, 0, -.17); ad(rb(.5, 2.5, .2, .02, 3), M('#8F9396', .5, .2), .78, 0, -.18); ad(rb(.6, 1.72, .17, .07, 8), steel, -.1, 0, 0); ad(rb(.5, .84, .02, .045, 6), glass, -.1, .36, .088);
      const k = pic(400, 672, k => { k.fillStyle = '#0B0C0D'; k.fillRect(0, 0, 400, 672); k.fillStyle = '#fff'; k.font = '600 74px Archivo,sans-serif'; k.textAlign = 'center'; ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''].forEach((c, i) => k.fillText(c, 80 + i % 3 * 120, 200 + Math.floor(i / 3) * 135)); }), f = ad(new T.PlaneGeometry(.42, .7), new T.MeshBasicMaterial({ map: k }), -.1, .35, .0995); f.castShadow = false;
      const led = ad(rb(.2, .018, .01, .004, 3), M('#fff', .4, 0, { emissive: '#fff', emissiveIntensity: 1.5 }), -.1, .69, .1); flat(ad(cy(.13, .14, .06), steel, -.1, -.52, .1)); const h = new T.Group(); h.position.set(-.1, -.52, .2); G.add(h); flat(ad(cy(.055, .055, .2), steel, 0, 0, -.04, h)); ad(rb(.66, .1, .07, .034, 8), steel, -.25, 0, .08, h);
      const bolt = ad(rb(.4, .17, .1, .02), M('#D8DADC', .2, 1), .3, .1, -.02); ad(rb(.12, .5, .13, .015), steel, .6, .1, -.05);
      return { mid: 0, dist: 6, go: () => ({ k: HS.lock }), up: s => { bolt.position.x = .12 + s.k * .28; h.rotation.z = (1 - s.k) * .6; led.material.emissive.set(s.k > .5 ? '#ffffff' : '#FF9A3C'); } };
    },
    hoparlor() {
      ad(rb(1.04, 2, .8, .05, 8), lac); ad(rb(.92, 1.86, .03, .02), dark, 0, 0, .4); const cone = M('#26282A', .75), rub = M('#101112', .85); const mk = (r, y) => { const g = new T.Group(); g.position.set(0, y, .415); G.add(g); flat(ad(turn([[r, 0], [r * 1.16, 0], [r * 1.16, .02], [r * 1.1, .035], [r, .03]]), steel, 0, 0, 0, g)); const m = new T.Group(); g.add(m); flat(ad(new T.TorusGeometry(r * .9, r * .09, 24, 96), rub, 0, 0, .012, m)).rotation.x = 0; const c = ad(turn([[0, 0], [r * .3, .0], [r * .84, r * .3]]), cone, 0, 0, -r * .28, m); cone.side = 2; c.rotation.x = Math.PI / 2; const s = ad(new T.SphereGeometry(r * .32, 40, 24, 0, 7, 0, 1.25), steel, 0, 0, -r * .3, m); s.rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; flat(ad(cy(.012, .012, .012, 16), dark, Math.sin(a) * r * 1.09, Math.cos(a) * r * 1.09, .032, g)); } return m; };
      const lo = mk(.36, -.38), hi = mk(.17, .56); flat(ad(cy(.06, .06, .03, 40), dark, .33, .82, .41)); ad(rb(.22, .016, .01, .004, 2), steel, 0, .84, .418); [-.38, .38].forEach(x => [-.28, .28].forEach(z => ad(cy(.05, .04, .06, 32), dark, x, -1.02, z)));
      return { mid: 0, dist: 6.4, floor: -1.05, go: () => ({ m: HS.music * HS.vol / 100 }), up: (s, t) => { lo.position.z = s.m * .035 * Math.sin(t * 34) * (.6 + .4 * Math.sin(t * 6.8)); hi.position.z = s.m * .008 * Math.sin(t * 60); } , busy: () => HS.music };
    },
    kamera() {
      flat(ad(cy(.46, .48, .09), pale, 0, 0, -.72)); flat(ad(cy(.11, .16, .3), steel, 0, 0, -.55)); ad(new T.SphereGeometry(.17, 48, 32), steel, 0, 0, -.36); const h = new T.Group(); h.position.set(0, 0, -.36); G.add(h); const b = flat(ad(turn([[0, -.12], [.28, -.12], [.4, -.05], [.44, .06], [.44, .84], [.42, .9], [.38, .92], [0, .92]]), pale, 0, 0, .15, h)); flat(ad(cy(.375, .375, .04), glass, 0, 0, 1.065, h)); flat(ad(turn([[.17, 0], [.24, 0], [.24, .05], [.21, .07], [.17, .06]]), steel, 0, 0, 1.08, h)); ad(new T.SphereGeometry(.2, 48, 24, 0, 7, 0, .95), M('#0B1016', .03, .2, { clearcoat: 1, envMapIntensity: 1.8 }), 0, 0, .99, h).rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; flat(ad(cy(.018, .018, .006, 20), dark, Math.sin(a) * .305, Math.cos(a) * .305, 1.087, h)); }
      const led = ad(new T.SphereGeometry(.018, 20, 14), M('#fff', .4, 0, { emissive: '#FF9A3C' }), .0, .345, 1.085, h); ad(rb(.62, .05, .75, .024), pale, 0, .43, .72, h);
      return { mid: 0, dist: 5.8, yaw: .75, go: () => ({ c: HS.cam }), up: s => { h.rotation.x = (1 - s.c) * .75; led.material.emissiveIntensity = s.c * 3; } };
    }
  };
  const draw = () => {
    const p = R.domElement.parentElement; if (!p || !p.clientWidth) return; const w = p.clientWidth, h = p.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (R.domElement.width !== Math.round(w * r) || R.domElement.height !== Math.round(h * r)) { R.setPixelRatio(r); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); }
    const t = (performance.now() - t0) / 1000, g = live.go(); for (const k in g) st[k] = st[k] === undefined || RM ? g[k] : st[k] + (g[k] - st[k]) * .13; live.up(st, RM ? 0 : t);
    if (goal) { yaw += (goal[0] - yaw) * .09; pit += (goal[1] - pit) * .09; if (Math.abs(goal[0] - yaw) < .005) goal = null; }
    const D = live.dist * Math.max(1, 1.02 / C.aspect); C.position.set(Math.sin(yaw) * Math.cos(pit) * D, live.mid + Math.sin(pit) * D, Math.cos(yaw) * Math.cos(pit) * D); C.lookAt(0, live.mid, 0); C.updateMatrixWorld(); R.render(S, C);
    pts.forEach(q => { v.copy(q.v).project(C); q.h.style.left = (v.x + 1) / 2 * w + 'px'; q.h.style.top = (1 - v.y) / 2 * h + 'px'; });
  };
  const loop = () => { if (id === null) return; draw(); raf = requestAnimationFrame(loop); };
  onLang.push(() => onLang.label && onLang.label());
  return {
    open(p) { cancelAnimationFrame(raf); id = p; if (!T) { if (window.THREE) { T = window.THREE; T.ColorManagement.legacyMode = false; v = new T.Vector3(); } else load3D().then(() => id && Product.open(id)).catch(() => {}); } if (T && !R) try { init(); } catch (e) { console.error(e); R = null; } if (R) { if (G) { S.remove(G); G.traverse(o => o.geometry && o.geometry.dispose()); } G = new T.Group(); S.add(G); st = {}; live = BUILD[p](); const f = S.getObjectByName('floor'); f.visible = live.floor !== undefined; f.position.y = live.floor || 0; yaw = live.yaw || .5; pit = .16; goal = null; t0 = performance.now(); } pageOf(p); translate(box); if (R) window.__still ? draw() : loop(); },
    close() { id = null; cancelAnimationFrame(raf); }, draw: (a, b) => { if (a !== undefined) { yaw = a; pit = b; } for (let i = 0; i < 30; i++) draw(); }
  };
})();
