/* Kendine Ağlama Günlüğü — tüm veriler tarayıcıda (IndexedDB) saklanır. */
(() => {
  "use strict";

  // ------------------------------------------------------------------
  // Sabitler
  // ------------------------------------------------------------------
  const EMOTIONS = [
    { key: "uzuntu",     label: "Üzüntü",       emoji: "😢", color: "#7cb7ff", fx: "tears" },
    { key: "mutluluk",   label: "Mutluluk",     emoji: "🥹", color: "#ffcf5c", fx: "flowers" },
    { key: "sinir",      label: "Sinir",        emoji: "😤", color: "#ff8a8a", fx: "angry" },
    { key: "stres",      label: "Stres",        emoji: "😵‍💫", color: "#b9a4ff", fx: "tears" },
    { key: "ozlem",      label: "Özlem",        emoji: "🥺", color: "#ffa6c9", fx: "hearts" },
    { key: "duygulanma", label: "Duygulanma",   emoji: "🥲", color: "#8fd8c0", fx: "hearts" },
    { key: "yalnizlik",  label: "Yalnızlık",    emoji: "🌧️", color: "#9fb2d4", fx: "tears" },
    { key: "kaygi",      label: "Kaygı",        emoji: "😰", color: "#a8c5f0", fx: "tears" },
    { key: "rahatlama",  label: "Rahatlama",    emoji: "😮‍💨", color: "#7fdcc9", fx: "flowers" },
    { key: "gurur",      label: "Gurur",        emoji: "✨", color: "#ffb86b", fx: "flowers" },
    { key: "hayalkirikligi", label: "Hayal kırıklığı", emoji: "😞", color: "#8fa3c8", fx: "tears" },
    { key: "kirginlik",  label: "Kırgınlık",    emoji: "💔", color: "#e89aa8", fx: "tears" },
    { key: "caresizlik", label: "Çaresizlik",   emoji: "😩", color: "#a99fc9", fx: "tears" },
    { key: "pismanlik",  label: "Pişmanlık",    emoji: "😣", color: "#b5a3d8", fx: "tears" },
    { key: "sucluluk",   label: "Suçluluk",     emoji: "😔", color: "#9db0c9", fx: "tears" },
    { key: "utanc",      label: "Utanç",        emoji: "😳", color: "#f5a3b5", fx: "tears" },
    { key: "korku",      label: "Korku",        emoji: "😨", color: "#93b8d8", fx: "tears" },
    { key: "kiskanclik", label: "Kıskançlık",   emoji: "😒", color: "#9ccf9a", fx: "angry" },
    { key: "yorgunluk",  label: "Tükenmişlik",  emoji: "🫠", color: "#b8b4c8", fx: "tears" },
    { key: "nostalji",   label: "Nostalji",     emoji: "📼", color: "#e3b98f", fx: "hearts" },
    { key: "minnet",     label: "Minnettarlık", emoji: "🙏", color: "#f7c97e", fx: "flowers" },
    { key: "aci",        label: "Fiziksel acı", emoji: "🤕", color: "#f4a07a", fx: "tears" },
  ];
  const REASONS = [
    "💔 İlişki / Aşk", "🏠 Aile", "👯 Arkadaş", "📚 Okul / Sınav", "💼 İş", "🎬 Film / Dizi / Kitap",
    "🎵 Müzik", "🩺 Sağlık", "🕊️ Kayıp / Yas", "🧳 Özlem", "🪞 Kendim", "🌙 Hormonlar",
    "🎉 Güzel bir haber", "🐾 Hayvanlar", "🤷 Sebepsiz", "✏️ Diğer",
  ];
  const PLACES = [
    "🏠 Ev", "🛏️ Yatak", "🛁 Banyo", "🏫 Okul", "🏢 İş yeri", "🚗 Araba", "🚌 Toplu taşıma",
    "🚶 Sokak", "☕ Kafe / Restoran", "🎞️ Sinema", "🏥 Hastane", "🏖️ Tatil", "📍 Diğer",
  ];
  const INTENSITY = ["", "Gözlerim doldu", "Birkaç damla", "Ağladım", "Hıçkıra hıçkıra", "Sel oldum 🌊"];
  const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
  const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const emo = (k) => EMOTIONS.find((e) => e.key === k) || EMOTIONS[0];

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
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ------------------------------------------------------------------
  // Depolama (IndexedDB)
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
  // Bulut (Supabase) — config.js doluysa hesaplı mod, boşsa sadece bu cihaz
  // ------------------------------------------------------------------
  const CFG = window.APP_CONFIG || {};
  const CLOUD = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
  const sb = CLOUD ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;
  let user = null;
  const SIGN_TTL = 60 * 60 * 24 * 7; // fotoğraf linkleri 7 gün geçerli

  const toRow = (e) => ({
    id: e.id, user_id: user.id, date: e.date, time: e.time || null, emotion: e.emotion,
    intensity: Number(e.intensity) || 3, duration: Number(e.duration) || 0, reasons: e.reasons || [],
    why: e.why || null, who: e.who || null, place: e.place || null, city: e.city || null,
    after: e.after || null, memory: e.memory || null, photo_paths: e.photoPaths || [],
    updated_at: new Date().toISOString(),
  });

  // 24 Aralık 2026'da girilen kayıtlarda seçenekler emojisiz ("Ev"); formdaki emojili karşılığına çevir
  const plain = (t) => String(t || "").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})]+$/gu, "");
  const AFTERS = [...document.querySelectorAll("select[name=after] option")].map((o) => o.value).filter(Boolean);
  const withEmoji = (v, list) => list.find((x) => plain(x) === plain(v)) || v;
  const restoreLabels = (e) => ({
    ...e, reasons: (e.reasons || []).map((x) => withEmoji(x, REASONS)),
    place: e.place ? withEmoji(e.place, PLACES) : "", after: e.after ? withEmoji(e.after, AFTERS) : "",
  });

  async function loadEntries() {
    if (!CLOUD) return (await DB.all()).filter((e) => !e.demo).map(restoreLabels);
    const { data, error } = await sb.from("entries").select("*").order("date", { ascending: false });
    if (error) throw error;
    const paths = data.flatMap((r) => r.photo_paths || []);
    const urls = {};
    if (paths.length) {
      const { data: signed } = await sb.storage.from("photos").createSignedUrls(paths, SIGN_TTL);
      (signed || []).forEach((x) => { if (x.signedUrl) urls[x.path] = x.signedUrl; });
    }
    return data.map((r) => restoreLabels({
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
  // Görünümler / sekmeler
  // ------------------------------------------------------------------
  function show(view) {
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + view));
    $$(".tabbar button[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    if (view === "stats") renderStats();
    if (view === "list") renderList();
    if (view === "calendar") renderCalendar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  $$(".tabbar button[data-view]").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.view === "new") openForm();
      else show(b.dataset.view);
    })
  );
  $("#quickBtn").addEventListener("click", () => {
    openForm();
    playFx("tears", 2, true);
    toast("Ağlamak iyidir, sakin ol 💙 Hepsini yaz.");
  });

  // ------------------------------------------------------------------
  // Takvim
  // ------------------------------------------------------------------
  let calCursor = new Date(); calCursor.setDate(1);
  let selectedDay = null;

  function renderCalendar() {
    const y = calCursor.getFullYear(), m = calCursor.getMonth();
    $("#calTitle").textContent = `${MONTHS[m]} ${y}`;
    const first = new Date(y, m, 1);
    const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const byDay = groupBy(entries, (e) => e.date);
    const today = ymd(new Date());
    let html = "";
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const key = ymd(d);
      const list = byDay[key] || [];
      if (i >= 35 && d.getMonth() !== m) break;
      const cls = ["day"];
      if (d.getMonth() !== m) cls.push("out");
      if (key === today) cls.push("today");
      if (key === selectedDay) cls.push("selected");
      if (list.length) cls.push("has");
      const tint = list.length ? emo(dominant(list.map((e) => e.emotion))).color + "66" : "";
      const marks = list.slice(0, 3).map((e) => emo(e.emotion).emoji).join("") + (list.length > 3 ? `+${list.length - 3}` : "");
      html += `<div class="${cls.join(" ")}" data-day="${key}" style="${tint ? `--tint:${tint}` : ""}">${d.getDate()}<span class="marks">${marks}</span></div>`;
    }
    $("#calGrid").innerHTML = html;

    // ay özeti
    const monthEntries = entries.filter((e) => { const d = parseDate(e.date); return d.getFullYear() === y && d.getMonth() === m; });
    const total = monthEntries.reduce((s, e) => s + Number(e.duration || 0), 0);
    const avg = monthEntries.length ? (monthEntries.reduce((s, e) => s + Number(e.intensity || 0), 0) / monthEntries.length).toFixed(1) : "–";
    $("#monthMini").innerHTML = `
      <div><b>${monthEntries.length}</b><span>bu ay ağlama</span></div>
      <div><b>${fmtDur(total)}</b><span>toplam süre</span></div>
      <div><b>${avg}</b><span>ort. şiddet 💧</span></div>`;
    if (selectedDay) renderDay(selectedDay);
  }

  $("#calGrid").addEventListener("click", (ev) => {
    const cell = ev.target.closest(".day"); if (!cell) return;
    selectedDay = cell.dataset.day;
    const d = parseDate(selectedDay);
    if (d.getMonth() !== calCursor.getMonth()) { calCursor = new Date(d.getFullYear(), d.getMonth(), 1); }
    renderCalendar();
    $("#dayPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("#prevMonth").addEventListener("click", () => { calCursor.setMonth(calCursor.getMonth() - 1); renderCalendar(); });
  $("#nextMonth").addEventListener("click", () => { calCursor.setMonth(calCursor.getMonth() + 1); renderCalendar(); });
  $("#dayAdd").addEventListener("click", () => openForm(null, selectedDay));

  function renderDay(day) {
    $("#dayPanel").hidden = false;
    $("#dayTitle").textContent = fmtDate(day);
    const list = sorted().filter((e) => e.date === day);
    $("#dayList").innerHTML = list.length ? list.map(entryCard).join("") :
      `<div class="empty"><span class="big">🌈</span>Bu gün hiç ağlamamışsın. Güzel bir gün olmuş olmalı!</div>`;
  }

  // ------------------------------------------------------------------
  // Kayıt kartı + detay
  // ------------------------------------------------------------------
  function entryCard(e) {
    const em = emo(e.emotion);
    const reasons = (e.reasons || []).join(", ");
    const first = (e.photos || []).find(Boolean);
    const pic = first ? `<img class="pic" src="${first}" alt="" />` : "";
    return `<div class="entry" data-id="${e.id}" style="--c:${em.color}">
      <div class="emo">${em.emoji}</div>
      <div>
        <div class="title">${esc(em.label)} · ${"💧".repeat(Number(e.intensity) || 1)}</div>
        <div class="meta">${fmtDate(e.date)}${e.time ? " · " + e.time : ""} · ${fmtDur(e.duration)}${e.city ? " · 📍" + esc(e.city) : ""}</div>
        <div class="txt">${esc(e.why || e.memory || reasons || "")}</div>
      </div>${pic}</div>`;
  }
  document.addEventListener("click", (ev) => {
    const card = ev.target.closest(".entry"); if (!card) return;
    openDetail(card.dataset.id);
  });

  function openDetail(id) {
    const e = entries.find((x) => x.id === id); if (!e) return;
    const em = emo(e.emotion);
    const fact = (t, v) => (v ? `<div><b>${t}</b>${esc(v)}</div>` : "");
    $("#detailBody").innerHTML = `
      <div class="detail-head" style="--c:${em.color}">
        <div class="emo">${em.emoji}</div>
        <h2>${esc(em.label)}</h2>
        <div class="muted">${fmtDate(e.date)}${e.time ? " · " + e.time : ""}</div>
      </div>
      <div class="detail-body">
        <div class="facts">
          ${fact("Şiddet", "💧".repeat(e.intensity) + " " + INTENSITY[e.intensity])}
          ${fact("Süre", fmtDur(e.duration))}
          ${fact("Sebep", (e.reasons || []).join(", "))}
          ${fact("Kim sebep oldu", e.who)}
          ${fact("Nerede", e.place)}
          ${fact("Şehir", e.city)}
          ${fact("Sonrasında", e.after)}
        </div>
        ${e.why ? `<h3>Neden?</h3><p>${esc(e.why)}</p>` : ""}
        ${e.memory ? `<h3>Anı</h3><div class="memory">${esc(e.memory)}</div>` : ""}
        ${(e.photos || []).some(Boolean) ? `<div class="gallery">${e.photos.filter(Boolean).map((p) => `<img src="${p}" alt="anı fotoğrafı" />`).join("")}</div>` : ""}
        <div class="form-actions">
          <button class="btn danger small" data-act="del">Sil</button>
          <button class="btn ghost small" data-act="edit">Düzenle</button>
          <button class="btn small" data-act="close">Kapat</button>
        </div>
      </div>`;
    $("#detailBody").onclick = async (ev) => {
      const act = ev.target.dataset.act; if (!act) return;
      if (act === "close") $("#detail").close();
      if (act === "edit") { $("#detail").close(); openForm(e); }
      if (act === "del" && confirm("Bu kaydı silmek istediğine emin misin?")) {
        try { await deleteEntry(e); } catch { toast("Silinemedi, internetini kontrol et 😕"); return; }
        entries = entries.filter((x) => x.id !== e.id);
        $("#detail").close(); refreshAll(); toast("Kayıt silindi 🫧");
      }
    };
    $("#detail").showModal();
  }
  $("#detail").addEventListener("click", (ev) => { if (ev.target.id === "detail") $("#detail").close(); });

  // ------------------------------------------------------------------
  // Form
  // ------------------------------------------------------------------
  const form = $("#entryForm");
  let formState = { emotion: "uzuntu", intensity: 3, reasons: [], photos: [] };

  $("#emotionChips").innerHTML = EMOTIONS.map((e) => `<button type="button" class="chip" data-emo="${e.key}" style="--c:${e.color}">${e.emoji} ${e.label}</button>`).join("");
  $("#reasonChips").innerHTML = REASONS.map((r) => `<button type="button" class="chip" data-reason="${esc(r)}">${r}</button>`).join("");
  $("#intensity").innerHTML = [1, 2, 3, 4, 5].map((i) => `<button type="button" data-i="${i}" aria-label="Şiddet ${i}">💧</button>`).join("");
  form.place.innerHTML = `<option value="">— seç —</option>` + PLACES.map((p) => `<option>${p}</option>`).join("");

  function syncForm() {
    $$("#emotionChips .chip").forEach((c) => c.classList.toggle("on", c.dataset.emo === formState.emotion));
    $$("#reasonChips .chip").forEach((c) => c.classList.toggle("on", formState.reasons.includes(c.dataset.reason)));
    $$("#intensity button").forEach((b) => b.classList.toggle("on", Number(b.dataset.i) <= formState.intensity));
    $("#intensityLabel").textContent = "· " + INTENSITY[formState.intensity];
    $("#thumbs").innerHTML = formState.photos.map((p, i) => `<div class="thumb"><img src="${p.url}" alt="" /><button type="button" data-rm="${i}" aria-label="Kaldır">×</button></div>`).join("");
  }

  $("#emotionChips").addEventListener("click", (ev) => {
    const c = ev.target.closest(".chip"); if (!c) return;
    formState.emotion = c.dataset.emo; syncForm();
    setBuddy(emo(formState.emotion).fx, 1800);
  });
  $("#reasonChips").addEventListener("click", (ev) => {
    const c = ev.target.closest(".chip"); if (!c) return;
    const r = c.dataset.reason;
    formState.reasons = formState.reasons.includes(r) ? formState.reasons.filter((x) => x !== r) : [...formState.reasons, r];
    syncForm();
  });
  $("#intensity").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    formState.intensity = Number(b.dataset.i); syncForm();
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
    $("#durationLabel").textContent = total ? "· " + fmtDur(total) : "";
  }
  $("#durChips").addEventListener("click", (ev) => {
    const c = ev.target.closest("[data-dur]"); if (c) setDuration(c.dataset.dur);
  });
  ["#durH", "#durM"].forEach((id) => $(id).addEventListener("input", () => {
    const hh = Math.min(23, Math.max(0, parseInt($("#durH").value, 10) || 0));
    const mm = Math.min(59, Math.max(0, parseInt($("#durM").value, 10) || 0));
    setDuration(hh * 60 + mm, false);
  }));
  $("#thumbs").addEventListener("click", (ev) => {
    const i = ev.target.dataset.rm; if (i === undefined) return;
    formState.photos.splice(Number(i), 1); syncForm();
  });
  $("#photoInput").addEventListener("change", async (ev) => {
    const files = [...ev.target.files];
    for (const f of files) {
      try { formState.photos.push({ url: await shrinkImage(f, 1100, 0.82) }); } catch { toast("Bu fotoğraf okunamadı 😕"); }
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
    if (e) {
      formState = { emotion: e.emotion, intensity: Number(e.intensity) || 3, reasons: [...(e.reasons || [])], photos: (e.photos || []).map((url, i) => ({ url, path: e.photoPaths?.[i] })) };
      for (const k of ["id", "date", "time", "duration", "why", "who", "place", "city", "after", "memory"]) form[k].value = e[k] ?? "";
      $("#formTitle").textContent = "Kaydı düzenle ✏️";
    } else {
      formState = { emotion: "uzuntu", intensity: 3, reasons: [], photos: [] };
      form.id.value = "";
      form.date.value = day || ymd(now);
      form.time.value = day && day !== ymd(now) ? "" : `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      form.duration.value = 10;
      $("#formTitle").textContent = "Yeni ağlama kaydı 💧";
    }
    fillDatalists();
    setDuration(form.duration.value);
    syncForm();
    show("new");
  }
  $("#cancelEdit").addEventListener("click", () => show("calendar"));

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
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
      place: form.place.value,
      city: capitalize(form.city.value.trim()),
      after: form.after.value,
      memory: form.memory.value.trim(),
      updatedAt: Date.now(),
    };
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Kaydediliyor…";
    try {
      await saveEntry(e, formState.photos);
    } catch (err) {
      console.error(err);
      toast(CLOUD ? "Kaydedilemedi, internetini kontrol et 😥" : "Kaydedilemedi: depolama dolu olabilir 😥");
      return;
    } finally {
      btn.disabled = false; btn.textContent = "Kaydet 💧";
    }
    const i = entries.findIndex((x) => x.id === e.id);
    if (i >= 0) entries[i] = e; else entries.push(e);
    const em = emo(e.emotion);
    playFx(em.fx, e.intensity);
    toast(MESSAGES[em.fx][Math.floor(Math.random() * MESSAGES[em.fx].length)]);
    selectedDay = e.date;
    const d = parseDate(e.date); calCursor = new Date(d.getFullYear(), d.getMonth(), 1);
    show("calendar");
  });

  const MESSAGES = {
    tears: ["Kaydettim. Ağlamak cesaret ister 💙", "Gözyaşların burada güvende 💧", "Kendine sarıl, hak ediyorsun 🫂"],
    flowers: ["Mutluluk gözyaşları en güzeli 🌸", "Kalbin çiçek açmış! 🌷", "Ne güzel bir sebep 🌼"],
    angry: ["Sinirini buraya bıraktın, oh be 😮‍💨", "Derin bir nefes al... 🌬️", "Haklısın bence 😤💙"],
    hearts: ["Kalbin ne kadar yumuşak 💗", "Hissetmek güzel bir şey 💞", "Özlemek sevmektir 💌"],
  };

  const capitalize = (s) => (s ? s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1) : s);

  function fillDatalists() {
    const uniq = (k) => [...new Set(entries.map((e) => e[k]).filter(Boolean))];
    $("#whoList").innerHTML = uniq("who").map((v) => `<option value="${esc(v)}">`).join("");
    const cities = [...new Set([...uniq("city"), "İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Eskişehir", "Konya", "Adana", "Trabzon"])];
    $("#cityList").innerHTML = cities.map((v) => `<option value="${esc(v)}">`).join("");
  }

  // ------------------------------------------------------------------
  // Anılar listesi
  // ------------------------------------------------------------------
  let listFilter = "";
  $("#filterChips").innerHTML = `<button class="chip on" data-f="">Hepsi</button>` +
    EMOTIONS.map((e) => `<button class="chip" data-f="${e.key}" style="--c:${e.color}">${e.emoji} ${e.label}</button>`).join("");
  $("#filterChips").addEventListener("click", (ev) => {
    const c = ev.target.closest(".chip"); if (!c) return;
    listFilter = c.dataset.f;
    $$("#filterChips .chip").forEach((x) => x.classList.toggle("on", x === c));
    renderList();
  });
  $("#search").addEventListener("input", renderList);

  function renderList() {
    const q = $("#search").value.toLocaleLowerCase("tr-TR").trim();
    const list = sorted().filter((e) => {
      if (listFilter && e.emotion !== listFilter) return false;
      if (!q) return true;
      return [e.why, e.who, e.city, e.place, e.memory, ...(e.reasons || []), emo(e.emotion).label]
        .join(" ").toLocaleLowerCase("tr-TR").includes(q);
    });
    let html = "", lastMonth = "";
    for (const e of list) {
      const mk = e.date.slice(0, 7);
      if (mk !== lastMonth) {
        const d = parseDate(e.date);
        html += `<h3 style="margin:8px 4px 0">${MONTHS[d.getMonth()]} ${d.getFullYear()}</h3>`;
        lastMonth = mk;
      }
      html += entryCard(e);
    }
    $("#allList").innerHTML = html || `<div class="card empty"><span class="big">🫧</span>${entries.length ? "Eşleşen kayıt yok." : "Henüz hiç kayıt yok. Ağladığında 💧 butonuna bas."}</div>`;
  }

  // ------------------------------------------------------------------
  // İstatistikler
  // ------------------------------------------------------------------
  function groupBy(arr, fn) { return arr.reduce((acc, x) => { const k = fn(x); (acc[k] ||= []).push(x); return acc; }, {}); }
  function countBy(arr, fn) { const c = {}; for (const x of arr) { const ks = [].concat(fn(x)).filter(Boolean); for (const k of ks) c[k] = (c[k] || 0) + 1; } return c; }
  function dominant(keys) { const c = countBy(keys, (k) => k); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; }

  function renderStats() {
    const years = [...new Set(entries.map((e) => e.date.slice(0, 4)))].sort().reverse();
    const sel = $("#statYear");
    const prev = sel.value;
    const thisYear = String(new Date().getFullYear());
    if (!years.includes(thisYear)) years.unshift(thisYear);
    sel.innerHTML = years.map((y) => `<option>${y}</option>`).join("") + `<option value="all">Tüm zamanlar</option>`;
    sel.value = prev && [...sel.options].some((o) => o.value === prev) ? prev : thisYear;

    const yr = sel.value;
    const data = yr === "all" ? entries : entries.filter((e) => e.date.startsWith(yr));

    // KPI
    const totalMin = data.reduce((s, e) => s + Number(e.duration || 0), 0);
    const avgI = data.length ? (data.reduce((s, e) => s + Number(e.intensity || 0), 0) / data.length).toFixed(1) : "–";
    const top = data.length ? emo(dominant(data.map((e) => e.emotion))) : null;
    $("#kpis").innerHTML = `
      <div class="kpi"><b>${data.length}</b><span>kez ağladın</span></div>
      <div class="kpi"><b>${fmtDur(totalMin)}</b><span>toplam süre</span></div>
      <div class="kpi"><b>${avgI}</b><span>ort. şiddet 💧</span></div>
      <div class="kpi"><b>${top ? top.emoji : "–"}</b><span>${top ? "en sık: " + top.label : "henüz veri yok"}</span></div>`;

    // Aylar
    const months = Array(12).fill(0);
    data.forEach((e) => months[parseDate(e.date).getMonth()]++);
    const now = new Date();
    const lastIdx = yr === thisYear ? now.getMonth() : 11; // içinde bulunduğumuz yılda gelecek aylar sayılmaz
    const considered = months.slice(0, lastIdx + 1);
    const max = Math.max(...considered), min = Math.min(...considered);
    const maxIdx = considered.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
    const minIdx = considered.map((v, i) => (v === min ? i : -1)).filter((i) => i >= 0);
    $("#monthChart").innerHTML = months.map((v, i) => {
      const cls = data.length && i <= lastIdx ? (v === max && max > 0 ? "max" : v === min ? "min" : "") : "";
      return `<div class="bar ${cls}"><span class="v">${v || ""}</span><div class="fill" style="height:${max ? (v / max) * 100 : 0}%;animation-delay:${i * 40}ms"></div><span class="l">${MONTHS_SHORT[i]}</span></div>`;
    }).join("");
    const names = (idx) => idx.slice(0, 4).map((i) => MONTHS[i]).join(", ") + (idx.length > 4 ? ` +${idx.length - 4}` : "");
    $("#monthExtremes").innerHTML = data.length ? `
      <div style="border:2px solid #ffd0e3">😭 En çok ağladığın ay<b>${names(maxIdx)}</b>${max} kez</div>
      <div style="border:2px solid #c9f1df">🌈 En az ağladığın ay<b>${names(minIdx)}</b>${min ? min + " kez" : "hiç ağlamadın!"}</div>` : "";

    // Duygular (donut)
    const ec = countBy(data, (e) => e.emotion);
    const ek = Object.keys(ec).sort((a, b) => ec[b] - ec[a]);
    let acc = 0;
    const stops = ek.map((k) => { const from = acc; acc += (ec[k] / data.length) * 100; return `${emo(k).color} ${from}% ${acc}%`; });
    const donut = $("#emoDonut");
    donut.style.background = stops.length ? `conic-gradient(${stops.join(",")})` : "#eef4ff";
    donut.dataset.center = data.length ? "💧" + data.length : "0";
    $("#emoLegend").innerHTML = ek.map((k) => `<li><i style="background:${emo(k).color}"></i>${emo(k).emoji} ${emo(k).label} <span class="muted">${ec[k]} · %${Math.round((ec[k] / data.length) * 100)}</span></li>`).join("") || `<li class="muted">Henüz veri yok</li>`;

    // Yatay çubuklar
    hbars("#reasonBars", countBy(data, (e) => e.reasons || []));
    hbars("#whoBars", countBy(data, (e) => (e.who ? capitalize(e.who.toLocaleLowerCase("tr-TR")) : "")));
    hbars("#cityBars", countBy(data, (e) => e.city));
    hbars("#placeBars", countBy(data, (e) => e.place));

    // Hafta günleri & saatler
    const wd = Array(7).fill(0);
    data.forEach((e) => wd[(parseDate(e.date).getDay() + 6) % 7]++);
    vbars("#weekBars", wd, WEEKDAYS);
    const hrs = Array(8).fill(0);
    data.filter((e) => e.time).forEach((e) => hrs[Math.floor(Number(e.time.slice(0, 2)) / 3)]++);
    vbars("#hourBars", hrs, ["00", "03", "06", "09", "12", "15", "18", "21"]);
  }
  $("#statYear").addEventListener("change", renderStats);

  function hbars(sel, counts) {
    const ks = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 8);
    const m = Math.max(1, ...ks.map((k) => counts[k]));
    $(sel).innerHTML = ks.map((k, i) => `<div class="hbar"><span class="name" title="${esc(k)}">${esc(k)}</span><div class="track"><div style="width:${(counts[k] / m) * 100}%;animation-delay:${i * 60}ms"></div></div><span class="n">${counts[k]}</span></div>`).join("") || `<p class="muted">Henüz veri yok</p>`;
  }
  function vbars(sel, vals, labels) {
    const m = Math.max(...vals);
    $(sel).innerHTML = vals.map((v, i) => `<div class="bar ${v === m && m ? "max" : ""}"><span class="v">${v || ""}</span><div class="fill" style="height:${m ? (v / m) * 100 : 0}%"></div><span class="l">${labels[i]}</span></div>`).join("");
  }

  // ------------------------------------------------------------------
  // Efektler: gözyaşı, çiçek, kalp, sinir
  // ------------------------------------------------------------------
  const fx = $("#fx");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function spawn(cls, styles, html = "") {
    const el = document.createElement("div");
    el.className = cls;
    for (const [k, v] of Object.entries(styles)) el.style.setProperty(k, v);
    el.innerHTML = html;
    fx.appendChild(el);
    return el;
  }

  function playFx(kind, intensity = 3, light = false) {
    if (reduced) return;
    fx.innerHTML = "";
    setBuddy(kind, 4500);
    const n = light ? 18 : 20 + intensity * 14;
    if (kind === "tears" || kind === "angry" || kind === "hearts") {
      for (let i = 0; i < (kind === "hearts" ? n / 2 : n); i++) {
        const s = rnd(10, 22 + intensity * 2);
        spawn("drop", { left: rnd(0, 100) + "%", "--s": s + "px", "--d": rnd(1.3, 2.4) + "s", "--delay": rnd(0, 2) + "s" });
      }
      if (intensity >= 4 && !light) spawn("puddle", {});
    }
    if (kind === "angry") {
      spawn("flash", { background: "radial-gradient(circle, rgba(255,120,120,.25), transparent 70%)" });
      for (let i = 0; i < 10; i++) spawn("steam", { left: rnd(5, 90) + "%", top: rnd(40, 85) + "%", "--delay": rnd(0, 1.2) + "s" });
      for (let i = 0; i < 4; i++) { const z = spawn("zap", { left: rnd(5, 85) + "%", top: rnd(10, 50) + "%", "--delay": rnd(0, 1.5) + "s" }); z.textContent = "⚡"; }
    }
    if (kind === "hearts") {
      const hs = ["💗", "💞", "💕", "🩷", "💌"];
      for (let i = 0; i < 16 + intensity * 3; i++) {
        const h = spawn("heart", { left: rnd(0, 95) + "%", "--s": rnd(18, 40) + "px", "--d": rnd(2.5, 4) + "s", "--delay": rnd(0, 1.8) + "s", "--x": rnd(-60, 60) + "px", "--rot": rnd(-40, 40) + "deg" });
        h.textContent = hs[i % hs.length];
      }
    }
    if (kind === "flowers") {
      spawn("flash", { background: "radial-gradient(circle at 50% 100%, rgba(255,230,150,.35), transparent 70%)" });
      const colors = ["#ffb3d1", "#ffd36e", "#c8b6ff", "#ff9e9e", "#9ee0ff", "#ffc29e"];
      const count = 8 + intensity * 2;
      for (let i = 0; i < count; i++) {
        const s = rnd(44, 80), h = rnd(80, 260);
        const pc = colors[i % colors.length];
        const petals = Array.from({ length: 6 }, (_, k) => `<i style="--r:${k * 60}deg"></i>`).join("");
        spawn("flower", { left: `calc(${(i + 0.5) * (100 / count)}% - ${s / 2}px + ${rnd(-15, 15)}px)`, "--s": s + "px", "--h": h + "px", "--pc": pc, "--delay": rnd(0, 0.8) + "s" },
          `<div class="stem"></div><div class="leaf" style="transform:rotate(${Math.random() > .5 ? -30 : 200}deg)"></div><div class="head" style="--pc:${pc}">${petals}<b></b></div>`);
      }
      for (let i = 0; i < 24; i++) spawn("petal", { left: rnd(0, 100) + "%", "--pc": colors[i % colors.length], "--d": rnd(2.5, 4.5) + "s", "--delay": rnd(0.5, 2.5) + "s", "--x": rnd(-80, 80) + "px" });
    }
    clearTimeout(playFx.t);
    playFx.t = setTimeout(() => (fx.innerHTML = ""), 6000);
  }

  function setBuddy(kind, ms) {
    const b = $("#buddy");
    b.className = "cloud-buddy " + ({ tears: "buddy-sad", hearts: "buddy-sad", angry: "buddy-angry", flowers: "buddy-happy" }[kind] || "");
    clearTimeout(setBuddy.t);
    setBuddy.t = setTimeout(() => (b.className = "cloud-buddy"), ms);
  }

  // ------------------------------------------------------------------
  // Toast
  // ------------------------------------------------------------------
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2800);
  }

  // ------------------------------------------------------------------
  // Yedek al / yükle / örnek veri
  // ------------------------------------------------------------------
  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "aglama-gunlugu", version: 1, entries }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aglama-gunlugu-${ymd(new Date())}.json`;
    a.click(); URL.revokeObjectURL(a.href);
  });
  $("#importInput").addEventListener("change", async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const list = Array.isArray(data) ? data : data.entries;
      if (!Array.isArray(list)) throw new Error();
      let n = 0;
      for (const e of list) {
        if (!e || !e.id || !e.date) continue;
        const items = (e.photos || []).filter(Boolean).map((url) => ({ url }));
        delete e.photoPaths; delete e.demo;
        await saveEntry(e, items); n++;
      }
      entries = await loadEntries(); refreshAll(); toast(`${n} kayıt yüklendi 📥`);
    } catch { toast("Bu dosya okunamadı 😕"); }
    ev.target.value = "";
  });
  function refreshAll() {
    renderCalendar();
    if ($("#view-stats").classList.contains("active")) renderStats();
    if ($("#view-list").classList.contains("active")) renderList();
  }

  // ------------------------------------------------------------------
  // Profil & kişiselleştirme (isim, avatar, tema rengi)
  // ------------------------------------------------------------------
  const AVATARS = ["☁️", "🌧️", "🌈", "🐰", "🐱", "🐻", "🐼", "🦋", "🌸", "🍓", "🌙", "⭐", "🐳", "🧸", "🐥", "🍄"];
  const THEMES = [
    { key: "mavi", label: "Gökyüzü", color: "#7cb7ff" },
    { key: "pembe", label: "Pamuk şeker", color: "#ff8fbf" },
    { key: "lavanta", label: "Lavanta", color: "#a98bff" },
    { key: "nane", label: "Nane", color: "#4fc9a4" },
    { key: "seftali", label: "Şeftali", color: "#ff9f6e" },
  ];
  let profile = { name: "", avatar: "☁️", theme: "mavi" };
  let pState = { ...profile };

  function readProfile() {
    const base = { name: "", avatar: "☁️", theme: "mavi" };
    if (CLOUD) {
      const m = (user && user.user_metadata) || {};
      return { name: m.name || "", avatar: m.avatar || base.avatar, theme: m.theme || base.theme };
    }
    try { return { ...base, ...JSON.parse(localStorage.getItem("profil") || "{}") }; } catch { return base; }
  }
  function applyProfile() {
    profile = readProfile();
    document.documentElement.dataset.theme = profile.theme;
    localStorage.setItem("tema", profile.theme); // açılışta renk zıplamasın
    $("#avatarBtn").textContent = profile.avatar;
    $("#hello").textContent = profile.name
      ? `Merhaba ${profile.name} 🫧 ağlamak da bir duygu`
      : "ağlamak da bir duygu, saklamaya gerek yok 💧";
  }

  function renderProfileChips() {
    $("#avatarChips").innerHTML = AVATARS.map((a) => `<button type="button" class="chip avatar ${a === pState.avatar ? "on" : ""}" data-av="${a}">${a}</button>`).join("");
    $("#themeChips").innerHTML = THEMES.map((t) => `<button type="button" class="chip ${t.key === pState.theme ? "on" : ""}" data-th="${t.key}" style="--c:${t.color}"><i class="swatch" style="background:${t.color}"></i>${t.label}</button>`).join("");
  }
  function openProfile() {
    pState = { ...profile };
    $("#pname").value = profile.name;
    renderProfileChips();
    $("#accountInfo").textContent = CLOUD && user ? `Hesap: ${user.email}` : "Kayıtların sadece bu cihazda duruyor.";
    $("#logoutBtn").hidden = !CLOUD;
    $("#profile").showModal();
  }
  $("#avatarBtn").addEventListener("click", openProfile);
  $("#avatarChips").addEventListener("click", (ev) => {
    const c = ev.target.closest("[data-av]"); if (!c) return;
    pState.avatar = c.dataset.av; renderProfileChips();
  });
  $("#themeChips").addEventListener("click", (ev) => {
    const c = ev.target.closest("[data-th]"); if (!c) return;
    pState.theme = c.dataset.th; renderProfileChips();
    document.documentElement.dataset.theme = pState.theme; // canlı önizleme
  });
  $("#profileCancel").addEventListener("click", () => { applyProfile(); $("#profile").close(); });
  $("#profile").addEventListener("cancel", () => applyProfile());
  $("#profileSave").addEventListener("click", async () => {
    const p = { name: $("#pname").value.trim().slice(0, 40), avatar: pState.avatar, theme: pState.theme };
    if (CLOUD) {
      const { data, error } = await sb.auth.updateUser({ data: p });
      if (error) { toast("Kaydedilemedi, internetini kontrol et 😕"); return; }
      user = data.user;
    } else {
      localStorage.setItem("profil", JSON.stringify(p));
    }
    applyProfile(); $("#profile").close(); toast("Profilin güncellendi 💙");
    setBuddy("flowers", 1800);
  });
  $("#logoutBtn").addEventListener("click", async () => {
    $("#profile").close();
    await sb.auth.signOut();
  });
  $("#wipeBtn").addEventListener("click", async () => {
    if (!entries.length) { toast("Silinecek kayıt yok 🫧"); return; }
    if (!confirm(`${entries.length} kaydın ve fotoğrafların kalıcı olarak silinecek. Emin misin?`)) return;
    let fail = 0;
    for (const e of [...entries]) { try { await deleteEntry(e); } catch { fail++; } }
    entries = fail ? await loadEntries() : [];
    $("#profile").close(); refreshAll();
    toast(fail ? "Bazı kayıtlar silinemedi 😕" : "Tüm kayıtların silindi 🫧");
  });

  // ------------------------------------------------------------------
  // Giriş / kayıt ekranı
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
    authForm.password.required = mode !== "forgot";
    authForm.email.required = mode !== "recovery";
    authForm.password.autocomplete = mode === "login" ? "current-password" : "new-password";
    $("#authTitle").textContent = { login: "Tekrar hoş geldin 💧", signup: "Hesap oluştur 🌸", forgot: "Şifremi unuttum 🔑", recovery: "Yeni şifreni belirle 🔑" }[mode];
    $("#authSubmit").textContent = { login: "Giriş yap", signup: "Hesap oluştur", forgot: "Sıfırlama linki gönder", recovery: "Şifreyi kaydet" }[mode];
    $$("#authTabs button").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    $("#authTabs").hidden = mode === "forgot" || mode === "recovery";
    $("#forgotLink").hidden = mode !== "login";
    $("#backLink").hidden = mode !== "forgot";
    authMsg("");
  }
  function hideAuth() { $("#auth").hidden = true; document.body.classList.remove("auth-open"); }
  function authMsg(text, ok = false) { const m = $("#authMsg"); m.textContent = text; m.className = "auth-msg " + (ok ? "ok" : "err"); }

  function trError(m = "") {
    const s = m.toLowerCase();
    if (s.includes("invalid login")) return "E-posta ya da şifre yanlış 🙈";
    if (s.includes("not confirmed")) return "Önce e-postana gelen onay linkine tıklaman lazım 💌";
    if (s.includes("already registered") || s.includes("already exists")) return "Bu e-postayla zaten bir hesap var, giriş yapmayı dene";
    if (s.includes("at least") || s.includes("weak")) return "Şifre en az 6 karakter olmalı";
    if (s.includes("rate limit") || s.includes("too many") || s.includes("security purposes")) return "Çok fazla deneme oldu, birkaç dakika sonra tekrar dene ⏳";
    if (s.includes("invalid") && s.includes("email")) return "E-posta adresi geçersiz görünüyor";
    if (s.includes("same") && s.includes("password")) return "Yeni şifre eskisiyle aynı olamaz";
    if (s.includes("fetch") || s.includes("network")) return "İnternet bağlantısı yok gibi 📶";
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
    const btn = $("#authSubmit"); btn.disabled = true;
    try {
      if (authMode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (authMode === "signup") {
        if (password.length < 6) throw new Error("Password should be at least 6 characters");
        const { data, error } = await sb.auth.signUp({
          email, password,
          options: { data: { name, avatar: "☁️", theme: "mavi" }, emailRedirectTo: REDIRECT },
        });
        if (error) throw error;
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw new Error("User already registered");
        if (!data.session) authMsg("E-postana bir onay linki gönderdik 💌 Linke tıkla, sonra buradan giriş yap.", true);
      } else if (authMode === "forgot") {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: REDIRECT });
        if (error) throw error;
        authMsg("Şifre sıfırlama linki e-postana gönderildi 💌", true);
      } else if (authMode === "recovery") {
        if (password.length < 6) throw new Error("Password should be at least 6 characters");
        const { data, error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        recovering = false;
        history.replaceState(null, "", REDIRECT);
        toast("Şifren güncellendi 💙");
        startSession(data.user);
      }
    } catch (err) {
      authMsg(trError(err.message));
    } finally {
      btn.disabled = false;
    }
  });

  // ------------------------------------------------------------------
  // Oturum: giriş yapınca kayıtları yükle, eski cihaz kayıtlarını taşı
  // ------------------------------------------------------------------
  let localReady = false;
  let loadedFor = null;

  async function startSession(u) {
    user = u;
    applyProfile();
    if (!user) {
      entries = []; loadedFor = null; refreshAll();
      showAuth("login");
      return;
    }
    if (recovering) { showAuth("recovery"); return; }
    hideAuth();
    if (loadedFor === user.id) return;
    loadedFor = user.id;
    try { entries = await loadEntries(); }
    catch (err) { console.error(err); toast("Kayıtlar yüklenemedi, internetini kontrol et 😕"); }
    refreshAll();
    await offerMigration();
  }

  async function offerMigration() {
    if (!localReady) return;
    const key = "tasindi-" + user.id;
    if (localStorage.getItem(key)) return;
    const local = (await DB.all()).filter((e) => !e.demo);
    if (!local.length) return;
    if (!confirm(`Bu cihazda hesapsız tuttuğun ${local.length} kayıt var. Hesabına taşıyalım mı? 💧`)) {
      localStorage.setItem(key, "hayir");
      return;
    }
    let n = 0;
    for (const e of local) {
      try {
        const items = (e.photos || []).filter(Boolean).map((url) => ({ url }));
        const copy = { ...e }; delete copy.photos; delete copy.demo;
        await saveEntry(copy, items);
        await DB.del(e.id);
        n++;
      } catch (err) { console.error(err); }
    }
    localStorage.setItem(key, "evet");
    entries = await loadEntries(); refreshAll();
    toast(`${n} kayıt hesabına taşındı ☁️`);
  }

  // ------------------------------------------------------------------
  // Başlat
  // ------------------------------------------------------------------
  (async () => {
    try {
      await DB.open(); localReady = true;
      // eski sürümdeki "örnek veri" kayıtlarını temizle (gerçek kayıtlara dokunmaz)
      for (const e of (await DB.all()).filter((x) => x.demo)) await DB.del(e.id);
    } catch { /* tarayıcı depolaması yoksa bulut modu yine çalışır */ }

    if (CLOUD) {
      $("#backupText").textContent = "Kayıtların hesabında saklanıyor; hangi cihazdan girersen gir hepsini görürsün. İstersen yine de dosya olarak yedek alabilirsin.";
      applyProfile();
      sb.auth.onAuthStateChange((event, session) => {
        // Supabase, bu callback içinde bekleme yapılmamasını öneriyor
        setTimeout(() => {
          const u = session ? session.user : null;
          if (event === "PASSWORD_RECOVERY") { recovering = true; user = u; showAuth("recovery"); return; }
          if (event === "USER_UPDATED" || event === "TOKEN_REFRESHED") { if (u) user = u; applyProfile(); return; }
          startSession(u);
        }, 0);
      });
    } else {
      applyProfile();
      if (!localReady) toast("Tarayıcı depolaması açılamadı 😥");
      else entries = await loadEntries();
      renderCalendar();
    }
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  })();
})();
