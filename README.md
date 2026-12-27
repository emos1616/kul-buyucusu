# Kül Büyücüsü

Piksel art aksiyon RPG. 120 bölüm, 24 patron, 12 aktif ve 14 pasif yetenek, 25 asa.

## Dene
`npm start` ya da `www/` klasörünü herhangi bir statik sunucuya koy (HTTPS).
Telefonda Safari > Paylaş > Ana Ekrana Ekle dersen tam ekran ve çevrimdışı çalışır.

## iPhone uygulaması (Mac ve Xcode)
1. `npm install`
2. `npm run ios:sync`
3. `npm run ios:open`
4. Xcode'da App > Signing & Capabilities altında kendi Team'ini seç, gerekirse Bundle Identifier'ı değiştir.
5. iPhone'u bağla, Run'a bas. App Store için Product > Archive.

`www/` içinde bir şey değişince 2. adımı yinele.

## Mac yoksa
Actions > "iOS ipa" > Run workflow. Bitince imzasız `.ipa` dosyası Releases sayfasına düşer;
AltStore veya Sideloadly ile kendi Apple hesabınla imzalanıp yüklenir (ücretsiz hesapta 7 günde bir yenilenir).

## Dosyalar
- `www/js/data.js`: yetenekler, canavarlar, bölümler, bütün denge sayıları
- `www/js/sprites.js`: piksel art karakterler, simgeler, oda çizimi
- `www/js/game.js`: savaş, yapay zekâ, oda üretimi
- `www/js/render.js`, `ui.js`, `audio.js`: çizim, arayüz ve dokunmatik, ses

Yazı tipi: Jersey 10 (SIL OFL, `www/fonts/OFL.txt`).

## Online sıralama
`server/` klasöründeki Cloudflare Worker skorları saklar (ücretsiz planda çalışır). Kurulum:
Cloudflare'de "Edit Cloudflare Workers" şablonuyla bir API token oluştur, depoya `CLOUDFLARE_API_TOKEN` adıyla
gizli değişken olarak ekle, sonra Actions > "Sıralama sunucusu" > Run workflow.

Çıkan adres `www/js/online.js` içindeki `API` değerine yazılır. Uygunsuz bir kaydı silmek için Worker ayarlarına
`ADMIN` adında gizli bir değişken ekle, sonra `POST /sil` isteğini `{"id":"..."}` ve `x-admin` başlığıyla gönder.
