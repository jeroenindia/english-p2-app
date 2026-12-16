/*
 * views.js — the screens: home, unit (with tabs), games, "My texts"
 * and the review of missed words. Each view writes into <main id="view">.
 */
"use strict";

(function () {
  const { esc, $, $$ } = App;
  const view = () => document.getElementById("view");

  /* ================================================================ */
  /* Home                                                              */
  /* ================================================================ */
  App.viewHome = () => {
    App.setTop("English P2 · ภาษาอังกฤษ ป.2", false);
    const s = App.state;
    const hello = s.name ? `Hello, ${esc(s.name)}!` : "Hello!";
    const missed = Object.keys(s.wrongWords || {}).length;
    view().innerHTML = `
      <section class="hero">
        <div>${App.mascot("happy", 130)}</div>
        <div>
          <span class="bubble">${hello} สวัสดี! I'm Pom 🐘</span>
          <h1>Let's learn English!</h1>
          <p lang="th">มาเรียนภาษาอังกฤษกับปอมกันเถอะ</p>
          <div class="stats"><span class="stat">⭐ ${s.stars} stars</span><span class="stat">🏅 ${s.stickers.length} stickers</span>
          <span class="stat">${s.stickers.slice(-6).join(" ") || "Earn stickers!"}</span></div>
        </div>
      </section>
      ${App.books.map((b, bi) => bookHtml(b, bi)).join("")}
      <div class="section-h"><h2>📝 My texts · ข้อความของฉัน</h2><span class="muted">Add a page from another book or an article.</span></div>
      <div class="mytexts">
        ${(s.myTexts || []).map((t) => `<button class="unit-tile" data-go="text-${esc(t.id)}"><span class="pic">📄</span><span class="t">${esc(t.title)}</span><span class="th">${esc(t.text.slice(0, 60))}…</span></button>`).join("")}
        <button class="btn grape" data-go="addtext">➕ Add text or article · เพิ่มข้อความ</button>
      </div>
      <div class="section-h"><h2>🔁 Practice · ฝึกซ้ำ</h2></div>
      <div class="row">
        <button class="btn sky" data-go="review" ${missed ? "" : "disabled"}>✍️ Words I missed (${missed})</button>
        <button class="btn sun" id="openTr">🌐 Translate anything · แปลภาษา</button>
        <button class="btn ghost" id="openSt">🏅 My stickers</button>
      </div>`;
    $("#openTr").onclick = () => App.openTranslator();
    $("#openSt").onclick = App.openStickers;
  };

  function unitProgress(bi, u) {
    const keys = Object.keys(App.state.done).filter((k) => k.startsWith(`${bi}/${u.id}/`));
    return Math.min(1, keys.length / 5);
  }

  function bookHtml(b, bi) {
    return `<div class="section-h"><h2>${esc(b.cover || "📚")} ${esc(b.title)}</h2><span class="th muted">${esc(b.titleTh || "")}</span></div>
      <div class="units">${b.units.map((u) => `
        <button class="unit-tile" data-go="b${bi}-${esc(u.id)}-${u.alphabet ? "abc" : "words"}">
          ${App.pic(u.pic)}<span class="no">${u.no ? "Unit " + u.no : "Starter"}</span>
          <span class="t">${esc(u.title)}</span>
          <span class="th" lang="th">${esc(u.titleTh || "")}</span>
          <span class="progress"><i style="width:${Math.round(unitProgress(bi, u) * 100)}%"></i></span>
        </button>`).join("")}</div>`;
  }

  /* ================================================================ */
  /* Unit page                                                         */
  /* ================================================================ */
  const TABS = [
    { id: "words", label: "🖼️ Words", th: "คำศัพท์", ok: (u) => (u.words || []).length },
    { id: "abc", label: "🔤 ABC", ok: (u) => u.alphabet },
    { id: "story", label: "📖 Story", th: "อ่าน", ok: (u) => u.reading },
    { id: "talk", label: "💬 Talk", th: "สนทนา", ok: (u) => u.dialogue },
    { id: "grammar", label: "✏️ Grammar", th: "ไวยากรณ์", ok: (u) => u.grammar },
    { id: "sounds", label: "🔊 Sounds", th: "เสียง", ok: (u) => u.phonics },
    { id: "games", label: "🎮 Games", th: "เกม", ok: () => true },
    { id: "test", label: "✅ Check answers", th: "ตรวจคำตอบ", ok: (u) => u.reading || u.grammar || u.dialogue },
  ];

  App.viewUnit = (bi, unitId, tab, sub) => {
    const book = App.books[bi];
    const unit = book && book.units.find((u) => u.id === unitId);
    if (!unit) return App.go("home");
    App.currentBook = book;
    App.setTop(`${unit.no ? "Unit " + unit.no : "Starter"} · ${unit.title}`, true);
    const tabs = TABS.filter((t) => t.ok(unit));
    if (!tabs.some((t) => t.id === tab)) tab = tabs[0].id;
    const base = `b${bi}-${unit.id}`;
    view().innerHTML = `
      <section class="unit-head" ${sub ? "hidden" : ""}>
        <div><div class="no">${unit.no ? "Unit " + unit.no : "Starter"} · ${esc(unit.topic || "")} <span lang="th">${esc(unit.topicTh || "")}</span></div>
          <h1>${App.tappable(unit.title)}</h1><div lang="th">${esc(unit.titleTh || "")}</div></div>
        ${App.pic(unit.pic, "big")}
      </section>
      <nav class="tabs" role="tablist">${tabs.map((t) => `<button role="tab" aria-selected="${t.id === tab}" data-go="${base}-${t.id}" class="${App.state.done[`${bi}/${unit.id}/${t.id}`] ? "done" : ""}">${t.label}</button>`).join("")}</nav>
      <section id="tabBody" class="${App.state.showThai ? "" : "hide-thai"}"></section>`;
    $(".tabs [aria-selected=true]")?.scrollIntoView({ inline: "center", block: "nearest" });
    const body = $("#tabBody");
    const key = `${bi}/${unit.id}/${tab}`;
    ({ words: tabWords, abc: tabAbc, story: tabStory, talk: tabTalk, grammar: tabGrammar, sounds: tabSounds, games: tabGames, test: tabTest }[tab])(body, unit, key, { bi, base, sub });
  };

  /* ---------------- Words ---------------- */
  function wordCard(w) {
    return `<button class="word-card" data-en="${esc(w.en)}" data-th="${esc(w.th)}">${App.pic(w.pic)}<span class="en">${esc(w.en)}</span><span class="th" lang="th">${esc(w.th)}</span></button>`;
  }

  function tabWords(box, unit, key, ctx) {
    const words = unit.words || [];
    const extra = unit.extraWords || [];
    box.innerHTML = `
      <div class="controls"><button class="btn" id="playAll">▶ Play all words · ฟังทุกคำ</button>
        <button class="btn ghost small" id="thaiT">${App.state.showThai ? "🙈 Hide Thai" : "👀 Show Thai"}</button>
        <span class="muted">Tap a card to hear it. แตะการ์ดเพื่อฟังเสียง</span></div>
      <div class="word-grid">${words.map(wordCard).join("")}</div>
      ${extra.length ? `<h2 style="margin-top:22px">More words · คำเพิ่มเติม</h2><div class="word-grid">${extra.map(wordCard).join("")}</div>` : ""}
      ${(unit.phrases || []).length ? `<h2 style="margin-top:22px">Say it · ประโยคสำคัญ</h2><div class="card">${unit.phrases.map((p) => `
        <div class="phrase">${App.spk(p.en)}<div class="grow"><div class="en">${App.tappable(p.en)}</div><div class="tr" lang="th">${esc(p.th)}</div></div>${App.spk(p.th, "th")}</div>`).join("")}</div>` : ""}
      <div class="controls" style="margin-top:18px"><button class="btn mint" data-go="${ctx.base}-games">🎮 Play word games ➜</button></div>`;
    let stopAll = false;
    const sayCard = async (c) => {
      $$(".word-card.playing", box).forEach((x) => x.classList.remove("playing"));
      c.classList.add("playing");
      await App.say(c.dataset.en);
      if (App.state.showThai && App.canSpeak("th")) await App.say(c.dataset.th, { lang: "th" });
      c.classList.remove("playing");
    };
    $$(".word-card", box).forEach((c) => (c.onclick = () => { stopAll = true; sayCard(c); }));
    $("#playAll", box).onclick = async () => {
      stopAll = false;
      App.markDone(key, 1);
      for (const c of $$(".word-card", box)) {
        if (stopAll || !document.body.contains(c)) break;
        c.scrollIntoView({ block: "nearest", behavior: "smooth" });
        await sayCard(c);
        await new Promise((r) => setTimeout(r, 350));
      }
    };
    $("#thaiT", box).onclick = () => { App.state.showThai = !App.state.showThai; App.save(); App.render(); };
  }

  /* ---------------- ABC (starter) ---------------- */
  function tabAbc(box, unit) {
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const WORD = { A: "apple", B: "ball", C: "cat", D: "dog", E: "egg", F: "fish", G: "goat", H: "hat", I: "ink", J: "juice", K: "kite", L: "lamp", M: "milk", N: "noodles", O: "oven", P: "pen", Q: "queen", R: "ruler", S: "sun", T: "tent", U: "umbrella", V: "van", W: "water", X: "box", Y: "yoghurt", Z: "zebra" };
    box.innerHTML = `<div class="controls"><button class="btn" id="song">▶ Sing the ABC · ร้องเพลง ABC</button><span class="muted">Tap a letter. แตะตัวอักษร</span></div>
      <div class="alpha">${A.map((l) => `<button data-l="${l}">${l}${l.toLowerCase()}</button>`).join("")}</div>
      <p class="center" id="abcWord" style="font-size:26px;min-height:40px"></p>`;
    const show = async (b) => {
      $$(".alpha .on", box).forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      const l = b.dataset.l;
      $("#abcWord", box).innerHTML = `<b>${l}</b> is for <b class="w" data-w="${WORD[l]}">${WORD[l]}</b>`;
      await App.say(`${l}. ${l} is for ${WORD[l]}.`);
    };
    $$(".alpha button", box).forEach((b) => (b.onclick = () => show(b)));
    $("#song", box).onclick = async () => {
      for (const b of $$(".alpha button", box)) {
        if (!document.body.contains(b)) break;
        $$(".alpha .on", box).forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        await App.say(b.dataset.l, { rate: 1 });
      }
    };
  }

  /* ---------------- Story (reading) with cartoon stage ---------------- */
  function stage(actors) {
    return `<div class="stage" aria-hidden="true"><span class="sun">☀️</span><span class="cloud">☁️</span><span class="cloud" style="animation-delay:-12s;top:60px">☁️</span>
      <div class="caption" id="cap"></div>
      ${actors.map((a, k) => `<span class="actor" style="animation-delay:${k * 0.15}s">${esc(a)}</span>`).join("")}</div>`;
  }

  /** Read sentences one by one, lighting up each sentence and word. */
  async function playSentences(box, sentences, { onStart } = {}) {
    const ps = $$(".sentences p", box);
    const actors = $$(".actor", box);
    const cap = $("#cap", box);
    App.playing = (App.playing || 0) + 1;
    const me = App.playing;
    for (let k = 0; k < sentences.length; k++) {
      if (me !== App.playing || !document.body.contains(box)) break;
      ps.forEach((p) => p.classList.remove("now"));
      ps[k]?.classList.add("now");
      ps[k]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      actors.forEach((a) => a.classList.remove("on"));
      if (actors.length) actors[k % actors.length].classList.add("on");
      if (cap) { cap.textContent = sentences[k].en; cap.classList.add("show"); }
      onStart?.(k);
      const spans = $$(".w", ps[k] || document.createElement("p"));
      // map character offsets to word spans for highlighting
      const offs = [];
      let pos = 0;
      for (const sp of spans) {
        const idx = sentences[k].en.indexOf(sp.dataset.w, pos);
        offs.push(idx);
        pos = idx + sp.dataset.w.length;
      }
      await App.say(sentences[k].en, {
        onWord: (ci) => {
          spans.forEach((s) => s.classList.remove("lit"));
          let best = 0;
          offs.forEach((o, j) => { if (o <= ci) best = j; });
          spans[best]?.classList.add("lit");
        },
      });
      spans.forEach((s) => s.classList.remove("lit"));
      await new Promise((r) => setTimeout(r, 250));
    }
    actors.forEach((a) => a.classList.remove("on"));
    cap?.classList.remove("show");
  }
  App.playSentences = playSentences;

  function videoLinks(unit) {
    const q = [
      [`${unit.topic || unit.title} song for kids`, "🎵"],
      unit.grammar ? [`${unit.grammar.title} for kids`, "🎬"] : null,
      unit.phonics ? [`phonics ${unit.phonics.title.replace(/^.*:\s*/, "")} sound song`, "🔤"] : null,
    ].filter(Boolean);
    return `<div class="links"><h3>📺 Watch & sing (YouTube) · ดูวิดีโอและร้องเพลง</h3>
      ${q.map(([s, ico]) => `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(s)}" target="_blank" rel="noopener">${ico} ${esc(s)} ↗</a>`).join("")}
      <p class="muted" style="font-size:14px">Opens YouTube in a new window. Please watch together with your child. ควรดูร่วมกับผู้ปกครอง</p></div>`;
  }

  function tabStory(box, unit, key) {
    const r = unit.reading;
    box.innerHTML = `${stage(r.scene || [])}
      <h2>📖 ${esc(r.title)}</h2>
      <div class="controls"><button class="btn" id="play">▶ Read to me · อ่านให้ฟัง</button>
        <button class="btn ghost small" id="slow">🐢 Slow</button><button class="btn ghost small" id="stop">⏹ Stop</button>
        <button class="btn ghost small" id="thaiT">${App.state.showThai ? "🙈 Hide Thai" : "👀 Show Thai"}</button></div>
      <div class="card sentences">${r.sentences.map((s, k) => `<p data-k="${k}">${App.tappable(s.en)} <span class="tr" lang="th">${esc(s.th)}</span></p>`).join("")}</div>
      <p class="legend">Tap any word for its meaning. Select text to translate it. แตะคำเพื่อดูความหมาย</p>
      <div id="qs" style="margin-top:18px"></div>
      ${videoLinks(unit)}`;
    $("#play", box).onclick = () => { App.markDone(key, 0.5); playSentences(box, r.sentences); };
    $("#slow", box).onclick = () => { const old = App.state.rate; App.state.rate = 0.6; playSentences(box, r.sentences).then(() => (App.state.rate = old)); };
    $("#stop", box).onclick = () => { App.playing++; App.stopSpeaking(); };
    $("#thaiT", box).onclick = () => { App.state.showThai = !App.state.showThai; App.save(); App.render(); };
    $$(".sentences p", box).forEach((p) => p.addEventListener("dblclick", () => App.say(r.sentences[+p.dataset.k].en)));
    App.renderExercises($("#qs", box), r.questions, { key, title: "Questions · คำถาม" });
  }

  /* ---------------- Talk (dialogue) ---------------- */
  const AVATARS = { "Miss Brown": "👩‍🏫", "Miss Jones": "👩‍🏫", Saleswoman: "👩‍💼", Dad: "👨", Mom: "👩" };
  const GIRLS = ["Betty", "Kanda", "Wanee", "Judy", "Jane", "Jenny", "Mali", "Chaba", "Ling", "Suree"];
  const avatar = (n) => AVATARS[n] || (GIRLS.includes(n) ? "👧" : "👦");
  const pitchFor = (n) => (AVATARS[n] ? (/Dad/.test(n) ? 0.8 : 1) : GIRLS.includes(n) ? 1.35 : 1.15);

  function tabTalk(box, unit, key) {
    const d = unit.dialogue;
    const who = [...new Set(d.lines.map((l) => l[0]))];
    box.innerHTML = `<h2>💬 ${esc(d.title)}</h2>${d.intro ? `<p>${App.tappable(d.intro)}</p>` : ""}
      <div class="controls"><button class="btn" id="play">▶ Play the talk · ฟังบทสนทนา</button><button class="btn ghost small" id="stop">⏹ Stop</button></div>
      <div class="card" style="margin-bottom:14px"><b>🎭 Role-play · เล่นบทบาทสมมติ:</b> be
        ${who.map((n) => `<button class="btn sun small" data-role="${esc(n)}" style="margin:4px">${avatar(n)} ${esc(n)}</button>`).join("")}
        <div class="muted" style="font-size:14px">Pom reads the other parts. You say yours! ปอมอ่านบทอื่น เราพูดบทของเรา</div></div>
      <div class="chat">${d.lines.map(([n, en, th], k) => `
        <div class="msg ${who.indexOf(n) % 2 ? "right" : ""}" data-k="${k}"><span class="av">${avatar(n)}</span>
          <div class="box"><div class="who">${esc(n)}</div><div class="en">${App.tappable(en)}</div><span class="tr" lang="th">${esc(th)}</span></div>${App.spk(en)}</div>`).join("")}</div>
      <div id="qs" style="margin-top:18px"></div>`;
    const msgs = $$(".msg", box);
    let run = 0;
    const play = async (role) => {
      const me = ++run;
      App.markDone(key, 0.5);
      for (let k = 0; k < d.lines.length; k++) {
        if (me !== run || !document.body.contains(box)) return;
        const [n, en] = d.lines[k];
        msgs.forEach((m) => m.classList.remove("now"));
        msgs[k].classList.add("now");
        msgs[k].scrollIntoView({ block: "center", behavior: "smooth" });
        if (n === role) {
          msgs[k].classList.add("mine");
          await yourTurn(msgs[k], en);
        } else {
          await App.say(en, { pitch: pitchFor(n) });
        }
        await new Promise((r) => setTimeout(r, 300));
      }
      msgs.forEach((m) => m.classList.remove("now", "mine"));
      if (role) { App.cheer(2); App.markDone(key, 1); }
    };
    /** Wait for the child to say their line (microphone if possible). */
    const yourTurn = (msg, en) =>
      new Promise((resolve) => {
        const slot = document.createElement("div");
        slot.className = "row";
        slot.style.marginTop = "6px";
        const mic = App.canListen();
        slot.innerHTML = mic
          ? `<button class="btn grape small">🎤 Your turn! ตาเรา</button><button class="btn ghost small">Skip ➜</button><span class="fb"></span>`
          : `<button class="btn mint small">✔ I said it! พูดแล้ว</button>${App.spk(en)}`;
        msg.querySelector(".box").appendChild(slot);
        const finish = () => { slot.remove(); resolve(); };
        if (!mic) { slot.querySelector(".btn").onclick = finish; return; }
        const [mb, skip] = slot.querySelectorAll(".btn");
        skip.onclick = finish;
        mb.onclick = async () => {
          mb.textContent = "👂 Listening…";
          const heard = await App.listen();
          const r = App.check(heard || "", [en]);
          if (r.score >= 0.7) { App.cheer(1, false); finish(); }
          else { mb.textContent = "🎤 Try again"; slot.querySelector(".fb").innerHTML = `<span class="diff">${App.wordDiff(heard || "", en)}</span>`; }
        };
      });
    $("#play", box).onclick = () => play(null);
    $("#stop", box).onclick = () => { run++; App.stopSpeaking(); msgs.forEach((m) => m.classList.remove("now")); };
    $$("[data-role]", box).forEach((b) => (b.onclick = () => play(b.dataset.role)));
    if (d.questions) App.renderExercises($("#qs", box), d.questions, { key, title: "Questions · คำถาม" });
  }

  /* ---------------- Grammar ---------------- */
  function tabGrammar(box, unit, key, ctx) {
    const g = unit.grammar;
    const special = App.GAMES.find((x) => x.ok(unit) && ["shop", "prepositions", "actions"].includes(x.id));
    box.innerHTML = `<h2>✏️ ${esc(g.title)}</h2>
      <div class="explain" lang="th">${esc(g.explainTh)}</div>
      <h3 style="margin-top:16px">Examples · ตัวอย่าง</h3>
      <div class="card">${g.examples.map((p) => `<div class="phrase">${App.spk(p.en)}<div class="grow"><div class="en">${App.tappable(p.en)}</div><div class="tr" lang="th">${esc(p.th)}</div></div></div>`).join("")}</div>
      ${special ? `<div class="controls"><button class="btn grape" data-go="${ctx.base}-games-${special.id}">${special.ico} Play: ${esc(special.name)} ➜</button></div>` : ""}
      <div id="ex" style="margin-top:18px"></div>`;
    App.renderExercises($("#ex", box), g.exercises, { key, title: "Practice · แบบฝึกหัด" });
  }

  /* ---------------- Sounds (phonics) ---------------- */
  function tabSounds(box, unit, key, ctx) {
    const ph = unit.phonics;
    const mark = (word, label) => {
      const letters = label.replace(/^(ends in|not)\s*/i, "").split(/[\s/]/)[0].replace(/[^a-z]/gi, "");
      if (/^ends in/i.test(label)) return esc(word.slice(0, -letters.length)) + `<span class="hl">${esc(word.slice(-letters.length))}</span>`;
      const i = letters ? word.toLowerCase().indexOf(letters.toLowerCase()) : -1;
      return i < 0 || /^not/i.test(label) ? esc(word) : esc(word.slice(0, i)) + `<span class="hl">${esc(word.slice(i, i + letters.length))}</span>` + esc(word.slice(i + letters.length));
    };
    box.innerHTML = `<h2>🔊 ${esc(ph.title)}</h2>${ph.note ? `<p class="explain">${esc(ph.note)}</p>` : ""}
      ${ph.groups.map((g) => `<div class="sound-group"><h3>${esc(g.label)}</h3>
        <div class="word-grid">${g.words.map(([en, pic]) => `<button class="word-card" data-en="${esc(en)}">${App.pic(pic)}<span class="en">${mark(en, g.label)}</span></button>`).join("")}</div></div>`).join("")}
      <div class="controls"><button class="btn" id="all">▶ Say them all</button><button class="btn mint" data-go="${ctx.base}-games-sounds">🔤 Sound game ➜</button></div>`;
    $$(".word-card", box).forEach((c) => (c.onclick = () => { App.say(c.dataset.en); c.classList.add("playing"); setTimeout(() => c.classList.remove("playing"), 900); }));
    $("#all", box).onclick = async () => {
      App.markDone(key, 1);
      for (const c of $$(".word-card", box)) {
        if (!document.body.contains(c)) break;
        c.classList.add("playing");
        await App.say(c.dataset.en);
        c.classList.remove("playing");
      }
    };
  }

  /* ---------------- Games ---------------- */
  function tabGames(box, unit, key, ctx) {
    const games = App.GAMES.filter((g) => g.ok(unit));
    const g = ctx.sub && games.find((x) => x.id === ctx.sub);
    if (g) {
      box.innerHTML = `<div class="game"></div>`;
      g.run($(".game", box), unit, `${key}`);
      return;
    }
    box.innerHTML = `<p class="muted">Pick a game! เลือกเกมเลย · Every right answer = ⭐</p>
      <div class="game-list">${games.map((x) => `<button class="game-tile ${x.color}" data-go="${ctx.base}-games-${x.id}"><span class="ico">${x.ico}</span><b>${esc(x.name)}</b><span lang="th">${esc(x.th)}</span></button>`).join("")}</div>`;
  }

  /* ---------------- Check answers (whole unit) ---------------- */
  function tabTest(box, unit, key) {
    const list = [
      ...(unit.reading?.questions || []),
      ...(unit.dialogue?.questions || []),
      ...(unit.grammar?.exercises || []),
    ];
    box.innerHTML = `<div class="explain" lang="th">✅ Check the answers from the book. Type what your child wrote in the book and press Check —
      the app shows what is right and what is different.
      ตรวจคำตอบจากหนังสือ: พิมพ์คำตอบที่เขียนไว้ในหนังสือแล้วกด Check แอปจะบอกว่าถูกหรือผิดตรงไหน</div>
      <div id="ex" style="margin-top:14px"></div>`;
    App.renderExercises($("#ex", box), list, { key, title: `Unit ${unit.no} check · ตรวจคำตอบบทที่ ${unit.no}` });
  }

  /* ================================================================ */
  /* My texts (articles and pages added by the family)                 */
  /* ================================================================ */
  App.viewAddText = () => {
    App.setTop("Add a text · เพิ่มข้อความ", true);
    view().innerHTML = `<div class="card">
      <h2>➕ Add a text or article</h2>
      <p class="muted">Copy a page from another English book, a story or a news article. The app will read it aloud, translate it, and make word games from it.
      คัดลอกข้อความจากหนังสือหรือบทความมาวางที่นี่</p>
      <label style="font-weight:600">Title · ชื่อเรื่อง</label><input type="text" id="tTitle" placeholder="e.g. My new storybook, page 3">
      <label style="font-weight:600;display:block;margin-top:12px">Text · ข้อความ</label><textarea id="tText" placeholder="Paste the English text here…"></textarea>
      <div class="controls"><button class="btn" id="tSave">💾 Save · บันทึก</button></div></div>`;
    $("#tSave").onclick = () => {
      const title = $("#tTitle").value.trim() || "My text";
      const text = $("#tText").value.trim();
      if (text.length < 3) return App.toast("Please paste some text first.");
      const t = { id: Date.now().toString(36), title, text, created: Date.now(), words: [] };
      App.state.myTexts.push(t);
      App.save();
      App.go("text-" + t.id);
    };
  };

  /** Split text into sentences. */
  const splitSentences = (text) =>
    (text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*["”’)]*/g) || []).map((s) => s.trim()).filter(Boolean);

  const STOP = new Set("a an the and or but so to of in on at for with by from is am are was were be been it its this that these those i you he she we they me him her us them my your his our their do does did not no yes there here what who how when where why which very can will".split(" "));

  App.viewText = (id, sub) => {
    const t = App.state.myTexts.find((x) => x.id === id);
    if (!t) return App.go("home");
    t.words = t.words || [];
    App.setTop("📄 " + t.title, true);
    const sentences = splitSentences(t.text).map((en) => ({ en, th: t.tr?.[en] || "" }));
    if (sub && sub !== "read") return textGame(t, sentences, sub);
    view().innerHTML = `
      ${stage(["📖", "🐘", "✨"])}
      <h2>${esc(t.title)}</h2>
      <div class="controls"><button class="btn" id="play">▶ Read to me</button><button class="btn ghost small" id="stop">⏹ Stop</button>
        <button class="btn sky small" id="trAll">🌐 Translate all · แปลทั้งหมด</button></div>
      <div class="card sentences">${sentences.map((s, k) => `<p data-k="${k}">${App.tappable(s.en)} ${App.spk(s.en)}
         <button class="btn ghost small trOne" data-k="${k}" style="min-height:36px">🌐</button><span class="tr" lang="th">${esc(s.th)}</span></p>`).join("")}</div>
      <h2 style="margin-top:20px">📝 Words to learn · คำศัพท์ที่จะเรียน</h2>
      <p class="muted">Tap words to choose them for the games. แตะคำเพื่อเลือกไปเล่นเกม</p>
      <div class="tiles" id="pickWords" style="border-style:solid"></div>
      <div class="controls" id="tGames"></div>
      <div class="controls"><button class="btn ghost small" id="del">🗑 Delete this text</button><span id="delAsk" hidden>Sure? <button class="btn small" id="delYes">Yes, delete</button></span></div>`;

    const translateOne = async (k) => {
      const p = $$(".sentences p")[k];
      const out = p.querySelector(".tr");
      out.textContent = "…";
      const r = await App.translate(sentences[k].en);
      out.textContent = r.text || "(could not translate)";
      if (r.text) { t.tr = t.tr || {}; t.tr[sentences[k].en] = r.text; App.save(); }
    };
    $$(".trOne").forEach((b) => (b.onclick = () => translateOne(+b.dataset.k)));
    $("#trAll").onclick = async () => { for (let k = 0; k < sentences.length; k++) if (!t.tr?.[sentences[k].en]) await translateOne(k); };
    $("#play").onclick = () => playSentences(view(), sentences);
    $("#stop").onclick = () => { App.playing++; App.stopSpeaking(); };
    $("#del").onclick = () => ($("#delAsk").hidden = false);
    $("#delYes").onclick = () => { App.state.myTexts = App.state.myTexts.filter((x) => x.id !== id); App.save(); App.go("home"); };

    // candidate words
    const seen = new Set();
    const cands = (t.text.match(/[A-Za-z]+(?:'[a-z]+)?/g) || []).filter((w) => {
      const l = w.toLowerCase();
      if (l.length < 3 || STOP.has(l) || seen.has(l)) return false;
      seen.add(l);
      return true;
    }).slice(0, 80);
    const chosen = new Set(t.words.map((w) => w.en.toLowerCase()));
    const drawWords = () => {
      $("#pickWords").innerHTML = cands.map((w) => `<button class="tile" data-w="${esc(w)}" style="${chosen.has(w.toLowerCase()) ? "" : "background:var(--card);color:var(--ink);box-shadow:none;border:2px solid var(--line)"}">${chosen.has(w.toLowerCase()) ? "✔ " : ""}${esc(w)}</button>`).join("");
      $$("#pickWords .tile").forEach((b) => (b.onclick = async () => {
        const w = b.dataset.w, l = w.toLowerCase();
        App.say(w);
        if (chosen.has(l)) { chosen.delete(l); t.words = t.words.filter((x) => x.en.toLowerCase() !== l); }
        else {
          chosen.add(l);
          const entry = { en: l, th: App.lookup(l) || "", pic: "📝" };
          t.words.push(entry);
          if (!entry.th) App.translate(l).then((r) => { entry.th = r.text || ""; t.glossary = { ...(t.glossary || {}), [l]: entry.th }; App.save(); });
        }
        App.save();
        drawWords();
        drawGames();
      }));
    };
    const drawGames = () => {
      const n = t.words.length;
      $("#tGames").innerHTML = `
        <button class="btn grape" data-go="text-${t.id}-spell" ${n >= 2 ? "" : "disabled"}>✍️ Spelling test (${n})</button>
        <button class="btn sky" data-go="text-${t.id}-bubbles" ${n >= 3 ? "" : "disabled"}>🫧 Bubble pop</button>
        <button class="btn sun" data-go="text-${t.id}-builder" ${sentences.length >= 2 ? "" : "disabled"}>🧩 Build sentences</button>
        <button class="btn mint" data-go="text-${t.id}-sayit">🗣️ Say it!</button>`;
    };
    drawWords();
    drawGames();
  };

  function textGame(t, sentences, sub) {
    view().innerHTML = `<div class="game"></div>`;
    const box = $(".game");
    const key = `my/${t.id}/${sub}`;
    if (sub === "spell") App.spellingTest(box, t.words, key);
    else if (sub === "bubbles") App.games.bubbles(box, t.words, key);
    else if (sub === "builder") App.games.builder(box, sentences, key);
    else if (sub === "sayit") App.games.sayIt(box, [...t.words, ...sentences.filter((s) => s.en.split(" ").length <= 10)], key);
  }

  /* ================================================================ */
  /* Review: words missed in spelling tests                            */
  /* ================================================================ */
  App.viewReview = () => {
    App.setTop("Words I missed · คำที่สะกดผิด", true);
    const all = App.books.flatMap((b) => b.units.flatMap((u) => App.unitWords(u)));
    const missed = Object.keys(App.state.wrongWords).map((en) => all.find((w) => w.en === en) || { en, th: App.lookup(en) || "", pic: "📝" });
    view().innerHTML = `<div class="game"></div>`;
    if (!missed.length) return App.go("home");
    App.spellingTest($(".game"), missed, "review", 10);
  };
})();
