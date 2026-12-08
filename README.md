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
- ⬇️ Yedek indir / ⬆️ yedek yükle (JSON), ✨ örnek veri ile dene
- 📱 Telefona "Ana ekrana ekle" ile uygulama gibi yüklenebilir, çevrimdışı çalışır

## Gizlilik

Hiçbir sunucu yok. Tüm kayıtlar ve fotoğraflar **sadece senin tarayıcında** (IndexedDB) saklanır.
Başka cihaza geçerken "Yedeği indir" ile dosyayı al, diğer cihazda "Yedek yükle" de.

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
| `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-*.png` | telefona yüklenebilir uygulama (PWA) |
