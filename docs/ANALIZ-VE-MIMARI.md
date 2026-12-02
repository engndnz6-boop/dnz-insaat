# DNZ İnşaat — Aşama 1 ve 2: Analiz Raporu ve Mimari Plan

Tarih: 2 Aralık 2026 · Kapsam kararı (kullanıcı): **OneDrive ile devam, üyelik/giriş yok. Ziyaretçi ürünleri görür, sepete ekler, siparişi WhatsApp'tan iletir.**

## 1. Mevcut durum (özet)

Next.js 15 + React 19 + TypeScript + Tailwind. Veriler OneDrive'da JSON dosyaları (`products.json`, `catalog.json`, `imalat-sistemleri.json`, `teklif-talepleri.json`, `site-settings.json`), görseller ve PDF'ler `images/` ve `pdfs/` klasörlerinde. Tek yönetici şifresiyle çalışan admin paneli: ürün, kategori, katalog PDF, imalat sistemleri hesabı, teklif talepleri, site ayarları. Ziyaretçi tarafı: katalog, ürün sayfası, sepet, teklif formu (kayıt + e-posta + WhatsApp), imalat metraj sayfası, yeni kurumsal ana sayfa.

Çalışan ve korunacaklar: admin paneli, OneDrive kalıcılığı, imalat hesap motoru (DnzHesap ile doğrulanmış), teklif talepleri, SEO yapısı (JSON-LD, sitemap).

Olmayanlar: PWA (manifest/service worker yok), test, hata kaydı, yedekleme, güvenlik başlıkları, proje detay sayfası, çoklu fotoğraf galerisi, stok/min. sipariş.

## 2. Güvenlik ve doğruluk bulguları (öncelik sırasıyla)

