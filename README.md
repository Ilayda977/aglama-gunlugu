<div align="center">

# 💧 Kendine Ağlama Günlüğü

**Ağlamak da bir duygu, saklamaya gerek yok.**

Her ağladığında takvime not düştüğün, ne zaman, neden, ne kadar ve kimin yüzünden ağladığını
tuttuğun tatlı bir günlük. Kaydettiğin anda ekrandan gözyaşları dökülür, mutluluktan ağladıysan çiçekler açar 🌸

### 👉 [aglama-gunlugu.netlify.app](https://aglama-gunlugu.netlify.app)

Hesap aç, hemen kullan. Telefona uygulama gibi eklenebilir.

<br>

<img src="docs/1-takvim.jpg" width="200" alt="Takvim ekranı" />&nbsp;
<img src="docs/2-cicekler.jpg" width="200" alt="Mutluluk kaydında açan çiçekler" />&nbsp;
<img src="docs/3-istatistik.jpg" width="200" alt="Aylara göre istatistikler" />&nbsp;
<img src="docs/4-dagilim.jpg" width="200" alt="Duygu dağılımı" />

</div>

---

## ✨ Özellikler

### 📅 Takvim
Ağladığın günler o anki duygunun emojisi ve rengiyle işaretlenir. Bir güne dokununca o günün kayıtları açılır,
altta ayın özeti görünür: kaç kez, toplam ne kadar, ortalama şiddet.

### 💧 Kayıt
| | |
|---|---|
| **Duygu** | üzüntü, mutluluk, sinir, stres, özlem, hayal kırıklığı, kırgınlık, çaresizlik, kaygı, utanç, nostalji, minnettarlık ve dahası (22 duygu) |
| **Şiddet** | 1–5 damla: *Gözlerim doldu* → *Sel oldum 🌊* |
| **Süre** | 1 dakikadan 2 saate |
| **Sebep** | ilişki, aile, okul, iş, film/dizi, müzik, hormonlar, güzel bir haber, sebepsiz… (birden fazla seçilebilir) |
| **Detaylar** | neden ağladın, kim sebep oldu, neredeydin, hangi şehir, sonrasında nasıl hissettin |
| **Anı** | o günü kendine yaz ve fotoğraf ekle 📷 |

### 🎬 Animasyonlar
Kaydı kaydettiğin anda duyguya göre ekran canlanır:

| Duygu | Ne olur? |
|---|---|
| 😢 Üzüntü, stres, kaygı, hayal kırıklığı… | gözyaşları dökülür, şiddet yüksekse yerde su birikir |
| 🥹 Mutluluk, rahatlama, gurur, minnettarlık | aşağıdan çiçekler açar, yapraklar uçuşur |
| 😤 Sinir, kıskançlık | ekran buharlanır, şimşekler çakar ⚡ |
| 🥺 Özlem, duygulanma, nostalji | kalpler havalanır 💗 |

Üstteki bulut maskot da seninle birlikte ağlar, güler ya da sinirlenir.

### 📊 İstatistikler
- Toplam ağlama, toplam süre, ortalama şiddet, en sık duygu
- Aylara göre grafik, **en çok ve en az ağladığın ay**
- Duygu dağılımı (pasta grafik)
- En çok ağlatan sebepler, kim yüzünden, şehirler, mekanlar
- Haftanın günleri ve günün saatlerine göre dağılım

### 👤 Hesap ve kişiselleştirme
- E-posta ve şifreyle giriş, "şifremi unuttum"
- Adın, 16 avatar arasından seçim, 5 tema rengi: Gökyüzü, Pamuk şeker, Lavanta, Nane, Şeftali
- Kayıtların hesabında durur, hangi cihazdan girersen gir hepsini görürsün
- JSON olarak yedek indirme / yükleme

---

## 🔒 Gizlilik

- Herkes **sadece kendi kayıtlarını görebilir**. Bu, uygulamanın değil veritabanının kendi
  [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) kurallarıyla sağlanır
  (bkz. [`supabase/schema.sql`](supabase/schema.sql)).
- Fotoğraflar herkese açık olmayan bir depoda, her kullanıcının kendi klasöründe tutulur ve sadece süreli linklerle açılır.
- `config.js` içindeki Supabase adresi ve *publishable* anahtar herkese açık olacak şekilde tasarlanmıştır;
  tek başına hiçbir kayda erişim vermez.

---

## 🛠️ Teknik

Derleme adımı yok: saf **HTML + CSS + JavaScript**.

| | |
|---|---|
| Arayüz | Vanilla JS, CSS animasyonları |
| Backend | [Supabase](https://supabase.com): Auth, Postgres, Storage |
| Yayın | [Netlify](https://netlify.com): `main` dalına her push'ta otomatik |
| Mobil | PWA: ana ekrana eklenebilir, uygulama gibi tam ekran açılır |

`config.js` boş bırakılırsa uygulama **hesapsız modda** çalışır ve kayıtları sadece o cihazın tarayıcısında
(IndexedDB) tutar. Hesapsız tutulan kayıtlar ilk girişte "hesabına taşıyalım mı?" diye sorularak hesaba aktarılır.

### Dosyalar

```
├── index.html            sayfa yapısı
├── style.css             tasarım, temalar, gözyaşı / çiçek animasyonları
├── app.js                takvim, kayıt, istatistik, giriş, profil, depolama
├── config.js             Supabase bağlantı bilgileri
├── supabase/schema.sql   tablolar, güvenlik kuralları, fotoğraf deposu
├── vendor/supabase.js    Supabase JS kütüphanesi (v2.120.0)
├── sw.js                 çevrimdışı önbellek
├── manifest.webmanifest  PWA ayarları
├── netlify.toml          Netlify yayın ayarı
└── docs/                 README ekran görüntüleri
```

---

## 🚀 Kendi kopyanı kur

<details>
<summary><b>Adım adım (yaklaşık 10 dakika)</b></summary>

<br>

**1. Repoyu fork'la**

**2. Supabase**
1. [supabase.com](https://supabase.com) → **New project**
2. **SQL Editor → New query** → [`supabase/schema.sql`](supabase/schema.sql) dosyasının tamamını yapıştır → **Run**
3. **Authentication → URL Configuration**
   - Site URL: `https://<senin-siten>.netlify.app`
   - Redirect URLs: `https://<senin-siten>.netlify.app/**`
4. İsteğe bağlı: **Authentication → Sign In / Providers → Email → Confirm email** kapatılırsa kayıt olan herkes
   e-posta onayı beklemeden girer (ücretsiz planda Supabase saatte sadece birkaç e-posta gönderir).

**3. `config.js`**

**Project Settings → API Keys** sayfasındaki *Project URL* ve *publishable* anahtarı yaz:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://xxxx.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_...",
};
```

> ⚠️ Buraya **asla** `secret` / `service_role` anahtarı yazma.

**4. Netlify**

[app.netlify.com](https://app.netlify.com) → **Import from Git** → repoyu seç → **Deploy**. Ayar gerekmez, `netlify.toml` hazır.

**Yerelde denemek için:**

```bash
python3 -m http.server 8000
```

ardından `http://localhost:8000` adresini aç.

</details>

---

## 📱 Telefona ekle

| iPhone (Safari) | Android (Chrome) |
|---|---|
| Siteyi aç → **Paylaş** ⬆️ → **Ana Ekrana Ekle** | Siteyi aç → **⋮** → **Ana ekrana ekle** |

<div align="center">
<br>
💙 Kendine iyi bak. Ağlamak iyileşmenin bir parçası.
</div>
