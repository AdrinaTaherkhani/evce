/* Evce: shared state, product data and sounds. Loaded first by every other file. */
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('evce-' + k)); } catch (e) { return null; } },
  put(k, v) { try { localStorage.setItem('evce-' + k, JSON.stringify(v)); } catch (e) {} }
};

/* three.js is big, so it is only fetched when a 3D scene is about to be shown */
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/'; let lib;
const load3D = () => lib = lib || ['build/three.min.js', 'examples/js/environments/RoomEnvironment.js', 'examples/js/geometries/RoundedBoxGeometry.js'].reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = CDN + f; s.onload = ok; s.onerror = no; document.head.append(s); })), Promise.resolve());

/* language: L picks the right one of two sentences */
let lang = store.get('dil') === 'en' ? 'en' : 'tr';
const L = (tr, en) => lang === 'en' ? en : tr;

/* addresses: on the real site every page has its own file (tahta.html), in the preview pages use #tahta */
const FILES = !!document.body.dataset.page;
const link = id => !FILES ? '#' + id : id === 'ana' ? './' : id + '.html';
/* pages change like a blind being opened, in browsers that can do it; everywhere else the page simply changes */
const turn = f => { if (RM || !document.startViewTransition || document.hidden) { f(); return Promise.resolve(); } const t = document.startViewTransition(f); t.ready.catch(() => {}); t.finished.catch(() => {}); return t.updateCallbackDone; };
const go = id => { if (!FILES) { location.hash = id; return Promise.resolve(); } history.pushState(null, '', link(id)); return turn(route); };

/* the house */
const LAMPS = [
  { id: 'salon', n: 'Salon', en: 'living room', p: [-2.5, 2.14, -.75] },
  { id: 'mutfak', n: 'Mutfak', en: 'kitchen', p: [-.95, 1.32, -5.02] },
  { id: 'yatak', n: 'Yatak odası', en: 'bedroom', p: [-7.6, .92, 1.45] },
  { id: 'cocuk', n: 'Çocuk odası', en: 'kids room', p: [7.35, 2.0, -4.75] },
  { id: 'calisma', n: 'Çalışma odası', en: 'study', p: [4.72, 1.22, 3.4] }
];
const HS = { salon: 80, mutfak: 60, yatak: 0, cocuk: 60, calisma: 0, temp: 21, blind: 30, tv: 1, lock: 1, music: 0, vol: 50, cam: 1, night: 0, power: 1 };
Object.assign(HS, store.get('durum') || {}, { music: 0, power: 1 });
const watchers = [];
const watch = f => { watchers.push(f); f(HS, null); };
/* every control on the site goes through here, so the map, the phone and the product pages always agree */
const set = (k, v, quiet) => {
  if (HS[k] === v) return;
  const old = HS[k]; HS[k] = v;
  if (!quiet) {
    if (['lock', 'blind', 'temp', 'cam', 'tv'].includes(k)) sound(k, v);
    else if (LAMPS.some(l => l.id === k) && !old !== !v) sound('lamp', v);
    else if (k === 'night') sound('tap');
  }
  if (k === 'music' || (k === 'vol' && !HS.music)) melody();
  store.put('durum', HS);
  watchers.forEach(f => f(HS, k));
};
const lampsOn = () => LAMPS.filter(l => HS[l.id] > 0).length;
const deg = t => L(String(t).replace('.', ','), String(t)) + '°';
const pct = v => L('%' + v, v + '%');
const status = {
  lamba: () => lampsOn() ? L(`${lampsOn()} lamba açık`, `${lampsOn()} ${lampsOn() > 1 ? 'lamps' : 'lamp'} on`) : L('Hepsi kapalı', 'All off'),
  termostat: () => deg(HS.temp) + 'C',
  perde: () => HS.blind === 0 ? L('Açık', 'Open') : HS.blind === 100 ? L('Kapalı', 'Closed') : L(`%${HS.blind} kapalı`, `${HS.blind}% closed`),
  tv: () => HS.tv ? L('Açık', 'On') : L('Kapalı', 'Off'),
  kilit: () => HS.lock ? L('Kilitli', 'Locked') : L('Kilit açık', 'Unlocked'),
  hoparlor: () => HS.music ? L(`Çalıyor, ses %${HS.vol}`, `Playing, volume ${HS.vol}%`) : L('Kapalı', 'Off'),
  kamera: () => HS.cam ? L('Kayıtta', 'Recording') : L('Kapalı', 'Off'),
  tahta: () => 'Hazır'
};

