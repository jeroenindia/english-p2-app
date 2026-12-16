/*
 * ui.js — shared screen pieces: toast, pop-up windows, the word pop-up,
 * the translate panel, settings, sticker book and celebrations.
 */
"use strict";

(function () {
  const { esc, $ } = App;

  /* ---------------- toast ---------------- */
  let toastTimer;
  App.toast = (msg) => {
    document.querySelector(".toast")?.remove();
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 2600);
  };

  /* ---------------- modal ---------------- */
  App.modal = (titleHtml, bodyHtml, onClose) => {
    App.closeModal();
    const bg = document.createElement("div");
    bg.className = "modal-bg";
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="modal-h"><h2>${titleHtml}</h2><button class="close" aria-label="Close">✕</button></div>
        <div class="modal-b">${bodyHtml}</div></div>`;
    bg.addEventListener("click", (e) => {
      if (e.target === bg || e.target.closest(".close,[data-close]")) App.closeModal();
    });
    bg._onClose = onClose;
    document.body.appendChild(bg);
    return bg.querySelector(".modal-b");
  };
  App.closeModal = () => {
    const m = document.querySelector(".modal-bg");
    if (m) {
      m._onClose?.();
      m.remove();
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { App.closeModal(); closePop(); }
  });

  /* ---------------- speak buttons (delegated) ---------------- */
  // <button class="spk" data-say="text" data-lang="th">
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-say]");
    if (!b) return;
    e.stopPropagation();
    App.say(b.dataset.say, { lang: b.dataset.lang || "en" });
  });
  App.spk = (text, lang = "en") =>
    `<button class="spk ${lang === "th" ? "th-spk" : ""}" data-say="${esc(text)}" data-lang="${lang}" aria-label="Listen">${lang === "th" ? "ไทย" : "🔊"}</button>`;

  /* ---------------- word pop-up ---------------- */
  let pop = null;
  function closePop() { pop?.remove(); pop = null; }
  document.addEventListener("click", (e) => {
    const w = e.target.closest(".w");
    if (w) {
      e.stopPropagation();
      App.wordPopup(w.dataset.w, w);
      return;
    }
    if (pop && !e.target.closest(".pop")) closePop();
  });

  /** Show meaning of one word next to the element that was tapped. */
  App.wordPopup = async (word, anchor) => {
    closePop();
    App.say(word);
    pop = document.createElement("div");
    pop.className = "pop";
    const th = App.lookup(word);
    pop.innerHTML = `<div class="row"><span class="en grow">${esc(word)}</span>${App.spk(word)}</div>
      <div class="th" lang="th">${th ? esc(th) : "…กำลังแปล"}</div>`;
    document.body.appendChild(pop);
    const r = anchor.getBoundingClientRect();
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = Math.min(window.innerWidth - pw - 8, Math.max(8, r.left + r.width / 2 - pw / 2));
    let top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8) top = r.top - ph - 8;
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    if (!th) {
      const mine = pop;
      const res = await App.translate(word);
      if (mine !== pop) return;
      const el = pop.querySelector(".th");
      if (res.text) el.textContent = res.text;
      else el.innerHTML = `<a href="${esc(App.googleLink(word))}" target="_blank" rel="noopener">Google Translate ↗</a>`;
    }
  };

  /* ---------------- translate panel ---------------- */
  /** Opens the translator, optionally with text already filled in. */
  App.openTranslator = (text = "") => {
    const body = App.modal(
      `🌐 Translate · แปล`,
      `<p class="muted">Type or paste English or Thai. พิมพ์หรือวางข้อความภาษาอังกฤษหรือภาษาไทย</p>
       <textarea id="trIn" placeholder="e.g. There are two textbooks on the table." style="min-height:110px"></textarea>
       <div class="controls">
         <button class="btn" id="trGo">🌐 Translate · แปล</button>
         <button class="btn sky" id="trSay">🔊 Read aloud</button>
         <button class="btn ghost small" id="trClear">Clear</button>
       </div>
       <div class="tr-out" id="trOut" lang="th" aria-live="polite"></div>
       <h3 style="margin-top:14px">Word by word · ทีละคำ</h3>
       <div class="gloss" id="trGloss"></div>
       <p class="muted" id="trSrc" style="font-size:14px"></p>`
    );
    const inp = $("#trIn", body), out = $("#trOut", body), gl = $("#trGloss", body), src = $("#trSrc", body);
    inp.value = text;

    const showGloss = () => {
      const t = inp.value.trim();
      if (App.isThai(t)) {
        const en = App.lookupThai(t);
        gl.innerHTML = en ? `<span><b>${esc(en)}</b><span class="th">${esc(t)}</span></span>` : "";
        return;
      }
      gl.innerHTML = App.gloss(t)
        .map((g) => `<span><b class="w" data-w="${esc(g.en)}">${esc(g.en)}</b><span class="th" lang="th">${esc(g.th || "–")}</span></span>`)
        .join("");
    };
    let run = 0;
    const go = async () => {
      const t = inp.value.trim();
      showGloss();
      if (!t) { out.textContent = ""; return; }
      const me = ++run;
      out.textContent = "…";
      const res = await App.translate(t);
      if (me !== run) return;
      if (res.text) {
        out.textContent = res.text;
        src.textContent = { book: "From the book · จากหนังสือเรียน", claude: "Translated by Claude", online: "Translated by MyMemory (online)" }[res.source] || "";
      } else {
        out.innerHTML = `Could not translate here. <a href="${esc(App.googleLink(t))}" target="_blank" rel="noopener">Open Google Translate ↗</a>`;
        src.textContent = "";
      }
    };
    let typing;
    inp.addEventListener("input", () => { showGloss(); clearTimeout(typing); typing = setTimeout(go, 900); });
    $("#trGo", body).onclick = go;
    $("#trSay", body).onclick = () => {
      const t = inp.value.trim();
      if (t) App.say(t, { lang: App.isThai(t) ? "th" : "en" });
    };
    $("#trClear", body).onclick = () => { inp.value = ""; out.textContent = ""; gl.innerHTML = ""; inp.focus(); };
    if (text) go(); else inp.focus();
  };

  /* Selecting text anywhere shows a small "translate" button. */
  let chip = null;
  document.addEventListener("selectionchange", () => {
    clearTimeout(chip?._t);
    const sel = window.getSelection();
    const t = sel?.toString().trim();
    const ae = document.activeElement;
    if (!t || t.length < 2 || (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName)) || sel.anchorNode?.parentElement?.closest(".modal")) {
      chip?.remove(); chip = null;
      return;
    }
    const r = sel.getRangeAt(0).getBoundingClientRect();
    if (!chip) {
      chip = document.createElement("button");
      chip.className = "btn small sel-chip";
      chip.addEventListener("mousedown", (e) => e.preventDefault());
      chip.addEventListener("click", () => { const txt = window.getSelection().toString().trim(); chip?.remove(); chip = null; App.openTranslator(txt); });
      document.body.appendChild(chip);
    }
    chip.textContent = "🌐 แปล / translate";
    chip.style.left = Math.max(8, Math.min(window.innerWidth - 190, r.left)) + "px";
    chip.style.top = Math.min(window.innerHeight - 56, r.bottom + 8) + "px";
  });

  /* ---------------- celebrations ---------------- */
  App.confetti = (n = 14) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bits = ["⭐", "🎉", "✨", "🌟", "💖", "🎈"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "confetti";
      c.textContent = bits[i % bits.length];
      c.style.left = 20 + Math.random() * 60 + "vw";
      c.style.top = 10 + Math.random() * 20 + "vh";
      c.style.setProperty("--dx", (Math.random() * 40 - 20) + "vw");
      c.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
      c.style.animationDelay = Math.random() * 0.3 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1900);
    }
  };

  const PRAISE = ["Great job!", "Well done!", "Super!", "Excellent!", "You got it!", "Awesome!", "Very good!"];
  const PRAISE_TH = ["เก่งมาก!", "ยอดเยี่ยม!", "ถูกต้อง!", "เยี่ยมเลย!"];

  /** Called after a right answer: star, sound and sometimes a sticker. */
  App.cheer = (stars = 1, speak = true) => {
    const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    if (speak) App.say(p, { rate: 1 });
    App.confetti(8);
    const sticker = App.addStars(stars);
    if (sticker) setTimeout(() => App.showSticker(sticker), 700);
    return p + " " + PRAISE_TH[Math.floor(Math.random() * PRAISE_TH.length)];
  };

  App.showSticker = (s) => {
    App.confetti(24);
    App.say("You got a new sticker!", { rate: 1 });
    App.modal("New sticker! สติกเกอร์ใหม่!", `<div class="reward"><span class="bigstk">${esc(s)}</span>
      <p>You have ${App.state.stars} stars ⭐ — keep going!</p><button class="btn" data-close>Yay! 🎉</button></div>`);
  };

  /** Big end-of-game screen. */
  App.finish = (container, score, total, again, extraHtml = "") => {
    const pct = total ? score / total : 0;
    const mood = pct >= 0.8 ? "wow" : pct >= 0.5 ? "happy" : "think";
    const msg = pct >= 0.8 ? "Fantastic! เก่งมาก!" : pct >= 0.5 ? "Good try! ดีมาก ฝึกอีกนิดนะ" : "Let's practise again! มาฝึกกันอีกครั้งนะ";
    container.innerHTML = `<div class="center">${App.mascot(mood, 140)}
      <h2>${score} / ${total}</h2><p style="font-size:20px">${msg}</p>
      <div style="font-size:40px">${"⭐".repeat(Math.max(1, Math.round(pct * 5)))}</div>
      ${extraHtml}
      <div class="controls" style="justify-content:center"><button class="btn" id="again">🔁 Play again</button>
      <button class="btn ghost" data-back>⬅ Back</button></div></div>`;
    if (pct >= 0.8) App.confetti(30);
    App.say(pct >= 0.8 ? "Fantastic!" : pct >= 0.5 ? "Good try!" : "Let's practise again!", { rate: 1 });
    container.querySelector("#again").onclick = again;
  };

  /* ---------------- settings & stickers ---------------- */
  App.openSettings = () => {
    const s = App.state;
    const body = App.modal(
      "⚙️ Settings · ตั้งค่า",
      `<label style="display:block;font-weight:600">Child's name · ชื่อ</label>
       <input type="text" id="setName" value="${esc(s.name)}" placeholder="e.g. Ploy">
       <label style="display:block;font-weight:600;margin-top:14px">Voice speed · ความเร็วเสียง: <span id="rateV">${s.rate}</span></label>
       <input type="range" id="setRate" min="0.5" max="1.2" step="0.05" value="${s.rate}" style="width:100%">
       <div class="row" style="margin-top:6px"><button class="btn sky small" data-say="Hello! Let's learn English together.">🔊 Test voice</button></div>
       <label class="row" style="margin-top:14px;font-weight:600"><input type="checkbox" id="setThai" ${s.showThai ? "checked" : ""} style="width:24px;height:24px"> Show Thai translations · แสดงคำแปลภาษาไทย</label>
       <p class="muted" style="font-size:14px">Voices: ${App.canSpeak("en") ? "English ✓" : "English ✗"} · ${App.canSpeak("th") ? "Thai ✓" : "Thai ✗ (install a Thai voice in your phone settings)"}</p>
       <hr style="border:0;border-top:2px dashed var(--line);margin:16px 0">
       <h3>Add a book · เพิ่มหนังสือ</h3>
       <p class="muted" style="font-size:15px">Import a book file (.json) made with the format in docs/ADDING_BOOKS.md. To add an article or a page of text, use “My texts” on the home screen.</p>
       <input type="file" id="setImport" accept=".json,application/json">
       <hr style="border:0;border-top:2px dashed var(--line);margin:16px 0">
       <button class="btn ghost small" id="setReset">🗑 Reset stars and progress</button>
       <p id="resetAsk" hidden>Are you sure? <button class="btn small" id="resetYes">Yes, reset</button></p>`,
      () => App.render()
    );
    $("#setName", body).oninput = (e) => { s.name = e.target.value.trim(); App.save(); };
    $("#setRate", body).oninput = (e) => { s.rate = +e.target.value; $("#rateV", body).textContent = s.rate; App.save(); };
    $("#setThai", body).onchange = (e) => { s.showThai = e.target.checked; App.save(); };
    $("#setReset", body).onclick = () => ($("#resetAsk", body).hidden = false);
    $("#resetYes", body).onclick = () => {
      Object.assign(s, { stars: 0, stickers: [], done: {}, wrongWords: {} });
      App.save(); App.updateStarBadge(); App.toast("Progress reset.");
    };
    $("#setImport", body).onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const book = JSON.parse(await f.text());
        if (!book.id || !Array.isArray(book.units)) throw new Error("missing id or units");
        s.myBooks = (s.myBooks || []).filter((b) => b.id !== book.id).concat(book);
        registerBook(book);
        App.buildDictionary();
        App.save();
        App.toast(`Added “${book.title || book.id}” 📚`);
      } catch (err) {
        App.toast("Could not read this file: " + err.message);
      }
    };
  };

  App.openStickers = () => {
    const have = App.state.stickers;
    App.modal(
      "⭐ My stickers · สติกเกอร์ของฉัน",
      `<p style="font-size:20px">You have <b>${App.state.stars}</b> stars. Every 10 stars = 1 new sticker!</p>
       <div class="stickers">${App.STICKERS.map((s, i) => `<span class="${i < have.length ? "" : "empty"}">${i < have.length ? s : "❔"}</span>`).join("")}</div>`
    );
  };

  App.updateStarBadge = () => {
    const el = document.getElementById("starCount");
    if (el) el.textContent = App.state.stars;
  };
})();
