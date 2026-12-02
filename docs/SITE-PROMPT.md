# DNZ İnşaat Malzemeleri — Kurumsal Site Senaryosu ve Yapım Promptu

## 1. Piyasa incelemesinden çıkan bulgular

Ankara'da yapı malzemesi toptan/perakende satan firmaların çoğu "firma rehberi" kayıtları ve eski, ürün listesi ağırlıklı sitelerle görünüyor; kurumsal güveni anlatan, hem tedarik hem uygulama yapan bir site az. Müteahhit/inşaat sitelerine dair yayımlanmış analizlerde (HubSpot, Webflow, Fireart derlemeleri) ortak noktalar:

- Üst menü 4-6 ana öğe; telefon ve "Teklif al" her zaman görünür.
- İlk ekranda net bir değer önerisi ve iki net yol (ne arıyorsun?).
- Sosyal kanıt: yapılan işler, gerçek fotoğraflar, müşteri yorumu, rakamlar (yalnızca gerçekse).
- Projeler ana sayfada öne çıkar; genel stok fotoğraf yerine kendi işleri.
- Her bölümün sonunda tek bir eylem çağrısı (arama, WhatsApp, teklif formu).
- Üreticilerin kurumsal siteleri (Knauf gibi) sistem/çözüm odaklı anlatır: "ürün" değil "sistem + referans proje + teknik destek".

Sonuç: DNZ için en güçlü konum, "malzemeyi toplu ve teknik destekle satan, aynı zamanda uygulamayı da yapan tek adres".

## 2. Konumlandırma

**Tek cümle:** DNZ İnşaat Malzemeleri; müteahhit, usta ve kurumlara alçıpan, profil ve asma tavan sistemlerini toplu tedarik eden, istenirse uygulamasını da üstlenen Gölbaşı merkezli firmadır.

**Ses tonu:** Sakin, net, teknik olarak güvenilir. Abartı, büyük iddia ve doğrulanamayan rakam yok.

**Hedef kitle**
1. B2B alıcı: müteahhit, taşeron/usta, mimar-dekoratör, okul/ofis/AVM işletmesi, belediye ve kurumlar.
2. Bireysel müşteri: ev, ofis, okul tadilatı yaptıracak kişi.

## 3. Bilgi mimarisi (iki ana bölüm)

Menü: **Kurumsal Satış** · **Yapılan İşler** · Ürünler · İmalat Sistemleri · Hakkımızda · İletişim · [Teklif Al]

| Bölüm | Amaç | Sayfa |
|---|---|---|
| A. Kurumsal Satış (B2B) | Toplu ürün tedariki, teklif talebi, sistem bazlı metraj | `/kurumsal-satis`, `/katalog`, `/imalat-sistemleri` |
| B. Yapılan İşler | Gerçek fotoğraf ve iş bilgisiyle güven, müşteri çekme | `/projelerimiz` (+ ana sayfada vitrin) |

Ana sayfa akışı:
1. **Hero:** değer önerisi + iki giriş kartı (Kurumsal Satış / Yapılan İşler) + telefon.
2. **Güven şeridi:** toplu teklif, teknik destek, sevkiyat, uygulama ekibi (nitelik, rakam değil).
3. **Bölüm A vitrini:** ürün grupları, B2B avantajları, "Toplu teklif iste".
4. **Bölüm B vitrini:** büyük, fotoğraf ağırlıklı proje kartları (önce/sonra), "Tüm işlerimiz".
5. **Çalışma biçimi:** İhtiyaç → Metraj ve teklif → Tedarik/sevkiyat → Uygulama ve teslim.
6. **Misyon bandı** + **Teklif formu** + **İletişim**.

## 4. Tasarım dili

- Marka renkleri korunur: lacivert `#102B55`, turuncu `#E78312`, açık aqua zemin; kartlarda kırmızı gölge, gerçekçi 3B butonlar (kullanıcının onayladığı kimlik).
- Daha kurumsal duruş için: geniş boşluklar, net bölüm numaralandırması (01 / 02), köşeleri az yuvarlak kartlar, büyük ve geniş kesimli başlıklar (Archivo, wdth ekseni), ince çizgili ayırıcılar.
- Fotoğraf öncelikli: proje kartları 4:3, tam genişlikte büyük görsel; metin altında kısa künye (konum, iş türü, durum).
- Mobil önce: tek elle kullanım, altta Ara / WhatsApp / Teklif çubuğu.

## 5. İçerik kuralları

- Uydurma rakam yok. Sayaçlar gerçek veriden gelir (ürün sayısı, kategori sayısı, admin'e eklenen proje sayısı).
- Fiyat gösterimi: ürün fiyatı varsa gösterilir; B2B'de miktara göre "Toplu fiyat teklifi al".
- İade kabul edilmez; kargo alıcıya aittir (mevcut politika korunur).
- Her sayfanın tek bir birincil eylemi vardır.

## 6. Yönetim (değişmeyenler)

Admin paneli, OneDrive kayıtları, ürün/proje yönetimi, teklif talepleri, imalat sistemleri hesabı, sepet ve SEO yapısı aynen çalışır; yalnızca ziyaretçinin gördüğü yüz yenilenir.

## 7. Yapım promptu (özet komut)

> Next.js 15 + Tailwind ile DNZ İnşaat Malzemeleri için iki bölümlü kurumsal site kur: (A) B2B ürün satışı ve toplu teklif, (B) gerçek fotoğraflı yapılan işler vitrini. Marka renklerini ve 3B butonları koru. Ana sayfada hero'da iki giriş kartı, güven şeridi, A ve B vitrinleri, çalışma biçimi, misyon, teklif formu ve iletişim sırası olsun. `/kurumsal-satis` sayfası hedef kitleleri, avantajları, ürün gruplarını, toplu sipariş sürecini ve teklif formunu içersin. `/projelerimiz` sayfası kategori filtreli, fotoğraf ağırlıklı olsun. Menü en fazla 6 öğe + Teklif Al. Doğrulanamayan rakam kullanma. Admin, OneDrive ve SEO altyapısını bozma; derle, mobil ve masaüstünde ekran görüntüsüyle doğrula.