| # | Bulgu | Risk | Düzeltme |
|---|---|---|---|
| 1 | `/api/onedrive-file` kimlik doğrulamasız ve OneDrive'ın **tamamından** öğe okuyabiliyor (`/me/drive/items/{id}`); DNZ-Site klasörüyle sınırlı değil | Yüksek | Yalnızca DNZ-Site klasörü altındaki öğelere izin ver |
| 2 | Ödeme sayfasında **sahte kart ödemesi** (`processMockPayment`) ve **sahte IBAN** (`TR00 0000…`) var; sipariş "ödendi" görünebiliyor | Yüksek | Kart seçeneğini kaldır; sepet → WhatsApp siparişi; gerçek IBAN yalnız sen verirsen |
| 3 | Admin oturum jetonu şifreden türeyen sabit HMAC; süresi sunucuda dolmuyor, iptal edilemiyor, çalınırsa şifre değişene kadar geçerli | Yüksek | Rastgele, imzalı, süreli oturum (JWT benzeri) + çıkışta geçersiz kılma |
| 4 | Giriş ve teklif formunda **hız sınırı yok** (şifre deneme, spam, formsubmit/OneDrive'a yazma suistimali) | Yüksek | IP başına sınır + bal tuzağı alanı |
| 5 | `/api/image-proxy` herkese açık; iç ağ engelleme listesi eksik (172.16–31.x, IPv6, DNS yönlendirme, yönlendirmeyi takip) | Orta | Yalnız izinli alan adları (OneDrive, i.ibb.co) + boyut sınırı |
| 6 | Yüklemede tür kontrolü `kind=image` ile atlanabiliyor (yalnız admin) | Orta | Dosya imzası (magic bytes) kontrolü, izinli uzantılar |
| 7 | Ürün kaydı tüm diziyi istemciden yazıyor; doğrulama yok, iki kişi aynı anda kaydederse biri ezilir; yedek yok | Orta | Şema doğrulama, ETag ile çakışma koruması, her kayıtta tarihli yedek |
| 8 | Veri yokken **örnek ürün ve projeler** (İstanbul konumlu, Unsplash fotoğraflı) gerçek DNZ işi gibi görünüyor | Orta | "Örnek" rozeti ya da gizleme; gerçek fotoğraf gelene kadar demo işaretli |
| 9 | Güvenlik başlıkları yok (CSP, X-Frame-Options, Referrer-Policy) | Orta | `next.config` başlıkları |
| 10 | Yükleme sınırı 4 MB, sıkıştırma yok; büyük telefon fotoğrafları sorun çıkarır | Düşük | Tarayıcıda yeniden boyutlandırma (≈1600 px, WebP) |
| 11 | Hata kaydı yok | Düşük | Sunucu hatalarını OneDrive `loglar/` altına özetle yaz |

## 3. Mimari (OneDrive tabanlı, girişsiz)

Prensip: **veri erişimi tek katmandan geçsin.** Şu an API'ler doğrudan OneDrive dosyası okuyor/yazıyor. Bunları bir "depo" (repository) katmanına alırız: bugün OneDrive JSON, yarın istenirse Supabase. Böylece büyüyünce siteyi baştan yazmak gerekmez.

```
Ziyaretçi ── Next.js (Vercel) ── depo katmanı ── OneDrive (JSON + görseller + PDF)
Admin ────── oturum (imzalı, süreli) ───────────┘
Sipariş ──── Sepet ── WhatsApp mesajı + sipariş kaydı (siparisler.json)
```

**OneDrive klasör düzeni**
```
DNZ-Site/
  veri/  urunler.json  kategoriler.json  projeler.json  siparisler.json
         teklifler.json  hizmetler.json  ayarlar.json  imalat.json
  yedek/ 2026-12-02/…   (her kayıtta ilgili dosyanın kopyası, son 30 gün)
  gorseller/urunler/  gorseller/projeler/<proje-id>/  pdf/
  loglar/
```

**Veri modeli (JSON, `schemaVersion` alanlı)**
- Ürün: mevcut alanlar + `barkod`, `marka`, `model`, `stok`, `minSiparis`, `kdvOrani`, `yayinda`, `varyantlar[]` (ad, kod, ebat, renk, fiyat, stok).
- Proje: `id, slug, ad, kategori, il, ilce, uygulamaTuru, aciklama, malzemeler, alanM2, baslangic, bitis, durum, firmaAdi?, teknikDetay, kapak, oncekiFotolar[], sonrakiFotolar[], galeri[], video, seoBaslik, seoAciklama, yayinTarihi, yayinda, demo`.
- Sipariş (WhatsApp): `id, tarih, musteriAd, telefon, adres, not, kalemler[], araToplam, kdv, toplam, durum (yeni / arandı / onaylandı / teslim / iptal)`. Fiyat doğrulaması **sunucuda** katalogdan yeniden hesaplanır; istemciden gelen fiyat esas alınmaz.

**Sipariş akışı (girişsiz):** Sepet → ad/telefon/adres/not → "Siparişi WhatsApp'tan gönder" → sunucu fiyatı doğrular, `siparisler.json`'a kaydeder, hazır mesajla WhatsApp'ı açar → admin panelinde sipariş listesi ve durum.

## 4. Kapsam dışı bırakılanlar (kullanıcı kararı)

Müşteri üyeliği ve paneli, firma bazlı/usta/bayi fiyatları, kademeli fiyat, online ödeme (iyzico/PayTR), faturalar, PDF teklif akışı, rol ve yetkili çoklu kullanıcı. Depo katmanı sayesinde bunlar ileride eklenebilir; şimdi kurulmayacak.

## 5. Yol haritası (her aşama sonunda derle + test + yayın)

1. **Güvenlik ve temizlik:** bulgu 1–9 (özellikle 1, 2, 3, 4). Sahte ödeme ve IBAN kalkar.
2. **Proje portföyü:** yeni proje modeli, admin'de çoklu fotoğraf/sürükle-bırak, önce/sonra, video, galeri (lightbox), proje detay sayfası, kategori filtresi. Gerçek fotoğraflar senden gelene kadar demo işaretli.
3. **Ürün kataloğu:** stok, min. sipariş, varyant, arama (ad, kod, marka, ebat), KDV alanları.
4. **Sepet → WhatsApp siparişi:** sunucu fiyat doğrulama, sipariş kaydı, admin sipariş yönetimi.
5. **Yönetim paneli ve cilalama:** gerçek veriyle genel bakış (veri yoksa grafik yok), yedekleme ekranı, PWA, yerel SEO sayfaları, hesaplama sonucunu PDF/Excel indirme, testler.

Her aşamada: derleme + TypeScript temiz + ziyaretçi ve admin akışı testi + masaüstü/mobil ekran kontrolü, sonra yayın.

## 6. Aşama 1 uygulama notları (2 Aralık 2026)

Yapıldı: bulgu 1, 2, 3, 4, 5, 6, 8, 9. Bulgu 7 (ETag/yedek) ürün veri katmanına dokunulan Aşama 3'te yapılacak. Bulgu 10–11 sonraki aşamalarda.

- Yönetici oturumu: rastgele, süreli (12 saat), imzalı jeton; `SameSite=Strict`. Eski jetonlar geçersiz olduğundan ilk girişte bir kez yeniden giriş istenir. İsteğe bağlı Vercel değişkeni: `SESSION_SECRET` (rastgele uzun metin; yoksa admin şifresinden türetilir).
- Hız sınırı: giriş 15 dk'da 8 deneme, teklif formu 10 dk'da 5 talep + gizli bal tuzağı alanı. Not: sunucu örneği başına çalışır; daha sert koruma için ileride Redis gerekir.
- `/api/onedrive-file` yalnızca DNZ-Site klasöründeki dosyaları verir. Canlıda görseller açılmazsa acil çıkış: Vercel'de `ONEDRIVE_FILE_SCOPE_CHECK=off`.
- `/api/image-proxy` yalnızca izinli adreslerden (OneDrive, ImgBB, Unsplash) görsel alır, 12 MB sınırı.
- Yükleme: dosya türü içerik imzasından doğrulanır (JPG, PNG, WebP, GIF, HEIC, PDF).
- Sahte kart ödemesi ve sahte IBAN kaldırıldı. Sepet → "Siparişi WhatsApp'tan gönder". Admin'deki sahte "Ödenen (mock)" kutusu kaldırıldı.
- Örnek ürün ve projeler "Örnek" rozetiyle işaretlendi.
- Güvenlik başlıkları eklendi; `/admin` arama motorlarından gizlendi.

## 7. Aşama 2 uygulama notları (2 Aralık 2026) — Proje portföyü

- Yeni veri dosyası: `DNZ-Site/projects.json`. Alanlar: ad, slug, uygulama türü, il/ilçe, açıklama, uygulanan işler, malzemeler, teknik detay, m², başlangıç/bitiş, durum, müşteri (göster/gizle), kapak, önce/sonra/galeri fotoğrafları, video, SEO başlığı/açıklaması, yayın tarihi, yayında, ana sayfada öne çıkar.
- **Veri kaybı yok:** `projects.json` henüz yokken, eski "imalat" ürün kayıtları (kind=project) otomatik proje olarak gösterilir. İlk kez bir proje kaydedildiğinde `projects.json` oluşur.
- Admin: Projeler menüsü (liste, yayına al/kaldır, sil) ve proje düzenleyici: çoklu fotoğraf, sürükle-bırak yükleme, sürükleyerek sıralama, kapak seçme, önce/sonra grupları, video (bağlantı ya da dosya), SEO alanları. Fotoğraflar tarayıcıda küçültülüp OneDrive `images/` klasörüne yüklenir.
- Ziyaretçi: `/projelerimiz` (türe göre filtre), `/proje/<slug>` (künye, açıklama, önce/sonra kaydırıcı, video, galeri + tam ekran büyük görüntüleme, benzer projeler, teklif/WhatsApp çağrısı), ana sayfada öne çıkan projeler. Sitemap, breadcrumb ve CreativeWork yapılandırılmış verisi eklendi.
- Demo projeler "Örnek görsel · DNZ işi değildir" rozetli, arama motorlarına kapalı ve sitemap dışı; ilk gerçek proje kaydedilince kalkar.
- Veri okuma 60 saniye önbellekli; kayıtta anında yenilenir.
- Ürün formundaki "İmalat / proje" seçeneği kaldırıldı; yönlendirme notu eklendi.
- Test: sahte OneDrive ile uçtan uca (proje oluşturma, 4 foto yükleme, kapak, listeleme, yayın, detay sayfası, galeri, önce/sonra, ana sayfa, mobil taşma yok). Gerçek OneDrive'da ilk deneme canlıda yapılmalı.

## 8. Aşama 3 uygulama notları (2 Aralık 2026) — Ürün kataloğu ve veri güvenliği

- **Yedek:** ürün, proje, kategori/katalog, imalat ve site ayarları kaydedilirken önce mevcut dosyanın kopyası `DNZ-Site/yedek/<ad>-<gün>-<saat>.json` olarak alınır (hafta döngülü, en fazla 168 dosya/ad). Bir hata olursa OneDrive'dan bu dosya geri yüklenebilir (Aşama 5'te ekrandan geri yükleme gelecek).
- **Çakışma koruması:** ürün listesi `updatedAt` ile okunur; kayıtta sürüm farklıysa (başka cihaz/sekme kaydetmişse) 409 döner ve kayıt ezilmez: "Ürünler başka bir yerde değiştirilmiş, sayfayı yenileyin". Kayıt başarısızsa ekran eski listeye döner ve hata gösterilir (önceden sessizce başarısız olabiliyordu).
- **Sunucu doğrulaması:** boş/bozuk liste reddedilir, sayılar sınırlanır, aynı adres (slug) tekrarlanmaz.
- **Yeni ürün alanları (hepsi isteğe bağlı):** stok adedi, minimum sipariş, KDV oranı, taslak (sitede gösterilmez), varyantlar (ebat/renk, kod, fiyat, stok). Ürün formunda "Stok ve satış" bölümü.
- **Ziyaretçi:** ürün sayfasında seçenek menüsü (varyant sepette ayrı kalem), "Stokta (son N adet)", "Tükendi/Stokta yok", minimum sipariş notu; sepet min. adetten aşağı inmez, stoktan fazla eklenmez. Taslak ürünler ziyaretçiye API'den, ürün sayfasından (404) ve sitemap'ten gizlenir.
- **Arama:** katalogda ad, kod, marka, model, kategori, ebat, desen ve varyant kodu/adına göre; Türkçe karakter ve büyük/küçük harf duyarsız; mobilde de en üstte görünür; `/katalog?q=...` ile açılabilir.
- **Önbellek:** ürün ve kategori okumaları 60 sn önbellekli, kayıtta etiketle yenilenir (canlıda "static → dynamic" 500 hatasını önlemek için).
- Test: sahte OneDrive ile API (kayıt, bayat sürüm çakışması, taslak filtresi) ve tarayıcı (arama, varyant seçimi, min. sipariş sepeti, taslak 404) doğrulandı.