/* products */
const DEV = {
  lamba: { n: 'Lamba', t: 'Her odanın ışığını ayrı ayrı yönetir.', d: 'Beş odadaki lambaları tek tek açar, kapatır ve parlaklığını ayarlarsın. Işık yumuşakça artar ve azalır, göz yormaz.', net: 'Zigbee',
    pts: [['Işık başlığı', 'LED modül yukarı doğru aydınlatır. Işık tavandan yansır ve odaya eşit yayılır.', [0, 2.02, 0]], ['Gövde', 'Fırçalanmış çelik boru, kabloyu içinde taşır.', [0, 1.05, 0]], ['Taban', 'Zigbee alıcısı tabandadır. Komut ev merkezinden buraya gelir.', [.18, .06, .1]]],
    spec: [['Bağlantı', 'Zigbee 3.0'], ['Güç', 'Şebeke, 12 W LED'], ['Işık rengi', '2700 K, sıcak beyaz'], ['İnternetsiz', 'Çalışır']] },
  termostat: { n: 'Termostat', t: 'Evin sıcaklığını ayarlar.', d: 'Halkayı çevirerek 16 ile 28 derece arasında seçim yaparsın. Evden çıktığında ısıtmayı kendisi kısar.', net: 'Thread',
    pts: [['Döner halka', 'Halka her yarım derecede bir adım atar.', [.62, .55, .2]], ['Ekran', 'Seçtiğin sıcaklığı ve ısıtma durumunu gösterir.', [0, -.36, .22]], ['Sensör', 'Odanın sıcaklığını ve nemini ölçer.', [0, -.72, .22]]],
    spec: [['Bağlantı', 'Thread, Matter'], ['Güç', 'Kombi hattı'], ['Aralık', '16 ile 28 °C'], ['İnternetsiz', 'Çalışır']] },
  perde: { n: 'Perde', t: 'Gün ışığını ve sıcaklığı dengeler.', d: 'Jaluziyi istediğin yüksekliğe getirirsin. Gün batımında kapanır, sıcaklığı içeride tutar.', net: 'Zigbee',
    pts: [['Motor', 'Sessiz motor üst kasanın içindedir.', [-.9, .98, .1]], ['Lameller', 'Alüminyum lameller birlikte döner ve toplanır.', [.2, .3, .08]], ['Alt çubuk', 'Dengeyi sağlar, engel görünce durur.', [.7, -.4, .1]]],
    spec: [['Bağlantı', 'Zigbee 3.0'], ['Güç', 'Şarjlı pil, 6 ay'], ['Genişlik', '60 ile 240 cm'], ['İnternetsiz', 'Çalışır']] },
  tv: { n: 'TV', t: 'İzlemeye başladığında oda hazırlanır.', d: 'Televizyon açıldığında ev merkezine haber verir. Işıklar ve perde film düzenine geçebilir.', net: 'Wi-Fi',
    pts: [['Ekran', 'Klasik gövde içinde yeni nesil panel.', [0, .15, .62]], ['Alıcı', 'Wi-Fi alıcısı ön panelin arkasındadır.', [.62, -.72, .6]], ['Gövde', 'Doksanların tasarımından esinlenen mat kasa.', [-.9, .7, 0]]],
    spec: [['Bağlantı', 'Wi-Fi 6'], ['Güç', 'Şebeke'], ['Düzen', 'Film, müzik, gece'], ['İnternetsiz', 'Yerel kontrol']] },
  kilit: { n: 'Kilit', t: 'Kapıyı telefondan ya da şifreyle açar.', d: 'Kapının durumunu her yerden görürsün. Herkes çıktığında kendi kendine kilitlenir.', net: 'Thread',
    pts: [['Tuş takımı', 'Telefonun yanında yoksa şifreyle girersin.', [.14, .72, .1]], ['Sürgü', 'Motor çelik sürgüyü bir saniyede iter.', [.62, .1, 0]], ['Kol', 'İçeriden her zaman elle açılır.', [-.1, -.52, .3]]],
    spec: [['Bağlantı', 'Thread, Matter'], ['Güç', '4 adet AA pil, 1 yıl'], ['Giriş', 'Telefon, şifre, anahtar'], ['İnternetsiz', 'Çalışır']] },
  hoparlor: { n: 'Hoparlör', t: 'Müziği odaya göre ayarlar.', d: 'Sesi telefondan açar, kısar ve durdurursun. Kapı çaldığında müziği kendisi kısar.', net: 'Wi-Fi',
    pts: [['Tiz sürücü', 'İnce sesleri net verir.', [0, .55, .42]], ['Bas sürücü', 'Derin sesleri verir. Müzik çalarken hareketini görebilirsin.', [0, -.35, .42]], ['Kabin', 'Siyah lake ahşap kabin titreşimi azaltır.', [-.48, .95, 0]]],
    spec: [['Bağlantı', 'Wi-Fi 6'], ['Güç', 'Şebeke, 60 W'], ['Kontrol', 'Telefon, tahta'], ['İnternetsiz', 'Yerel müzik']] },
  kamera: { n: 'Kamera', t: 'Evi izler, görüntüyü evde saklar.', d: 'Kamerayı istediğin an kapatırsın. Kapandığında merceği aşağı döner, böylece kapalı olduğunu görürsün.', net: 'Wi-Fi',
    pts: [['Mercek', 'Geniş açıyla bütün odayı görür.', [0, .1, .78]], ['Eklem', 'Kapalıyken kamerayı aşağı çevirir.', [0, -.3, -.2]], ['Durum ışığı', 'Kayıt sırasında yanar.', [.24, .3, .6]]],
    spec: [['Bağlantı', 'Wi-Fi 6'], ['Güç', 'PoE ya da adaptör'], ['Kayıt', 'Ev merkezinde, 7 gün'], ['İnternetsiz', 'Kayda devam eder']] }
};
const NETS = { Zigbee: 'Düşük güçle çalışan ev ağı. Cihazlar sinyali birbirine aktarır.', Thread: 'Küçük cihazlar için hızlı ve güvenli ev ağı.', 'Wi-Fi': 'Görüntü ve ses gibi büyük veriler için kullanılır.' };

/* sounds: which event plays what. The sounds themselves are in sounds.js */
let ac, snd;
const audio = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); snd = makeSounds(ac); } if (ac.state === 'suspended') ac.resume(); } catch (e) {} return snd; };
const lastPlay = {}, sound = (n, v = 1) => { const t = performance.now(), gap = { blind: 420, temp: 45 }[n] || 0; if (gap && t - (lastPlay[n] || -1e4) < gap) return; lastPlay[n] = t; try { audio()?.play(n, v); } catch (e) {} };
let mt, mi = 0;
const melody = () => {
  clearInterval(mt); if (!HS.music || !HS.power || !audio()) return;
  const t = snd.tune(), step = () => t.step(mi++, HS.vol / 100); step(); mt = setInterval(step, t.ms);
};
