# Firebase Güncellemesini Yükleme

Firebase senkronu eklendi. Şimdi güncellenmiş dosyaları GitHub'a yükleyeceksin,
Vercel otomatik yenileyecek. Yeni/değişen dosyalar:

- `src/firebase.js`  ← YENİ dosya (Firebase bağlantısı)
- `src/App.jsx`      ← güncellendi (senkron eklendi)
- `package.json`     ← güncellendi (firebase paketi eklendi)

Diğer dosyalar (index.html, main.jsx, vite.config.js) değişmedi.

---

## Yükleme adımları (GitHub üzerinden)

### 1. Zip'i indir ve aç
`star-reklam-firebase.zip` dosyasını indir, aç. İçinde güncel `star-app` klasörü var.

### 2. GitHub deposuna git
github.com → giriş yap → `star-reklam` deponu aç.

### 3. Dosyaları güncelle (en pratik yol)
GitHub'da var olan dosyaların üzerine yenisini yazacağız:

1. Depo sayfasında **"Add file"** → **"Upload files"** butonuna tıkla.
2. Açılan `star-app` klasöründen şu dosya ve klasörü sürükle-bırak:
   - `src` klasörünün tamamı (içinde firebase.js, App.jsx, main.jsx)
   - `package.json`
   (Hepsini birden sürüklemen en kolayı — GitHub aynı isimdekilerin üzerine yazar.)
3. Sayfanın altında **"Commit changes"** de.

> GitHub aynı isimli dosyaları otomatik günceller — endişelenme,
> "üzerine yaz" diye ayrıca sormaz, commit edince yeni hali geçerli olur.

### 4. Vercel otomatik yeniler
Commit eder etmez Vercel değişikliği görür ve 1-2 dakikada siteyi
yeni haliyle yeniden yayınlar. Vercel panosunda "Building" → "Ready"
olduğunu görebilirsin. Ekstra bir şey yapmana gerek yok.

---

## Test et (senkronun çalıştığını gör)

1. Uygulamanı bilgisayarda aç, `star4136` ile gir.
2. Bir alacak veya ödeme ekle.
3. Aynı adresi telefonda aç, `star4136` ile gir.
4. Bilgisayarda eklediğin kayıt telefonda da görünmeli (birkaç saniye içinde).
5. Telefonda bir şey ekle → bilgisayarda belirsin.

Çalışıyorsa: artık sen ve ortağın aynı veriyi anlık paylaşıyorsunuz. 🎉

---

## Önemli notlar

- **İlk açılışta:** Bulut boşsa, mevcut cihazındaki veriler ilk değişiklikte
  buluta yazılır. O andan sonra tüm cihazlar senkron olur.
- **İnternet kesilirse:** Uygulama yerel yedekle (localStorage) çalışmaya devam eder;
  internet gelince bulutla eşitlenir.
- **Yedek yine önemli:** Ara sıra "Yedek" sekmesinden dosya indir — güvenlik için.
- **Güvenlik:** Şu an Firestore kuralı herkese açık (adres gizli olduğu için pratik
  koruma var). İleride daha sıkı güvenlik istersen Firebase Authentication eklenebilir.
