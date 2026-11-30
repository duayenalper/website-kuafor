# İsmail Gül Saloon

Ankara, Çankaya ve Oran'daki erkek kuaförünün on dilde, statik tanıtım ve randevu sitesi.

- Türkçe: https://duayenalper.github.io/website-kuafor/
- English: https://duayenalper.github.io/website-kuafor/en/

## Dil sürümleri

Türkçe (TR), English (EN), العربية (AR), Русский (RU), فارسی (FA), Français (FR), Deutsch (DE), Azərbaycanca (AZ), Español (ES), Italiano (IT). Her dilin statik HTML sayfası kendi URL'sinde, ortak CSS ve JavaScript dosyalarıyla sunulur. Dil seçici geçerli bölümü korur; locales.js randevu ve takvim metinlerini sağlar. Arapça ve Farsça sağdan sola (RTL) çalışır; rtl.css yön, tipografi, menüler ve animasyonları uyumlar. Dil sırası Oran için mahalle düzeyinde ölçülmüş bir konuşmacı sıralaması değil, Ankara/Çankaya bağlamında tahmini müşteri iletişim önceliğidir.

Ana giriş adresi (`/`) ilk ziyarette tam ekran dil karşılama deneyimini açar.
Dil seçimi `ismail-gul.saloon.language.v1` anahtarıyla localStorage içinde (erişilemiyorsa sessionStorage içinde) saklanır; mevcut dil menüsü de bu tercihi günceller. Sonraki ana girişlerde kayıtlı dil kullanılır, doğrudan dil ve bölüm bağlantıları korunur. İlk seçimde Türkçe devam edilebilir veya Escape ile karşılama kapatılabilir. JavaScript ya da modal desteği olmasa da ana içerik erişilebilir kalır.
Karşılamadaki sabit العربية ve فارسی dil adları, mevcut Noto Sans Arabic Regular fontundan türetilen `assets/noto-sans-arabic-foyer.woff2` alt kümesini kullanır; tam fontlar, diğer metinler ve mevcut OFL lisansı değişmez.

## Teknolojiler ve dosyalar

HTML5, CSS ve Vanilla JavaScript; derleme, backend veya paket kurulumu gerekmez.

| Yol | İşlev |
| --- | --- |
| index.html / {en,ar,ru,fa,fr,de,az,es,it}/index.html | On dilde sayfa, SEO ve hizmet içerikleri |
| saloon.css | Temel tipografi, renkler, hizmetler ve ziyaret |
| rtl.css | Arapça ve Farsça için sağdan sola düzen ve yazı tipleri |
| scenes.css / effects.css / mirror-scroll.css | Makas, detay, ayna efektleri |
| effects.js | Kaydırma ilerlemesi, oturumda bir kez açılma |
| chrome.css / chrome.js | Menü, mobil alt bar, randevu penceresi |
| language.js / locales.js | Dil seçici, tercih saklama ve yerelleştirilmiş randevu/takvim metni |
| welcome.css / welcome.js | Ana girişte bir defalık karşılama ve dil seçimi |
| salon-config.js / booking-calendar.js / booking-calendar.css | İsteğe bağlı Google Takvim |
| assets/ | WebP görseller, yerel fontlar, SVG, sosyal paylaşım görseli, fotoğraf künyeleri |
| sitemap.xml / robots.txt | Tarama ve sayfa keşfi |

## Yerel geliştirme

Depoyu klonlayın ve kök dizinde `python3 -m http.server 8000` çalıştırın.
Tarayıcıda http://localhost:8000/ ve http://localhost:8000/en/ adreslerini açın.

## Animasyonlar

Native scroll ve sticky sahneler kullanılır. effects.js, requestAnimationFrame ile
ilerlemeyi günceller; geometri okumaları CSS yazımlarından önce yapılır. Makas
ve ayna tamamlanınca ilerleme sessionStorage içinde saklanır. Önceden bulanıklaştırılmış
WebP katmanları tekrar tekrar filtre işlemeyi önler. Hareket azaltma tercihi
(prefers-reduced-motion) etkinse fotoğraflar doğrudan görünür.

## Dil ve hizmetler

Tüm dil sayfalarında aynı bölüm ID'leri korunmalıdır. Yeni hizmet için
service-cards içine service-card ekleyin; görselde alt metin ve gerçek boyutlar,
kartta başlık, açıklama, data-booking ve dile uygun data-service bulunmalı.
JSON-LD OfferCatalog listesini tüm dil sayfalarında güncelleyin. Damat tıraşı kartındaki
Instagram Reels bağlantısını koruyun.

## Randevu

chrome.js seçilen hizmeti ve isteğe bağlı tarihi WhatsApp mesajına çevirir.
Saat ve ücret salon tarafından teyit edilir; geçmiş günler ve pazar seçilemez.
Telefon ve WhatsApp bağlantıları JavaScript kapalıyken de çalışır.
Google Takvim istenirse salon-config.js içindeki googleAppointmentUrl alanına
Google'ın herkese açık randevu programının URL'sini ekleyin. Boşsa takvim gizlenir.
Gizli takvim kimlik bilgisi veya erişim anahtarı depoya eklemeyin.

## SEO ve paylaşım

Her sayfanın canonical, hreflang, açıklama, Open Graph ve Twitter Card
etiketlerini; aynı HairSalon işletme kimliğini ve ilgili WebPage kaydını koruyun.
Sosyal paylaşım görseli assets/social-preview.jpg (1200 × 630).
İşletme bilgileri değiştiğinde tüm dil sayfalarını ve yapılandırılmış verileri birlikte
güncelleyin. sitemap.xml on dilin URL'lerini içerir.
GitHub Pages bir proje alt dizininde yayınlandığından robots.txt burada erişilebilir
olsa da arama motorları robots kurallarını alan adının kökünde arar
(https://duayenalper.github.io/robots.txt). Kök site yönetiliyorsa sitemap bildirimi
orada da yapılmalıdır; başka bir depoyu değiştirmek bu projenin kapsamı dışındadır.
Sitemap ayrıca Google Search Console'a doğrudan gönderilebilir.

## Test ve yayın

1. 320, 390, 412, 768 ve 1440 piksel genişliklerde on dili, yatay görünümü test edin.
2. Kaydırma efektleri, geri dönüş, dil geçişi, azaltılmış hareket,
   klavye odağı, mobil alt menü ve randevu penceresini kontrol edin.
3. Konsol, görsel istekleri, telefon/WhatsApp/Instagram ve harita adreslerini kontrol edin.
4. JSON-LD, sitemap ve sosyal görseli doğrulayın; gerçek cihazlarda Safari/Chrome ve
   Lighthouse ile performans ölçümü yapın.
5. Kaynak değişikliklerini main'e commit edin. Yayın için değişen dosyaları
   gh-pages dalına aktarın. GitHub Actions'ta pages-build-deployment işlemini izleyin.
6. Başarılı dağıtımın ardından canlı sitede on dili ve yeni dosyaları doğrulayın;
   eski önbelleğe takılırsa benzersiz sorgu parametresiyle kontrol edin.
7. CSS/JS değiştiğinde tüm HTML sayfalarındaki ?v sürümünü güncelleyin.
