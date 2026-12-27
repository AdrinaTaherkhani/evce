# Evce

Evce, evdeki cihazları tek yerden yöneten akıllı ev sisteminin web sitesidir. Ziyaretçi evi üstten görür, lambaları tek tek açıp kapatır ve bütün cihazları telefon panelinden yönetir.

Akdeniz Üniversitesi, Web Tasarımı dersi final projesi.

## Sayfalar

- **Ev:** 3D ev, cihazlar ve bağlantıları
- **Tahta:** Türkçe ve İngilizce el yazısını okuyan, evi ayarlayan yazı tahtası
- **Evini kur:** altı renk grubu, cihaz seçimi ve tasarım gönderme formu
- **İletişim:** iletişim formu
- **Ürünler:** lamba, termostat, perde, TV, kilit, hoparlör ve kamera için 3D model, bağlantı ve kurulum
- **Hakkımızda:** marka ve proje bilgisi
- **404:** fişi çekilmiş ev; ziyaretçi fişi prize takınca ışıklar yanar

Site Türkçe ve İngilizce çalışır, dil menüdeki TR / EN düğmesiyle değişir. Formlar formsubmit.co üzerinden e-posta ile iletilir.

## Dosyalar

- Her sayfanın kendi `.html` dosyası, başlığı ve açıklaması var
- `sitemap.xml`, `robots.txt`, `llms.txt`, `og.jpg` arama motorları, yapay zeka araçları ve paylaşım için
- `core.js` ortak durum ve ürün bilgileri
- `sounds.js` her ürünün sesleri
- `lang.js` İngilizce metinler ve dil değiştirme
- `lost.js`, `404.html` 404 sayfası
- `house.js` 3D ev
- `products.js` ürün modelleri
- `reader.js`, `hand.json` el yazısı okuma modeli
- `board.js` tahta
- `app.js` sayfalar, menü, telefon paneli ve formlar

## Teknolojiler

- HTML, CSS, JavaScript
- [Three.js](https://threejs.org) 0.147
- Yazı tipi: Archivo (Google Fonts)

## Kurulum

Depoyu indir, klasörde `python3 -m http.server` çalıştır ve tarayıcıda `localhost:8000` adresini aç. Dosyayı çift tıklayarak açarsan el yazısı modeli yüklenmez.

## Yapay zeka kullanımı

Tasarım denemeleri ve kodun ilk sürümü Claude ile birlikte hazırlandı.

## Canlı site

https://adrinataherkhani.github.io/evce/
