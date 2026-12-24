/* Kendine Ağlama Günlüğü
   config.js doluysa kayıtlar Supabase hesabında, boşsa sadece bu cihazda (IndexedDB) tutulur. */
(() => {
  "use strict";

  // ------------------------------------------------------------------
  // Sabitler
  // ------------------------------------------------------------------
  const FAMILIES = [
    { key: "huzun", label: "Hüzün" },
    { key: "gerginlik", label: "Gerginlik" },
    { key: "vicdan", label: "Vicdan" },
    { key: "guzel", label: "Güzel gözyaşları" },
  ];
  const EMOTIONS = [
    { key: "uzuntu",         label: "Üzüntü",          fam: "huzun",     color: "#4b78d6", fx: "tears" },
    { key: "ozlem",          label: "Özlem",           fam: "huzun",     color: "#d6789b", fx: "hearts" },
    { key: "yalnizlik",      label: "Yalnızlık",       fam: "huzun",     color: "#5f6f98", fx: "tears" },
    { key: "hayalkirikligi", label: "Hayal kırıklığı", fam: "huzun",     color: "#7f93bf", fx: "tears" },
    { key: "kirginlik",      label: "Kırgınlık",       fam: "huzun",     color: "#6a5fc2", fx: "tears" },
    { key: "caresizlik",     label: "Çaresizlik",      fam: "huzun",     color: "#3f4c86", fx: "tears" },
    { key: "nostalji",       label: "Nostalji",        fam: "huzun",     color: "#b48a63", fx: "hearts" },
    { key: "stres",          label: "Stres",           fam: "gerginlik", color: "#e0843a", fx: "tears" },
    { key: "kaygi",          label: "Kaygı",           fam: "gerginlik", color: "#c99a2e", fx: "tears" },
    { key: "korku",          label: "Korku",           fam: "gerginlik", color: "#8e5b9e", fx: "tears" },
    { key: "sinir",          label: "Sinir",           fam: "gerginlik", color: "#d4503f", fx: "angry" },
    { key: "kiskanclik",     label: "Kıskançlık",      fam: "gerginlik", color: "#7c9a3f", fx: "angry" },
    { key: "yorgunluk",      label: "Tükenmişlik",     fam: "gerginlik", color: "#8f8579", fx: "tears" },
    { key: "aci",            label: "Fiziksel acı",    fam: "gerginlik", color: "#bd5a3c", fx: "tears" },
    { key: "pismanlik",      label: "Pişmanlık",       fam: "vicdan",    color: "#9a6e9b", fx: "tears" },
    { key: "sucluluk",       label: "Suçluluk",        fam: "vicdan",    color: "#7d6c8c", fx: "tears" },
    { key: "utanc",          label: "Utanç",           fam: "vicdan",    color: "#d47f93", fx: "tears" },
    { key: "mutluluk",       label: "Mutluluk",        fam: "guzel",     color: "#e8a92a", fx: "flowers" },
    { key: "rahatlama",      label: "Rahatlama",       fam: "guzel",     color: "#3fa58a", fx: "flowers" },
    { key: "gurur",          label: "Gurur",           fam: "guzel",     color: "#e07f3f", fx: "flowers" },
    { key: "minnet",         label: "Minnettarlık",    fam: "guzel",     color: "#c4a03a", fx: "flowers" },
    { key: "duygulanma",     label: "Duygulanma",      fam: "guzel",     color: "#df7d9e", fx: "hearts" },
  ];
  const REASONS = ["İlişki / Aşk", "Aile", "Arkadaş", "Okul / Sınav", "İş", "Film / Dizi / Kitap", "Müzik", "Sağlık",
    "Kayıp / Yas", "Özlem", "Kendim", "Hormonlar", "Güzel bir haber", "Hayvanlar", "Sebepsiz", "Diğer"];
  const PLACES = ["Ev", "Yatak", "Banyo", "Okul", "İş yeri", "Araba", "Toplu taşıma", "Sokak", "Kafe / Restoran",
    "Sinema", "Hastane", "Tatil", "Diğer"];
  const AFTER = ["Rahatladım", "Hafifledim", "Aynı", "Yorgun", "Daha kötü"];
  const INTENSITY = ["", "Gözlerim doldu", "Birkaç damla", "Ağladım", "Hıçkıra hıçkıra", "Sel oldum"];
  const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const DAYNAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const emo = (k) => EMOTIONS.find((e) => e.key === k) || EMOTIONS[0];

  // ------------------------------------------------------------------
  // Yardımcılar
  // ------------------------------------------------------------------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmtDur = (min) => {
    min = Number(min) || 0;
    if (min < 60) return `${min} dk`;
    const h = Math.floor(min / 60), m = min % 60;
    return m ? `${h} sa ${m} dk` : `${h} sa`;
  };
  const fmtDate = (s) => { const d = parseDate(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtDayTitle = (s) => {
    const today = ymd(new Date());
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (s === today) return "Bugün";
    if (s === ymd(y)) return "Dün";
    const d = parseDate(s);
    return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${DAYNAMES[d.getDay()]}`;
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const capitalize = (s) => (s ? s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1) : s);
  // eski sürümlerde seçeneklerin başında/sonunda emoji vardı ("🏠 Ev", "Rahatladım 🌤️")
  const clean = (s) => String(s || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{N})]+$/u, "").trim();
  const normalize = (e) => ({
    ...e,
    reasons: (e.reasons || []).map(clean).filter(Boolean),
    place: clean(e.place), after: clean(e.after),
  });
  const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* yok */ } };

  // ------------------------------------------------------------------
  // İkonlar
  // ------------------------------------------------------------------
  const ICONS = {
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chart: '<path d="M4 20h16"/><path d="M7 16v-4M12 16V7M17 16v-7"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>',
    chevL: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    chevR: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.3"/>',
    trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 11.5A2 2 0 0 0 9.3 20.5h5.4a2 2 0 0 0 2-1.9L17.5 7M9.5 7V4.5h5V7"/>',
    edit: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="M13 7l4 4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
    logout: '<path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 16l-4-4 4-4M6 12h10"/>',
  };
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  const TEAR = "M12 2.5c-.5.8-7 8.3-7 12.7a7 7 0 0 0 14 0c0-4.4-6.5-11.9-7-12.7z";
  const tear = (color) => `<svg viewBox="4 1.5 16 21.5" aria-hidden="true"><path d="${TEAR}" fill="${color}"/></svg>`;
  $$("[data-icon]").forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));

  // ------------------------------------------------------------------
  // Bulut maskot
  // ------------------------------------------------------------------
  const CLOUD_PATH = "M28 82c-11.6 0-21-9.4-21-21 0-10.4 7.6-19 17.5-20.7C26.8 27.6 38.6 17 53 17c11.2 0 20.8 6.4 25.3 15.8 2-.6 4.2-.8 6.4-.8 12.3 0 22.3 10 22.3 22.3l-.1 1.8C112 58.6 116 64.3 116 71c0 6.1-4.9 11-11 11z";
  const HEART_EYE = (x, y) => `<path class="heye" transform="translate(${x} ${y})" d="M0 4.5S-6 .9-6-3.1A3.2 3.2 0 0 1 0-4.6a3.2 3.2 0 0 1 6 1.5C6 .9 0 4.5 0 4.5z"/>`;
  function cloudSvg(mood = "calm") {
    let eyes, mouth, extra = "";
    const openEyes = `<g class="eyes"><circle cx="47" cy="55" r="4.6"/><circle cx="75" cy="55" r="4.6"/><circle class="hl" cx="48.6" cy="53.3" r="1.5"/><circle class="hl" cx="76.6" cy="53.3" r="1.5"/></g>`;
    if (mood === "happy") {
      eyes = `<path class="line" d="M41.5 56.5q5.5-7 11 0M69.5 56.5q5.5-7 11 0"/>`;
      mouth = `<path class="mouth" d="M54 62.5h14q-1 8-7 8t-7-8z"/>`;
      extra = `<g class="spark"><path d="M100 22l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z"/><path d="M18 26l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1z"/></g>`;
    } else if (mood === "sad") {
      eyes = `${openEyes}<path class="line thin" d="M40 46.5l8-2.5M82 46.5l-8-2.5"/>`;
      mouth = `<path class="line" d="M55.5 67q5.5-5 11 0"/>`;
      extra = `<path class="tear t1" d="M44 60c-.3.6-4 5.2-4 7.8a4 4 0 0 0 8 0c0-2.6-3.7-7.2-4-7.8z"/><path class="tear t2" d="M78 60c-.3.6-4 5.2-4 7.8a4 4 0 0 0 8 0c0-2.6-3.7-7.2-4-7.8z"/>`;
    } else if (mood === "angry") {
      eyes = `${openEyes}<path class="line" d="M40 45.5l10 4M82 45.5l-10 4"/>`;
      mouth = `<path class="line" d="M55 67.5q6-4 12 0"/>`;
      extra = `<g class="puff"><circle cx="16" cy="30" r="5"/><circle cx="9" cy="22" r="3.5"/><circle cx="106" cy="26" r="5"/><circle cx="113" cy="18" r="3.5"/></g>`;
    } else if (mood === "love") {
      eyes = HEART_EYE(47, 55) + HEART_EYE(75, 55);
      mouth = `<path class="line" d="M55.5 63q5.5 5 11 0"/>`;
      extra = `<path class="float-heart" d="M104 30s-6-3.6-6-7.6a3.2 3.2 0 0 1 6-1.5 3.2 3.2 0 0 1 6 1.5c0 4-6 7.6-6 7.6z"/>`;
    } else if (mood === "sleepy") {
      eyes = `<path class="line" d="M41.5 55q5.5 4 11 0M69.5 55q5.5 4 11 0"/>`;
      mouth = `<circle class="mouth" cx="61" cy="65" r="2.2"/>`;
      extra = `<text class="zz" x="98" y="30">z</text><text class="zz z2" x="106" y="20">z</text>`;
    } else {
      eyes = openEyes;
      mouth = `<path class="line" d="M55.5 63q5.5 5 11 0"/>`;
    }
    return `<svg viewBox="0 6 124 84" class="cloud-svg mood-${mood}" aria-hidden="true">
      <ellipse class="shadow" cx="62" cy="86" rx="40" ry="3"/>
      <g class="body"><path class="cloud" d="${CLOUD_PATH}"/>
      <ellipse class="cheek" cx="37" cy="64" rx="6" ry="3.6"/><ellipse class="cheek" cx="85" cy="64" rx="6" ry="3.6"/>
      ${eyes}${mouth}</g>${extra}</svg>`;
  }
  const BUDDY_MSG = {
    tears: ["Yanındayım.", "Ağlamak iyi gelir.", "Sarılmak ister misin?"],
    flowers: ["Ne güzel!", "Mutluluğun bulaştı bana.", "Bu anı sakladım."],
    angry: ["Kızmakta haklısın!", "Derin bir nefes al.", "Birlikte kızalım."],
    hearts: ["Kalbin ne kadar güzel.", "Özlemek sevmektir.", "Bir sarılma gönderiyorum."],
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function idleMsg() {
    const today = ymd(new Date());
    const n = entries.filter((e) => e.date === today).length;
    const h = new Date().getHours();
    if (n) return n === 1 ? "Bugün bir kez ağladın, yanındayım." : `Bugün ${n} kez ağladın, kendine iyi bak.`;
    if (h < 6) return "Geç oldu, uyuyamadın mı?";
    if (h < 12) return "Günaydın, bugün nasılsın?";
    if (h < 18) return "Bugün nasılsın?";
    return "İyi akşamlar, günün nasıldı?";
  }
  function setBuddy(kind, ms = 5000) {
    const mood = { tears: "sad", angry: "angry", flowers: "happy", hearts: "love" }[kind] || "calm";
    const b = $("#buddy");
    b.innerHTML = cloudSvg(mood);
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    $("#buddyMsg").textContent = kind ? pick(BUDDY_MSG[kind]) : idleMsg();
    clearTimeout(setBuddy.t);
    setBuddy.t = kind ? setTimeout(() => setBuddy(null), ms) : null;
  }
  // dokununca tepki versin
  const POKE = [["happy", "Hihi, gıdıklanıyorum!"], ["love", "Seni seviyorum."], ["sleepy", "Biraz kestiriyordum…"], ["calm", "Buradayım, merak etme."]];
  let pokeI = 0;
  $("#buddy").addEventListener("click", () => {
    const [mood, msg] = POKE[pokeI++ % POKE.length];
    const b = $("#buddy");
    b.innerHTML = cloudSvg(mood);
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    $("#buddyMsg").textContent = msg;
    vibrate(10);
    clearTimeout(setBuddy.t); setBuddy.t = setTimeout(() => setBuddy(null), 3500);
  });
  $("#authBuddy").innerHTML = cloudSvg("sad");

  // ------------------------------------------------------------------
  // Yerel depolama (IndexedDB)
  // ------------------------------------------------------------------
  const DB = {
    db: null,
    open() {
      return new Promise((res, rej) => {
        const r = indexedDB.open("aglama-gunlugu", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("entries", { keyPath: "id" });
        r.onsuccess = () => { this.db = r.result; res(); };
        r.onerror = () => rej(r.error);
      });
    },
    tx(mode) { return this.db.transaction("entries", mode).objectStore("entries"); },
    all() { return new Promise((res, rej) => { const r = this.tx("readonly").getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    put(e) { return new Promise((res, rej) => { const r = this.tx("readwrite").put(e); r.onsuccess = () => res(); r.onerror = () => rej(r.error); }); },
    del(id) { return new Promise((res, rej) => { const r = this.tx("readwrite").delete(id); r.onsuccess = () => res(); r.onerror = () => rej(r.error); }); },
  };

  // ------------------------------------------------------------------
  // Bulut (Supabase)
  // ------------------------------------------------------------------
  const CFG = window.APP_CONFIG || {};
  const CLOUD = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
  const sb = CLOUD ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
  let user = null;
  const SIGN_TTL = 60 * 60 * 24 * 7;

  const toRow = (e) => ({
    id: e.id, user_id: user.id, date: e.date, time: e.time || null, emotion: e.emotion,
    intensity: Number(e.intensity) || 3, duration: Number(e.duration) || 0, reasons: e.reasons || [],
    why: e.why || null, who: e.who || null, place: e.place || null, city: e.city || null,
    after: e.after || null, memory: e.memory || null, photo_paths: e.photoPaths || [],
    updated_at: new Date().toISOString(),
  });

  async function loadEntries() {
    if (!CLOUD) return (await DB.all()).filter((e) => !e.demo).map(normalize);
    const { data, error } = await sb.from("entries").select("*").order("date", { ascending: false });
    if (error) throw error;
    const paths = data.flatMap((r) => r.photo_paths || []);
    const urls = {};
    if (paths.length) {
      const { data: signed } = await sb.storage.from("photos").createSignedUrls(paths, SIGN_TTL);
      (signed || []).forEach((x) => { if (x.signedUrl) urls[x.path] = x.signedUrl; });
    }
    return data.map((r) => normalize({
      id: r.id, date: r.date, time: r.time ? r.time.slice(0, 5) : "", emotion: r.emotion,
      intensity: r.intensity, duration: r.duration, reasons: r.reasons || [], why: r.why || "",
      who: r.who || "", place: r.place || "", city: r.city || "", after: r.after || "", memory: r.memory || "",
      photoPaths: r.photo_paths || [], photos: (r.photo_paths || []).map((p) => urls[p] || ""),
    }));
  }

  // items: [{ url, path? }] — path'i olmayanlar yeni fotoğraftır, yüklenir
  async function saveEntry(e, items) {
    if (!CLOUD) {
      e.photos = items.map((i) => i.url);
      await DB.put(e);
      return;
    }
    const old = entries.find((x) => x.id === e.id);
    const paths = [], urls = [];
    for (const it of items) {
      if (it.path) { paths.push(it.path); urls.push(it.url); continue; }
      const path = `${user.id}/${e.id}/${uid()}.jpg`;
      const blob = await (await fetch(it.url)).blob();
      const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      paths.push(path); urls.push(it.url);
    }
    e.photoPaths = paths; e.photos = urls;
    const { error } = await sb.from("entries").upsert(toRow(e));
    if (error) throw error;
    const removed = (old?.photoPaths || []).filter((p) => !paths.includes(p));
    if (removed.length) await sb.storage.from("photos").remove(removed);
  }

  async function deleteEntry(e) {
    if (!CLOUD) return DB.del(e.id);
    const { error } = await sb.from("entries").delete().eq("id", e.id);
    if (error) throw error;
    if (e.photoPaths?.length) await sb.storage.from("photos").remove(e.photoPaths);
  }

  let entries = [];
  const sorted = () => [...entries].sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")));

  // ------------------------------------------------------------------
  // Ekranlar
  // ------------------------------------------------------------------
  let currentView = "calendar";
  function show(view) {
    currentView = view;
    $$(".screen").forEach((v) => v.classList.toggle("active", v.id === "screen-" + view));
    $$(".tabbar button[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    if (view === "stats") renderStats();
    if (view === "list") renderList();
    if (view === "calendar") renderCalendar();
    if (view === "profile") renderProfile();
    window.scrollTo(0, 0);
  }
  $$(".tabbar button[data-view]").forEach((b) => b.addEventListener("click", () => show(b.dataset.view)));
  $("#addBtn").addEventListener("click", () => openForm());

  function refreshAll() {
    if (currentView === "calendar") renderCalendar();
    if (currentView === "stats") renderStats();
    if (currentView === "list") renderList();
    if (currentView === "profile") renderProfile();
  }

  // ------------------------------------------------------------------
  // Sayfalar (sheet) — Android geri tuşu da kapatır
  // ------------------------------------------------------------------
  const stack = [];
  let ignorePop = 0;
  function openSheet(el) {
    el.hidden = false;
    el.scrollTop = 0;
    const body = el.querySelector(".sheet-body"); if (body) body.scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("open")));
    stack.push(el);
    document.body.classList.add("locked");
    const scrim = $("#scrim");
    if (el.classList.contains("card-sheet")) { scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("show")); }
    history.pushState({ sheet: stack.length }, "");
  }
  function closeSheet(fromPop = false) {
    const el = stack.pop(); if (!el) return;
    el.classList.remove("open");
    setTimeout(() => { if (!el.classList.contains("open")) el.hidden = true; }, 340);
    if (!stack.some((s) => s.classList.contains("card-sheet"))) {
      const scrim = $("#scrim"); scrim.classList.remove("show");
      setTimeout(() => { if (!scrim.classList.contains("show")) scrim.hidden = true; }, 300);
    }
    if (!stack.length) document.body.classList.remove("locked");
    if (!fromPop) { ignorePop++; history.back(); }
  }
  window.addEventListener("popstate", () => {
    if (ignorePop) { ignorePop--; return; }
    if (stack.length) closeSheet(true);
  });
  $("#scrim").addEventListener("click", () => closeSheet());
  document.addEventListener("click", (ev) => { if (ev.target.closest("[data-close]")) closeSheet(); });
  // alttan açılan sayfayı aşağı çekerek kapatma
  (() => {
    const sh = $("#detailSheet"); let y0 = null, dy = 0;
    sh.addEventListener("touchstart", (e) => { if ($("#detailBody").scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
    sh.addEventListener("touchmove", (e) => {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) { sh.style.transition = "none"; sh.style.transform = `translateY(${dy}px)`; }
    }, { passive: true });
    sh.addEventListener("touchend", () => {
      if (y0 === null) return;
      sh.style.transition = ""; sh.style.transform = "";
      if (dy > 110) closeSheet();
      y0 = null;
    });
  })();

  // ------------------------------------------------------------------
  // Takvim
  // ------------------------------------------------------------------
  let calCursor = new Date(); calCursor.setDate(1);
  let selectedDay = ymd(new Date());

  function renderCalendar(dir = 0) {
    const y = calCursor.getFullYear(), m = calCursor.getMonth();
    $("#calTitle").innerHTML = `${MONTHS[m]} <span class="yr">${y}</span>`;
    const first = new Date(y, m, 1);
    const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const byDay = groupBy(entries, (e) => e.date);
    const today = ymd(new Date());
    let html = "";
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (i >= 35 && d.getMonth() !== m) break;
      const key = ymd(d);
      const list = byDay[key] || [];
      const cls = ["day"];
      if (d.getMonth() !== m) cls.push("out");
      if (key === today) cls.push("today");
      if (key === selectedDay) cls.push("selected");
      if (key > today) cls.push("future");
      const marks = list.slice(0, 3).map((e) => tear(emo(e.emotion).color)).join("") + (list.length > 3 ? `<span class="more">+</span>` : "");
      const label = `${d.getDate()} ${MONTHS[d.getMonth()]}${list.length ? `, ${list.length} kayıt` : ""}`;
      html += `<button class="${cls.join(" ")}" data-day="${key}" aria-label="${label}"><span class="n">${d.getDate()}</span><span class="marks">${marks}</span></button>`;
    }
    const grid = $("#calGrid");
    grid.innerHTML = html;
    if (dir) { grid.classList.remove("slide-l", "slide-r"); void grid.offsetWidth; grid.classList.add(dir > 0 ? "slide-l" : "slide-r"); }

    const monthEntries = entries.filter((e) => { const d = parseDate(e.date); return d.getFullYear() === y && d.getMonth() === m; });
    const total = monthEntries.reduce((s, e) => s + Number(e.duration || 0), 0);
    const avg = monthEntries.length ? (monthEntries.reduce((s, e) => s + Number(e.intensity || 0), 0) / monthEntries.length).toFixed(1).replace(".", ",") : "–";
    $("#monthSum").innerHTML = `
      <div><b>${monthEntries.length}</b><span>kez ağladın</span></div>
      <div><b>${monthEntries.length ? fmtDur(total) : "–"}</b><span>toplam süre</span></div>
      <div><b>${avg}</b><span>ort. şiddet</span></div>`;
    if (!setBuddy.t) setBuddy(null);
    $("#todayBtn").hidden = y === new Date().getFullYear() && m === new Date().getMonth();
    renderDay(selectedDay);
  }

  function moveMonth(dir) { calCursor.setMonth(calCursor.getMonth() + dir); renderCalendar(dir); }
  $("#calGrid").addEventListener("click", (ev) => {
    const cell = ev.target.closest(".day"); if (!cell) return;
    selectedDay = cell.dataset.day;
    const d = parseDate(selectedDay);
    let dir = 0;
    if (d.getMonth() !== calCursor.getMonth() || d.getFullYear() !== calCursor.getFullYear()) {
      dir = d < calCursor ? -1 : 1;
      calCursor = new Date(d.getFullYear(), d.getMonth(), 1);
    }
    renderCalendar(dir);
  });
  $("#prevMonth").addEventListener("click", () => moveMonth(-1));
  $("#nextMonth").addEventListener("click", () => moveMonth(1));
  $("#todayBtn").addEventListener("click", () => { calCursor = new Date(); calCursor.setDate(1); selectedDay = ymd(new Date()); renderCalendar(); });
  $("#dayAdd").addEventListener("click", () => openForm(null, selectedDay));
  (() => { // kaydırarak ay değiştirme
    const el = $("#cal"); let x0 = null, y0 = 0;
    el.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dy) < 40) moveMonth(dx < 0 ? 1 : -1);
      x0 = null;
    });
  })();

  function renderDay(day) {
    $("#dayTitle").textContent = fmtDayTitle(day);
    const list = sorted().filter((e) => e.date === day);
    $("#dayList").innerHTML = list.length ? list.map(entryCard).join("") : emptyState(
      day > ymd(new Date()) ? "Henüz gelmedi" : "Bu gün kayıt yok",
      day > ymd(new Date()) ? "Gelecek günlere kayıt eklenemez." : "Ağladıysan + ile ekleyebilirsin.",
      day > ymd(new Date()) ? "sleepy" : "calm"
    );
    $("#dayAdd").hidden = day > ymd(new Date());
  }

  const emptyState = (title, text, mood = "sleepy") => `<div class="empty"><div class="buddy small">${cloudSvg(mood)}</div><b>${title}</b>${text}</div>`;

  // ------------------------------------------------------------------
  // Kayıt kartı + detay
  // ------------------------------------------------------------------
  function entryCard(e) {
    const em = emo(e.emotion);
    const first = (e.photos || []).find(Boolean);
    const lvl = [1, 2, 3, 4, 5].map((i) => `<i class="${i <= e.intensity ? "on" : ""}"></i>`).join("");
    const meta = [e.time, fmtDur(e.duration), e.city].filter(Boolean).map(esc).join(" · ");
    const txt = e.why || e.memory || (e.reasons || []).join(", ");
    return `<button class="entry" data-id="${e.id}" style="--c:${em.color}">
      <span class="tear-badge">${tear(em.color)}</span>
      <span class="body">
        <span class="title">${esc(em.label)}<span class="lvl" aria-label="Şiddet ${e.intensity}">${lvl}</span></span>
        <span class="meta">${meta}</span>
        ${txt ? `<span class="txt">${esc(txt)}</span>` : ""}
      </span>${first ? `<img class="pic" src="${first}" alt="" loading="lazy" />` : ""}</button>`;
  }
  document.addEventListener("click", (ev) => {
    const card = ev.target.closest(".entry"); if (card) openDetail(card.dataset.id);
  });

  function openDetail(id) {
    const e = entries.find((x) => x.id === id); if (!e) return;
    const em = emo(e.emotion);
    const fact = (t, v) => (v ? `<div><span>${t}</span><b>${esc(v)}</b></div>` : "");
    const photos = (e.photos || []).filter(Boolean);
    $("#detailBody").innerHTML = `
      <div class="detail-head" style="--c:${em.color}">
        <span class="badge">${tear(em.color)}</span>
        <div><h2>${esc(em.label)}</h2><p>${fmtDate(e.date)}${e.time ? " · " + e.time : ""}</p></div>
        <button class="icon-btn" data-close aria-label="Kapat">${icon("x")}</button>
      </div>
      <div class="facts">
        ${fact("Şiddet", INTENSITY[e.intensity])}
        ${fact("Süre", fmtDur(e.duration))}
        ${fact("Sebep", (e.reasons || []).join(", "))}
        ${fact("Kim yüzünden", e.who)}
        ${fact("Nerede", [e.place, e.city].filter(Boolean).join(", "))}
        ${fact("Sonrasında", e.after)}
      </div>
      ${e.why ? `<div class="d-section"><h3>Neden</h3><p>${esc(e.why)}</p></div>` : ""}
      ${e.memory ? `<div class="d-section"><h3>Anı</h3><div class="memory">${esc(e.memory)}</div></div>` : ""}
      ${photos.length ? `<div class="d-section"><h3>Fotoğraflar</h3><div class="gallery">${photos.map((p) => `<img src="${p}" alt="Anı fotoğrafı" loading="lazy" />`).join("")}</div></div>` : ""}
      <div class="d-actions">
        <button class="btn" data-act="edit">${icon("edit")}Düzenle</button>
        <button class="btn danger-soft" data-act="del">${icon("trash")}Sil</button>
      </div>`;
    $("#detailBody").onclick = async (ev) => {
      const b = ev.target.closest("[data-act]"); if (!b) return;
      if (b.dataset.act === "edit") { closeSheet(); setTimeout(() => openForm(e), 120); }
      if (b.dataset.act === "del") {
        if (!confirm("Bu kayıt silinsin mi?")) return;
        try { await deleteEntry(e); } catch { toast("Silinemedi. İnternetini kontrol et."); return; }
        entries = entries.filter((x) => x.id !== e.id);
        closeSheet(); refreshAll(); toast("Kayıt silindi");
      }
    };
    openSheet($("#detailSheet"));
  }

  // ------------------------------------------------------------------
  // Form
  // ------------------------------------------------------------------
  const form = $("#entryForm");
  let formState = { emotion: "uzuntu", intensity: 3, reasons: [], place: "", after: "", photos: [] };

  const emoChip = (e, attr = "data-emo") => `<button type="button" class="chip emo" ${attr}="${e.key}" style="--c:${e.color}">${tear(e.color)}${e.label}</button>`;
  $("#emotionGroups").innerHTML = FAMILIES.map((f) => `<div class="emo-group"><p>${f.label}</p><div class="chips">${
    EMOTIONS.filter((e) => e.fam === f.key).map((e) => emoChip(e)).join("")}</div></div>`).join("");
  const plainChips = (list, attr) => list.map((v) => `<button type="button" class="chip" ${attr}="${esc(v)}">${esc(v)}</button>`).join("");
  $("#reasonChips").innerHTML = plainChips(REASONS, "data-reason");
  $("#placeChips").innerHTML = plainChips(PLACES, "data-place");
  $("#afterChips").innerHTML = plainChips(AFTER, "data-after");
  $("#intensity").innerHTML = [1, 2, 3, 4, 5].map((i) => `<button type="button" data-i="${i}" aria-label="Şiddet ${i}: ${INTENSITY[i]}">${tear("currentColor")}</button>`).join("");

  function syncForm() {
    $$("#emotionGroups .chip").forEach((c) => c.classList.toggle("on", c.dataset.emo === formState.emotion));
    $$("#reasonChips .chip").forEach((c) => c.classList.toggle("on", formState.reasons.includes(c.dataset.reason)));
    $$("#placeChips .chip").forEach((c) => c.classList.toggle("on", c.dataset.place === formState.place));
    $$("#afterChips .chip").forEach((c) => c.classList.toggle("on", c.dataset.after === formState.after));
    $$("#intensity button").forEach((b) => b.classList.toggle("on", Number(b.dataset.i) <= formState.intensity));
    $("#intensityLabel").textContent = INTENSITY[formState.intensity];
    $("#thumbs").innerHTML = formState.photos.map((p, i) =>
      `<div class="photo"><img src="${p.url}" alt="" /><button type="button" data-rm="${i}" aria-label="Fotoğrafı kaldır">${icon("x")}</button></div>`).join("") +
      (formState.photos.length < 8 ? `<button type="button" class="photo-add" id="addPhoto">${icon("camera")}Fotoğraf</button>` : "");
  }

  form.addEventListener("click", (ev) => {
    const t = ev.target.closest("button"); if (!t) return;
    if (t.dataset.emo) { formState.emotion = t.dataset.emo; vibrate(8); }
    else if (t.dataset.reason) {
      const r = t.dataset.reason;
      formState.reasons = formState.reasons.includes(r) ? formState.reasons.filter((x) => x !== r) : [...formState.reasons, r];
    }
    else if (t.dataset.place) formState.place = formState.place === t.dataset.place ? "" : t.dataset.place;
    else if (t.dataset.after) formState.after = formState.after === t.dataset.after ? "" : t.dataset.after;
    else if (t.dataset.i) { formState.intensity = Number(t.dataset.i); vibrate(8); }
    else if (t.dataset.rm !== undefined) formState.photos.splice(Number(t.dataset.rm), 1);
    else if (t.id === "addPhoto") { $("#photoInput").click(); return; }
    else return;
    syncForm();
  });

  // Süre: hızlı seçim + elle saat/dakika (üst sınır 24 saat)
  const DUR_PRESETS = [5, 10, 15, 30, 60, 120, 180];
  $("#durChips").innerHTML = DUR_PRESETS.map((m) => `<button type="button" class="chip" data-dur="${m}">${fmtDur(m).replace(" sa", " saat")}</button>`).join("");
  function setDuration(total, fillBoxes = true) {
    total = Math.max(0, Math.min(1440, Math.round(Number(total) || 0)));
    form.duration.value = total;
    if (fillBoxes) {
      $("#durH").value = Math.floor(total / 60) || "";
      $("#durM").value = total % 60 || "";
    }
    $$("#durChips .chip").forEach((c) => c.classList.toggle("on", Number(c.dataset.dur) === total));
    $("#durationLabel").textContent = total ? fmtDur(total) : "";
  }
  $("#durChips").addEventListener("click", (ev) => {
    const c = ev.target.closest("[data-dur]"); if (c) setDuration(c.dataset.dur);
  });
  ["#durH", "#durM"].forEach((id) => $(id).addEventListener("input", () => {
    const hh = Math.min(23, Math.max(0, parseInt($("#durH").value, 10) || 0));
    const mm = Math.min(59, Math.max(0, parseInt($("#durM").value, 10) || 0));
    setDuration(hh * 60 + mm, false);
  }));

  $("#photoInput").addEventListener("change", async (ev) => {
    for (const f of [...ev.target.files].slice(0, 8 - formState.photos.length)) {
      try { formState.photos.push({ url: await shrinkImage(f, 1100, 0.82) }); } catch { toast("Bu fotoğraf okunamadı."); }
    }
    ev.target.value = ""; syncForm();
  });

  function shrinkImage(file, max, q) {
    return new Promise((res, rej) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", q));
      };
      img.onerror = rej;
      img.src = url;
    });
  }

  function openForm(e = null, day = null) {
    form.reset();
    const now = new Date();
    form.date.max = ymd(now);
    if (e) {
      formState = {
        emotion: e.emotion, intensity: Number(e.intensity) || 3, reasons: [...(e.reasons || [])], place: e.place || "", after: e.after || "",
        photos: (e.photos || []).map((url, i) => ({ url, path: e.photoPaths?.[i] })).filter((p) => p.url || p.path),
      };
      for (const k of ["id", "date", "time", "duration", "why", "who", "city", "memory"]) form[k].value = e[k] ?? "";
      $("#formTitle").textContent = "Kaydı düzenle";
    } else {
      formState = { emotion: "uzuntu", intensity: 3, reasons: [], place: "", after: "", photos: [] };
      form.id.value = "";
      form.date.value = day && day <= ymd(now) ? day : ymd(now);
      form.time.value = form.date.value === ymd(now) ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : "";
      form.duration.value = 10;
      $("#formTitle").textContent = "Yeni kayıt";
    }
    fillDatalists();
    setDuration(form.duration.value);
    syncForm();
    openSheet($("#entrySheet"));
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.date.value) { toast("Bir tarih seç."); return; }
    const e = {
      id: form.id.value || uid(),
      date: form.date.value,
      time: form.time.value,
      emotion: formState.emotion,
      intensity: formState.intensity,
      duration: Math.max(1, Number(form.duration.value) || 0),
      reasons: formState.reasons,
      why: form.why.value.trim(),
      who: form.who.value.trim(),
      place: formState.place,
      city: capitalize(form.city.value.trim()),
      after: formState.after,
      memory: form.memory.value.trim(),
      updatedAt: Date.now(),
    };
    const btn = $("#saveBtn");
    btn.disabled = true; btn.textContent = "Kaydediliyor…";
    try {
      await saveEntry(e, formState.photos);
    } catch (err) {
      console.error(err);
      toast(CLOUD ? "Kaydedilemedi. İnternetini kontrol et." : "Kaydedilemedi. Cihazda yer kalmamış olabilir.");
      return;
    } finally {
      btn.disabled = false; btn.textContent = "Kaydet";
    }
    const i = entries.findIndex((x) => x.id === e.id);
    if (i >= 0) entries[i] = e; else entries.push(e);
    selectedDay = e.date;
    const d = parseDate(e.date); calCursor = new Date(d.getFullYear(), d.getMonth(), 1);
    closeSheet();
    show("calendar");
    const em = emo(e.emotion);
    setTimeout(() => playFx(em.fx, e.intensity), 200);
    toast(MESSAGES[em.fx][Math.floor(Math.random() * MESSAGES[em.fx].length)]);
  });

  const MESSAGES = {
    tears: ["Kaydettim. Ağlamak cesaret ister.", "Gözyaşların burada güvende.", "Bugün kendine iyi davran."],
    flowers: ["Mutluluk gözyaşları en güzeli.", "Ne güzel bir sebep.", "Bu anı sakladım."],
    angry: ["Sinirini buraya bıraktın. Derin bir nefes.", "Kızmaya hakkın var.", "Bırak aksın, geçecek."],
    hearts: ["Özlemek sevmektir.", "Kalbin ne kadar yumuşak.", "Hissetmek güzel bir şey."],
  };

  function fillDatalists() {
    const uniq = (k) => [...new Set(entries.map((e) => e[k]).filter(Boolean))];
    $("#whoList").innerHTML = uniq("who").map((v) => `<option value="${esc(v)}">`).join("");
    const cities = [...new Set([...uniq("city"), "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Eskişehir", "Konya", "Adana", "Trabzon"])];
    $("#cityList").innerHTML = cities.map((v) => `<option value="${esc(v)}">`).join("");
  }

  // ------------------------------------------------------------------
  // Anılar
  // ------------------------------------------------------------------
  let listFilter = "";
  function renderFilterChips() {
    const used = new Set(entries.map((e) => e.emotion));
    $("#filterChips").innerHTML = `<button class="chip ${listFilter ? "" : "on"}" data-f="">Hepsi</button>` +
      EMOTIONS.filter((e) => used.has(e.key)).map((e) => `<button class="chip emo ${listFilter === e.key ? "on" : ""}" data-f="${e.key}" style="--c:${e.color}">${tear(e.color)}${e.label}</button>`).join("");
  }
  $("#filterChips").addEventListener("click", (ev) => {
    const c = ev.target.closest(".chip"); if (!c) return;
    listFilter = c.dataset.f; renderList();
  });
  $("#search").addEventListener("input", () => renderList(false));

  function renderList(chips = true) {
    if (chips) renderFilterChips();
    const q = $("#search").value.toLocaleLowerCase("tr-TR").trim();
    const list = sorted().filter((e) => {
      if (listFilter && e.emotion !== listFilter) return false;
      if (!q) return true;
      return [e.why, e.who, e.city, e.place, e.memory, e.after, ...(e.reasons || []), emo(e.emotion).label]
        .join(" ").toLocaleLowerCase("tr-TR").includes(q);
    });
    $("#listCount").textContent = entries.length ? `${entries.length} kayıt` : "\u00a0";
    const groups = groupBy(list, (e) => e.date.slice(0, 7));
    $("#allList").innerHTML = Object.keys(groups).map((k) => {
      const d = parseDate(k + "-01");
      return `<div class="month-label">${MONTHS[d.getMonth()]} ${d.getFullYear()}<small>${groups[k].length} kayıt</small></div><div class="list">${groups[k].map(entryCard).join("")}</div>`;
    }).join("") || emptyState(entries.length ? "Eşleşen kayıt yok" : "Henüz kayıt yok", entries.length ? "Başka bir şey aramayı dene." : "Ağladığında alttaki + düğmesine bas.", entries.length ? "sad" : "calm");
  }

  // ------------------------------------------------------------------
  // İstatistikler
  // ------------------------------------------------------------------
  function groupBy(arr, fn) { return arr.reduce((acc, x) => { const k = fn(x); (acc[k] ||= []).push(x); return acc; }, {}); }
  function countBy(arr, fn) { const c = {}; for (const x of arr) { for (const k of [].concat(fn(x)).filter(Boolean)) c[k] = (c[k] || 0) + 1; } return c; }
  function dominant(keys) { const c = countBy(keys, (k) => k); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; }

  function renderStats() {
    const years = [...new Set(entries.map((e) => e.date.slice(0, 4)))].sort().reverse();
    const sel = $("#statYear");
    const prev = sel.value;
    const thisYear = String(new Date().getFullYear());
    if (!years.includes(thisYear)) years.unshift(thisYear);
    sel.innerHTML = years.map((y) => `<option>${y}</option>`).join("") + `<option value="all">Tümü</option>`;
    sel.value = prev && [...sel.options].some((o) => o.value === prev) ? prev : thisYear;

    const yr = sel.value;
    const data = yr === "all" ? entries : entries.filter((e) => e.date.startsWith(yr));
    const none = `<p class="muted">Henüz veri yok</p>`;

    const totalMin = data.reduce((s, e) => s + Number(e.duration || 0), 0);
    const avgI = data.length ? (data.reduce((s, e) => s + Number(e.intensity || 0), 0) / data.length).toFixed(1).replace(".", ",") : "–";
    const top = data.length ? emo(dominant(data.map((e) => e.emotion))) : null;
    $("#kpis").innerHTML = `
      <div class="kpi"><span>Ağlama</span><b>${data.length}</b></div>
      <div class="kpi"><span>Toplam süre</span><b>${data.length ? fmtDur(totalMin) : "–"}</b></div>
      <div class="kpi"><span>Ortalama şiddet</span><b>${avgI}</b></div>
      <div class="kpi"><span>En sık duygu</span><b class="small">${top ? tear(top.color) + esc(top.label) : "–"}</b></div>`;

    // aylar
    const months = Array(12).fill(0);
    data.forEach((e) => months[parseDate(e.date).getMonth()]++);
    const lastIdx = yr === thisYear ? new Date().getMonth() : 11;
    const considered = months.slice(0, lastIdx + 1);
    const max = Math.max(...considered), min = Math.min(...considered);
    const maxIdx = considered.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
    const minIdx = considered.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0);
    const peak = Math.max(1, ...months);
    $("#monthChart").innerHTML = months.map((v, i) => {
      const cls = data.length && i <= lastIdx ? (v === max && max > 0 ? "max" : v === min ? "min" : "") : "";
      return `<div class="bar ${cls}"><span class="v">${v || ""}</span><div class="fill" style="height:${(v / peak) * 100}%;animation-delay:${i * 30}ms"></div><span class="l">${MONTHS_SHORT[i]}</span></div>`;
    }).join("");
    const names = (idx) => idx.slice(0, 3).map((i) => MONTHS[i]).join(", ") + (idx.length > 3 ? ` +${idx.length - 3}` : "");
    $("#monthExtremes").innerHTML = data.length && yr !== "all" ? `
      <div><span>En çok ağladığın ay</span><b>${names(maxIdx)} · ${max} kez</b></div>
      <div><span>En az ağladığın ay</span><b>${names(minIdx)} · ${min ? min + " kez" : "hiç"}</b></div>` : "";

    // duygular
    const ec = countBy(data, (e) => e.emotion);
    const ek = Object.keys(ec).sort((a, b) => ec[b] - ec[a]);
    $("#emoStack").innerHTML = ek.map((k, i) => `<i style="width:${(ec[k] / data.length) * 100}%;background:${emo(k).color};animation-delay:${i * 40}ms" title="${esc(emo(k).label)}"></i>`).join("");
    $("#emoStack").hidden = !ek.length;
    $("#emoLegend").innerHTML = ek.map((k) => `<li>${tear(emo(k).color)}<span class="nm">${esc(emo(k).label)}</span><span class="ct">${ec[k]} · %${Math.round((ec[k] / data.length) * 100)}</span></li>`).join("") || `<li>${none}</li>`;

    hbars("#reasonBars", countBy(data, (e) => e.reasons || []));
    hbars("#whoBars", countBy(data, (e) => (e.who ? capitalize(e.who.toLocaleLowerCase("tr-TR")) : "")));
    hbars("#cityBars", countBy(data, (e) => e.city));
    hbars("#placeBars", countBy(data, (e) => e.place));

    const wd = Array(7).fill(0);
    data.forEach((e) => wd[(parseDate(e.date).getDay() + 6) % 7]++);
    vbars("#weekBars", wd, WEEKDAYS);
    const hrs = Array(8).fill(0);
    data.filter((e) => e.time).forEach((e) => hrs[Math.floor(Number(e.time.slice(0, 2)) / 3)]++);
    vbars("#hourBars", hrs, ["00", "03", "06", "09", "12", "15", "18", "21"]);
  }
  $("#statYear").addEventListener("change", renderStats);

  function hbars(sel, counts) {
    const ks = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 6);
    const m = Math.max(1, ...ks.map((k) => counts[k]));
    $(sel).innerHTML = ks.map((k, i) => `<div class="hbar"><span class="name" title="${esc(k)}">${esc(k)}</span><div class="track"><div style="width:${(counts[k] / m) * 100}%;animation-delay:${i * 50}ms"></div></div><span class="n">${counts[k]}</span></div>`).join("") || `<p class="muted">Henüz veri yok</p>`;
  }
  function vbars(sel, vals, labels) {
    const m = Math.max(...vals);
    $(sel).innerHTML = vals.map((v, i) => `<div class="bar ${v === m && m ? "max" : ""}"><span class="v">${v || ""}</span><div class="fill" style="height:${m ? (v / m) * 100 : 0}%"></div><span class="l">${labels[i]}</span></div>`).join("");
  }

  // ------------------------------------------------------------------
  // Efektler
  // ------------------------------------------------------------------
  const fx = $("#fx");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function spawn(cls, vars, html = "") {
    const el = document.createElement("div");
    el.className = cls;
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
    el.innerHTML = html;
    fx.appendChild(el);
    return el;
  }
  const HEART = "M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z";
  const FLOWER_COLORS = ["#f3a6bd", "#f6c453", "#b9a3f0", "#f49a7f", "#8fc7f0", "#f7b98a"];
  function flowerSvg(h, size, color) {
    const petals = [0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-${size * 0.32}" rx="${size * 0.22}" ry="${size * 0.34}" fill="${color}" transform="rotate(${r})"/>`).join("");
    const w = size + 20;
    return `<svg width="${w}" height="${h + size}" viewBox="${-w / 2} ${-size / 2 - 4} ${w} ${h + size}">
      <path class="stem" d="M0 ${h + size / 2} C ${rnd(-14, 14)} ${h * 0.6}, ${rnd(-10, 10)} ${h * 0.3}, 0 0" stroke="#6fb46f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path class="leaf" d="M0 ${h * 0.55} q ${size * 0.45} -${size * 0.3} ${size * 0.6} 0 q -${size * 0.3} ${size * 0.22} -${size * 0.6} 0z" fill="#86c486"/>
      <g class="head">${petals}<circle r="${size * 0.17}" fill="#f8d66a"/></g></svg>`;
  }

  function playFx(kind, intensity = 3) {
    setBuddy(kind, 6000);
    if (reduced.matches) return;
    fx.innerHTML = "";
    if (kind === "tears" || kind === "angry") {
      const n = 14 + intensity * 9;
      for (let i = 0; i < n; i++) {
        spawn("fx-drop", { left: rnd(0, 98) + "%", "--s": rnd(9, 15 + intensity * 2) + "px", "--d": rnd(1.4, 2.4) + "s", "--delay": rnd(0, 1.8) + "s" },
          `<svg viewBox="4 1.5 16 21.5"><path d="${TEAR}"/></svg>`);
      }
      if (intensity >= 4) spawn("fx-pool", {});
      vibrate([12, 60, 12]);
    }
    if (kind === "angry") {
      spawn("fx-vignette", {});
      for (let i = 0; i < 8; i++) spawn("fx-steam", { left: rnd(5, 85) + "%", top: rnd(45, 85) + "%", "--delay": rnd(0, 1) + "s" });
      document.body.classList.remove("shake"); void document.body.offsetWidth; document.body.classList.add("shake");
      vibrate([30, 40, 30]);
    }
    if (kind === "hearts") {
      const cols = ["#ef8fae", "#f3a6bd", "#e57399", "#f7c0d0"];
      for (let i = 0; i < 12 + intensity * 3; i++) {
        spawn("fx-heart", { left: rnd(2, 92) + "%", "--s": rnd(18, 34) + "px", "--d": rnd(2.6, 4) + "s", "--delay": rnd(0, 1.6) + "s", "--x": rnd(-50, 50) + "px", "--rot": rnd(-30, 30) + "deg", "--hc": cols[i % cols.length] },
          `<svg viewBox="3 6 18 16"><path d="${HEART}"/></svg>`);
      }
      vibrate(15);
    }
    if (kind === "flowers") {
      const count = 6 + intensity * 2;
      for (let i = 0; i < count; i++) {
        const size = rnd(34, 58), h = rnd(70, 230);
        const el = spawn("fx-flower", { left: `calc(${((i + 0.5) / count) * 100}% - ${(size + 20) / 2}px)`, "--delay": rnd(0, 0.7) + "s" }, flowerSvg(h, size, FLOWER_COLORS[i % FLOWER_COLORS.length]));
        el.style.left = `calc(${((i + 0.5) / count) * 100}% - ${(size + 20) / 2}px + ${rnd(-12, 12)}px)`;
      }
      for (let i = 0; i < 18; i++) spawn("fx-petal", { left: rnd(0, 100) + "%", "--pc": FLOWER_COLORS[i % FLOWER_COLORS.length], "--d": rnd(2.8, 4.6) + "s", "--delay": rnd(0.6, 2.4) + "s", "--x": rnd(-70, 70) + "px" });
      vibrate([10, 40, 10, 40, 10]);
    }
    clearTimeout(playFx.t);
    playFx.t = setTimeout(() => { fx.innerHTML = ""; document.body.classList.remove("shake"); }, 6200);
  }

  // ------------------------------------------------------------------
  // Bildirim
  // ------------------------------------------------------------------
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2800);
  }

  // ------------------------------------------------------------------
  // Yedek
  // ------------------------------------------------------------------
  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "aglama-gunlugu", version: 2, entries }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aglama-gunlugu-${ymd(new Date())}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("#importInput").addEventListener("change", async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const list = Array.isArray(data) ? data : data.entries;
      if (!Array.isArray(list)) throw new Error();
      let n = 0;
      for (const raw of list) {
        if (!raw || !raw.id || !raw.date) continue;
        const e = normalize(raw);
        const items = (e.photos || []).filter(Boolean).map((url) => ({ url }));
        delete e.photoPaths; delete e.demo;
        await saveEntry(e, items); n++;
      }
      entries = await loadEntries(); refreshAll(); toast(`${n} kayıt yüklendi.`);
    } catch { toast("Bu dosya okunamadı."); }
    ev.target.value = "";
  });

  // ------------------------------------------------------------------
  // Profil: isim, tema rengi, görünüm
  // ------------------------------------------------------------------
  const THEMES = [
    { key: "mavi", label: "Mavi", color: "#3e6fd8" },
    { key: "pembe", label: "Pembe", color: "#cf4f78" },
    { key: "lavanta", label: "Lavanta", color: "#7454d1" },
    { key: "nane", label: "Nane", color: "#23866b" },
    { key: "seftali", label: "Şeftali", color: "#d06a34" },
  ];
  let profile = { name: "", theme: "mavi" };

  function readProfile() {
    const base = { name: "", theme: "mavi" };
    if (CLOUD) {
      const m = (user && user.user_metadata) || {};
      return { name: m.name || "", theme: THEMES.some((t) => t.key === m.theme) ? m.theme : base.theme };
    }
    try { return { ...base, ...JSON.parse(localStorage.getItem("profil") || "{}") }; } catch { return base; }
  }
  function applyProfile() {
    profile = readProfile();
    document.documentElement.dataset.theme = profile.theme;
    localStorage.setItem("tema", profile.theme);
    $("#hello").textContent = profile.name ? `Merhaba ${profile.name}` : "Merhaba";
    updateThemeColor();
  }
  async function saveProfile(patch) {
    const p = { ...profile, ...patch };
    if (CLOUD && user) {
      const { data, error } = await sb.auth.updateUser({ data: { name: p.name, theme: p.theme } });
      if (error) { toast("Kaydedilemedi. İnternetini kontrol et."); return; }
      user = data.user;
    } else {
      localStorage.setItem("profil", JSON.stringify(p));
    }
    applyProfile(); renderProfile();
  }
  function updateThemeColor() {
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    $('meta[name="theme-color"]').setAttribute("content", bg || "#f7f3ee");
  }
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", updateThemeColor);

  function renderProfile() {
    $("#pname").value = profile.name;
    $("#avatar").textContent = (profile.name || (user && user.email) || "?").charAt(0).toLocaleUpperCase("tr-TR");
    $("#accountInfo").textContent = CLOUD && user ? user.email : "Hesapsız · kayıtlar bu cihazda";
    $("#themeChips").innerHTML = THEMES.map((t) => `<button type="button" class="swatch ${t.key === profile.theme ? "on" : ""}" data-th="${t.key}" style="--sw:${t.color}" aria-label="${t.label}"></button>`).join("");
    const scheme = localStorage.getItem("gorunum") || "";
    $$("#schemeSeg button").forEach((b) => b.classList.toggle("on", b.dataset.scheme === scheme));
    $("#logoutBtn").hidden = !CLOUD;
    $("#deleteAccountBtn").hidden = !CLOUD;
    $("#privacyHint").textContent = CLOUD ? "Kayıtların sadece sana açık" : "Kayıtların sadece bu cihazda";
  }
  let nameTimer;
  $("#pname").addEventListener("input", () => {
    $("#avatar").textContent = ($("#pname").value || "?").charAt(0).toLocaleUpperCase("tr-TR");
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => saveProfile({ name: $("#pname").value.trim().slice(0, 40) }), 700);
  });
  $("#themeChips").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-th]"); if (b) { vibrate(8); saveProfile({ theme: b.dataset.th }); }
  });
  $("#schemeSeg").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const s = b.dataset.scheme;
    if (s) { localStorage.setItem("gorunum", s); document.documentElement.dataset.scheme = s; }
    else { localStorage.removeItem("gorunum"); delete document.documentElement.dataset.scheme; }
    updateThemeColor(); renderProfile();
  });
  $("#logoutBtn").addEventListener("click", async () => { await sb.auth.signOut(); });
  $("#wipeBtn").addEventListener("click", async () => {
    if (!entries.length) { toast("Silinecek kayıt yok."); return; }
    if (!confirm(`${entries.length} kaydın ve fotoğrafların kalıcı olarak silinecek. Emin misin?`)) return;
    let fail = 0;
    for (const e of [...entries]) { try { await deleteEntry(e); } catch { fail++; } }
    entries = fail ? await loadEntries() : [];
    refreshAll();
    toast(fail ? "Bazı kayıtlar silinemedi." : "Tüm kayıtların silindi.");
  });
  $("#deleteAccountBtn").addEventListener("click", async () => {
    if (!confirm("Hesabın, tüm kayıtların ve fotoğrafların kalıcı olarak silinecek. Bu geri alınamaz. Emin misin?")) return;
    try {
      const paths = entries.flatMap((e) => e.photoPaths || []);
      for (let i = 0; i < paths.length; i += 100) await sb.storage.from("photos").remove(paths.slice(i, i + 100));
      const { error } = await sb.rpc("delete_my_account");
      if (error) throw error;
      await sb.auth.signOut();
      toast("Hesabın silindi. Kendine iyi bak.");
    } catch (err) {
      console.error(err);
      toast("Hesap silinemedi. Biraz sonra tekrar dene.");
    }
  });

  // ------------------------------------------------------------------
  // Giriş / kayıt
  // ------------------------------------------------------------------
  const REDIRECT = location.origin + location.pathname;
  let authMode = "login";
  let recovering = /type=recovery/.test(location.hash);
  const authForm = $("#authForm");

  function showAuth(mode = "login") {
    authMode = mode;
    $("#auth").hidden = false;
    document.body.classList.add("auth-open");
    authForm.querySelector("[data-for=name]").hidden = mode !== "signup";
    authForm.querySelector("[data-for=email]").hidden = mode === "recovery";
    authForm.querySelector("[data-for=password]").hidden = mode === "forgot";
    authForm.password.autocomplete = mode === "login" ? "current-password" : "new-password";
    $("#authTitle").textContent = { login: "Giriş yap", signup: "Hesap oluştur", forgot: "Şifremi unuttum", recovery: "Yeni şifre" }[mode];
    $("#authSubmit").textContent = { login: "Giriş yap", signup: "Hesap oluştur", forgot: "Sıfırlama linki gönder", recovery: "Şifreyi kaydet" }[mode];
    $$("#authTabs button").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    $("#authTabs").hidden = mode === "forgot" || mode === "recovery";
    $("#forgotLink").hidden = mode !== "login";
    $("#backLink").hidden = mode !== "forgot";
    $(".auth-sub").textContent = { login: "Gözyaşların sadece sana ait.", signup: "Gözyaşların sadece sana ait.", forgot: "E-postana bir sıfırlama linki gönderelim.", recovery: "Yeni şifreni belirle." }[mode];
    authMsg("");
  }
  function hideAuth() { $("#auth").hidden = true; document.body.classList.remove("auth-open"); }
  function authMsg(text, ok = false) { const m = $("#authMsg"); m.textContent = text; m.className = "auth-msg " + (ok ? "ok" : "err"); }

  function trError(m = "") {
    const s = m.toLowerCase();
    if (s.includes("invalid login")) return "E-posta ya da şifre yanlış.";
    if (s.includes("not confirmed")) return "Önce e-postana gelen onay linkine tıklaman gerekiyor.";
    if (s.includes("already registered") || s.includes("already exists")) return "Bu e-postayla zaten bir hesap var. Giriş yapmayı dene.";
    if (s.includes("at least") || s.includes("weak")) return "Şifre en az 6 karakter olmalı.";
    if (s.includes("rate limit") || s.includes("too many") || s.includes("security purposes")) return "Çok fazla deneme oldu. Birkaç dakika sonra tekrar dene.";
    if (s.includes("invalid") && s.includes("email")) return "E-posta adresi geçersiz görünüyor.";
    if (s.includes("same") && s.includes("password")) return "Yeni şifre eskisiyle aynı olamaz.";
    if (s.includes("fetch") || s.includes("network")) return "İnternet bağlantısı yok gibi.";
    return "Bir şeyler ters gitti: " + m;
  }

  $("#authTabs").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) showAuth(b.dataset.mode); });
  $("#forgotLink").addEventListener("click", () => showAuth("forgot"));
  $("#backLink").addEventListener("click", () => showAuth("login"));

  authForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const email = authForm.email.value.trim();
    const password = authForm.password.value;
    const name = authForm.name.value.trim().slice(0, 40);
    if (authMode !== "recovery" && !email) { authMsg("E-posta adresini yaz."); return; }
    const btn = $("#authSubmit"); btn.disabled = true;
    try {
      if (authMode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (authMode === "signup") {
        if (password.length < 6) throw new Error("Password should be at least 6 characters");
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name, theme: "mavi" }, emailRedirectTo: REDIRECT } });
        if (error) throw error;
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw new Error("User already registered");
        if (!data.session) authMsg("E-postana bir onay linki gönderdik. Linke tıkla, sonra buradan giriş yap.", true);
      } else if (authMode === "forgot") {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: REDIRECT });
        if (error) throw error;
        authMsg("Şifre sıfırlama linki e-postana gönderildi.", true);
      } else if (authMode === "recovery") {
        if (password.length < 6) throw new Error("Password should be at least 6 characters");
        const { data, error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        recovering = false;
        history.replaceState(null, "", REDIRECT);
        toast("Şifren güncellendi.");
        startSession(data.user);
      }
    } catch (err) {
      authMsg(trError(err.message));
    } finally {
      btn.disabled = false;
    }
  });

  // ------------------------------------------------------------------
  // Oturum
  // ------------------------------------------------------------------
  let localReady = false;
  let loadedFor = null;

  async function startSession(u) {
    user = u;
    applyProfile();
    if (!user) {
      entries = []; loadedFor = null;
      while (stack.length) closeSheet();
      show("calendar");
      showAuth("login");
      return;
    }
    if (recovering) { showAuth("recovery"); return; }
    hideAuth();
    if (loadedFor === user.id) return;
    loadedFor = user.id;
    try { entries = await loadEntries(); }
    catch (err) { console.error(err); toast("Kayıtlar yüklenemedi. İnternetini kontrol et."); }
    refreshAll();
    await offerMigration();
    handleShortcut();
  }

  async function offerMigration() {
    if (!localReady) return;
    const key = "tasindi-" + user.id;
    if (localStorage.getItem(key)) return;
    const local = (await DB.all()).filter((e) => !e.demo);
    if (!local.length) return;
    if (!confirm(`Bu cihazda hesapsız tuttuğun ${local.length} kayıt var. Hesabına taşıyalım mı?`)) {
      localStorage.setItem(key, "hayir");
      return;
    }
    let n = 0;
    for (const raw of local) {
      try {
        const e = normalize(raw);
        const items = (e.photos || []).filter(Boolean).map((url) => ({ url }));
        delete e.photos; delete e.demo;
        await saveEntry(e, items);
        await DB.del(raw.id);
        n++;
      } catch (err) { console.error(err); }
    }
    localStorage.setItem(key, "evet");
    entries = await loadEntries(); refreshAll();
    toast(`${n} kayıt hesabına taşındı.`);
  }

  // ana ekran kısayolu: "Yeni kayıt"
  function handleShortcut() {
    const p = new URLSearchParams(location.search);
    if (p.get("yeni") === "1") {
      history.replaceState(null, "", location.pathname);
      openForm();
    }
  }

  // ------------------------------------------------------------------
  // Başlat
  // ------------------------------------------------------------------
  (async () => {
    try {
      await DB.open(); localReady = true;
      for (const e of (await DB.all()).filter((x) => x.demo)) await DB.del(e.id);
    } catch { /* tarayıcı depolaması yoksa bulut modu yine çalışır */ }

    applyProfile();
    if (CLOUD) {
      sb.auth.onAuthStateChange((event, session) => {
        setTimeout(() => {
          const u = session ? session.user : null;
          if (event === "PASSWORD_RECOVERY") { recovering = true; user = u; showAuth("recovery"); return; }
          if (event === "USER_UPDATED" || event === "TOKEN_REFRESHED") { if (u) user = u; applyProfile(); return; }
          startSession(u);
        }, 0);
      });
    } else {
      if (!localReady) toast("Tarayıcı depolaması açılamadı.");
      else entries = await loadEntries();
      renderCalendar();
      handleShortcut();
    }
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  })();
})();
