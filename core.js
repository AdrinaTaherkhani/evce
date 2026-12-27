/* Evce: shared state, product data and sounds. Loaded first by every other file. */
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('evce-' + k)); } catch (e) { return null; } },
  put(k, v) { try { localStorage.setItem('evce-' + k, JSON.stringify(v)); } catch (e) {} }
};

/* language: L picks the right one of two sentences */
let lang = store.get('dil') === 'en' ? 'en' : 'tr';
const L = (tr, en) => lang === 'en' ? en : tr;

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
    if (k === 'lock') sound(v ? 'kilit' : 'ac');
    else if (k === 'blind') sound('perde');
    else if (typeof old === 'number' && (!old !== !v) && k !== 'vol' && k !== 'power') sound(v ? 'on' : 'off');
  }
  if (k === 'music' || k === 'vol') melody();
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

/* sounds, made in the browser */
let ac;
const audio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} return ac; };
const tone = (f, t, d, g, type = 'sine', f2) => { const o = ac.createOscillator(), a = ac.createGain(), t0 = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d); a.gain.setValueAtTime(.0001, t0); a.gain.exponentialRampToValueAtTime(g, t0 + .004); a.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(a).connect(ac.destination); o.start(t0); o.stop(t0 + d + .02); };
const noise = (t, d, g, f, q = 1) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const s = ac.createBufferSource(), k = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; a.gain.value = g; s.connect(k).connect(a).connect(ac.destination); s.start(ac.currentTime + t); };
const sound = n => {
  if (!audio()) return;
  if (n === 'on') { noise(0, .02, .5, 3200, 2); tone(1320, .015, .5, .07); tone(1980, .02, .38, .035); }
  if (n === 'off') { noise(0, .02, .5, 2200, 2); tone(880, .015, .32, .06, 'sine', 620); }
  if (n === 'kilit') { noise(0, .05, .6, 900, 1.5); tone(170, .01, .1, .3, 'triangle', 90); noise(.17, .04, .9, 2400, 3); tone(120, .17, .16, .4, 'triangle', 60); tone(2600, .18, .22, .03); }
  if (n === 'ac') { noise(0, .04, .7, 2600, 3); tone(2200, .01, .16, .03); noise(.13, .06, .6, 700, 1.4); tone(140, .13, .14, .3, 'triangle', 200); }
  if (n === 'perde') for (let i = 0; i < 6; i++) noise(i * .045, .035, .16, 1500 + i * 120, 2);
  if (n === 'tik') noise(0, .012, .35, 4200, 3);
};
let mt, mi = 0;
const melody = () => {
  clearInterval(mt); if (!HS.music || !HS.power || !audio()) return;
  const nt = [261.6, 329.6, 392, 493.9, 440, 392, 329.6, 293.7];
  const play = () => { const f = nt[mi++ % 8], g = HS.vol / 100 * .13 + .0002; tone(f, 0, 1.3, g, 'triangle'); tone(f / 2, 0, 1.3, g * .7, 'triangle'); };
  play(); mt = setInterval(play, 460);
};