## 9. Aşama 4 uygulama notları (2 Aralık 2026) — Sepet → WhatsApp siparişi

- **Akış:** Sepet → `/odeme` (ad, telefon, şehir, adres, not) → `POST /api/orders` → sunucu siparişi kaydeder → WhatsApp penceresi hazır mesajla açılır; açılmazsa başarı sayfasında "WhatsApp'ta mesajı gönder" düğmesi vardır.
- **Fiyat güvenliği:** istemciden yalnızca ürün kodu ve adet alınır; fiyat, KDV (ürün bazlı oran, KDV dahil seçeneği), minimum sipariş ve stok **sunucuda katalogdan yeniden hesaplanır**. Satıştan kalkmış/taslak/teklif-usulü ürün, varyantsız varyantlı ürün, stok aşımı, min. adet altı reddedilir (Türkçe uyarı).
- **Kayıt:** `DNZ-Site/siparisler.json` (en yeni 3000 sipariş), her yazmada `yedek/` kopyası. Sipariş no: `DNZ-YYAAGG-NNNN`. Aynı sunucu örneğinde eşzamanlı siparişler sıraya alınır.
- **Koruma:** IP başına 10 dakikada 6 deneme, gizli bal tuzağı alanı, alan uzunluk/telefon/e-posta doğrulaması.
- **Admin → Siparişler:** OneDrive'dan okur; durum (Yeni, Arandı, Onaylandı, Teslim edildi, İptal), filtre, iç not, silme. Telefon numarası tıklanınca aranır. Eski tarayıcı-yerel sipariş listesi kalktı.
- **Not (KVKK):** siparişlerde ad/telefon/adres bulunur; dosya yalnızca senin OneDrive'ında, herkese açık bir uç yoktur (yalnızca admin okur).
- **Bilinen sınır:** hız sınırı ve sıralama sunucu örneği başınadır; çok yoğun trafikte iki örnek aynı anda yazarsa nadiren bir sipariş kaydı ezilebilir (WhatsApp mesajı yine ulaşır). Gerekirse sipariş başına ayrı dosya veya veritabanına geçilir.
- Test: sahte OneDrive ile API (manipüle fiyat, varyant, min/stok, telefon, hız sınırı, yetki) ve tarayıcı (sepet → sipariş → başarı → admin durum değişikliği).

