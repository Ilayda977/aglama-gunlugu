# 💧 Kendine Ağlama Günlüğü

### 👉 [aglama-gunlugu.netlify.app](https://aglama-gunlugu.netlify.app) 👈

Linke tıkla, hemen kullanmaya başla. Kurulum yok, üyelik yok.

Her ağladığında takvime not düştüğün, tatlı mı tatlı bir ağlama günlüğü.
Ağladığını kaydedince ekrandan **gözyaşları dökülür**, mutluluktan ağladıysan **çiçekler açar** 🌸,
sinirden ağladıysan ekran buharlanır ⚡, özlem/duygulanma için kalpler uçuşur 💗.

## Özellikler

- 📅 **Takvim** – her gün o gün ağladığın duyguların emojileriyle işaretlenir, bir güne dokununca kayıtları açılır
- 💧 **Kayıt** – tarih & saat, duygu (üzüntü, mutluluk, sinir, stres, özlem, kaygı…), şiddet (1–5 damla), süre,
  sebep(ler), "neden ağladın?", kim sebep oldu, nerede (ev, okul, araba…), hangi şehir, sonrasında nasıl hissettin
- 📝 **Anı yazma** ve 📷 **fotoğraf ekleme** (fotoğraflar otomatik küçültülür)
- 📖 **Anılarım** – tüm kayıtlar aylara göre, duyguya göre filtre ve arama
- 📊 **İstatistik**
  - toplam ağlama, toplam süre, ortalama şiddet, en sık duygu
  - aylara göre grafik + **en çok / en az ağladığın ay**
  - duygu dağılımı (pasta grafik)
  - en çok ağlatan sebepler, kim yüzünden, şehirler, mekanlar
  - haftanın günleri ve günün saatlerine göre dağılım
- 😭 **Şimdi!** butonu – o anda hızlıca kayıt aç
- ⬇️ Yedek indir / ⬆️ yedek yükle (JSON)
- 📱 Telefona "Ana ekrana ekle" ile uygulama gibi yüklenebilir, çevrimdışı çalışır

- 👤 **Hesap & kişiselleştirme** – e-posta ile giriş, adın, avatarın ve 5 farklı tema rengi
  (Gökyüzü, Pamuk şeker, Lavanta, Nane, Şeftali)

## Hesaplar ve gizlilik (Supabase)

Herkes kendi hesabıyla giriş yapar ve **sadece kendi kayıtlarını görür**. Bu, veritabanındaki
Row Level Security kurallarıyla sağlanır (bkz. `supabase/schema.sql`). Fotoğraflar gizli bir depoda,
her kullanıcının kendi klasöründe durur.

`config.js` boşsa uygulama hesapsız çalışır ve kayıtları sadece o cihazın tarayıcısında tutar.
Hesapsız kullanırken tutulan kayıtlar, ilk girişte "hesabına taşıyalım mı?" diye sorularak hesaba aktarılır.

### Supabase kurulumu

1. [supabase.com](https://supabase.com) → **New project**
2. **SQL Editor → New query** → `supabase/schema.sql` dosyasının tamamını yapıştır → **Run**
3. **Authentication → URL Configuration**
   - Site URL: `https://aglama-gunlugu.netlify.app`
   - Redirect URLs: `https://aglama-gunlugu.netlify.app/**`
4. **Project Settings → API**'den *Project URL* ve *anon public* anahtarını `config.js`'e yaz
   (bu iki değer herkese açık olacak şekilde tasarlanmıştır, gizli değildir)

## Çalıştırma

Hiçbir kurulum gerekmez, saf HTML/CSS/JS:

```bash
python3 -m http.server 8000
```

ardından tarayıcıda `http://localhost:8000` aç. (İstersen `index.html` dosyasına çift tıklaman da yeter.)

### Yayın

Site **Netlify** üzerinde yayında: https://aglama-gunlugu.netlify.app
`main` dalına her yeni değişiklik yüklendiğinde Netlify siteyi kendiliğinden günceller (ayarlar `netlify.toml` içinde).

## 📱 Telefona uygulama gibi ekle

**iPhone (Safari):** siteyi aç → alttaki **Paylaş** ⬆️ → **Ana Ekrana Ekle** → **Ekle**
**Android (Chrome):** siteyi aç → sağ üstte **⋮** → **Ana ekrana ekle / Uygulamayı yükle**

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | sayfa yapısı |
| `style.css` | pastel tasarım + gözyaşı/çiçek animasyonları |
| `app.js` | takvim, form, istatistikler, efektler, depolama |
| `netlify.toml` | Netlify yayın ayarı |
| `config.js` | Supabase bağlantı bilgileri |
| `supabase/schema.sql` | veritabanı tabloları ve güvenlik kuralları |
| `vendor/supabase.js` | Supabase kütüphanesi (v2.120.0) |
| `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-*.png` | telefona yüklenebilir uygulama (PWA) |