## 10. Aşama 5 uygulama notları (2 Aralık 2026) — Yönetim, PWA, yerel SEO, dışa aktarma, test

- **Admin Özet:** yalnızca gerçek kayıtlardan sayılar (ürün/taslak, proje/yayında, sipariş/yeni/7 gün, teklif/yeni), son 5 sipariş ve uyarılar (yanıt bekleyen sipariş/teklif, gerçek ürün/proje kaydı yok → sitede örnek veri görünüyor, görselsiz ürün, stoksuz ürün). Sahte grafik yok.
- **Yedekler ekranı:** `yedek/` içindeki kopyaları listeler, indirir ve geri yükler. Geri yüklemeden önce mevcut hâl `yedek/geri-yukleme-oncesi-<ad>.json` olarak ayrıca saklanır. Yalnızca izinli dosya adları (regex + beyaz liste) işlenir.
- **PWA:** `manifest.webmanifest`, 192/512 ikon, tema rengi, hafif servis çalışanı (`/sw.js`): sayfalar önce ağdan, internet yoksa `offline.html`; `/api` ve `/admin` asla önbelleğe alınmaz; `sw.js` önbelleksiz sunulur. Telefonda "Ana ekrana ekle" ile uygulama gibi açılır.
- **Yerel SEO:** `/bolge/golbasi` ve `/bolge/ankara` (sitemap'te, Footer'dan bağlı). İçerik yalnızca doğrulanmış bilgi içerir (konum, ürün grupları, WhatsApp/telefon); sevkiyat süresi/ücreti vaadi YOKTUR. Yeni bölge eklemeden önce o bölgeye gerçekten hizmet verildiğini ve bölgeye özgü doğru bilgiyi yazın; aynı metni ilçe adı değiştirerek çoğaltmak arama motorunda zarar verir (`src/lib/regions.ts`).
- **Hesap çıktısı:** İmalat Sistemleri sonucu "Excel olarak indir" (UTF-8 BOM'lu, noktalı virgül/ondalık virgül uyumlu CSV) ve mevcut "Yazdır / PDF kaydet".
- **Testler:** `npm test` (tsx + node:test): ürün doğrulaması (bozuk kayıt, slug tekrarı, sınırlar, taslak) ve CSV çıktısı. Ek olarak her aşamada sahte OneDrive + Playwright uçtan uca denendi.
- **Admin menü:** 9 öğe sığmadığı için masaüstü menü ≥1536 px'te, daha dar ekranlarda kaydırmalı şerit görünür.
