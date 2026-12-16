/*
 * games.js — learning games. Each game gets a box to draw in and a list
 * of words ({en, th, pic}) or a unit, and reports stars through App.cheer.
 *
 * To add a game: add an entry to App.GAMES with
 *   { id, ico, name, th, color, desc, ok(unit) -> bool, run(box, unit) }.
 */
"use strict";

(function () {
  const { esc, shuffle, pick } = App;

  /** Words that have a picture (for picture games). */
  const picWords = (words) => words.filter((w) => w.pic && !w.pic.startsWith("num:"));

  /** Round dots: ● done right, ● wrong, ● current. */
  const dots = (n, results, cur) =>
    `<div class="dots">${Array.from({ length: n }, (_, i) => `<i class="${results[i] === true ? "ok" : results[i] === false ? "no" : i === cur ? "cur" : ""}"></i>`).join("")}</div>`;

  /* ================================================================ */
  /* 1. Listen & pick the picture                                      */
  /* ================================================================ */
  function listenPick(box, words, key) {
    const pool = picWords(words);
    const rounds = pick(pool, Math.min(8, pool.length));
    const res = [];
    let i = 0;
    const next = () => {
      if (i >= rounds.length) return App.finish(box, res.filter(Boolean).length, rounds.length, () => listenPick(box, words, key), done(key, res));
      const target = rounds[i];
      const opts = shuffle([target, ...pick(pool.filter((w) => w.en !== target.en && w.pic !== target.pic), 3)]);
      box.innerHTML = `<div class="game-top"><h2>🎧 Listen & pick · ฟังแล้วเลือก</h2>${dots(rounds.length, res, i)}</div>
        <div class="big-say"><button class="spk" id="hear" aria-label="Hear again">🔊</button><span class="muted">Tap the picture you hear · แตะภาพที่ได้ยิน</span></div>
        <div class="choices">${opts.map((w) => `<button class="choice" data-en="${esc(w.en)}">${App.pic(w.pic)}</button>`).join("")}</div>`;
      const hear = () => App.say(target.en);
      box.querySelector("#hear").onclick = hear;
      setTimeout(hear, 300);
      let tries = 0;
      box.querySelectorAll(".choice").forEach((b) => {
        b.onclick = () => {
          tries++;
          if (b.dataset.en === target.en) {
            b.classList.add("right");
            b.insertAdjacentHTML("beforeend", `<span>${esc(target.en)}</span>`);
            if (tries === 1) App.cheer(1, false);
            res[i] = tries === 1;
            App.say(target.en);
            i++;
            setTimeout(next, 1200);
          } else {
            b.classList.add("wrong");
            App.say("Try again", { rate: 1 });
          }
        };
      });
    };
    next();
  }

  /** Save score and return extra html for the finish screen. */
  function done(key, res) {
    if (key) App.markDone(key, res.filter(Boolean).length / Math.max(1, res.length));
    return "";
  }

  /* ================================================================ */
  /* 2. Spelling test: hear the word, write it                         */
  /* ================================================================ */
  App.spellingTest = function spelling(box, words, key, count = 10) {
    const rounds = pick(words, Math.min(count, words.length));
    const res = [];
    const log = [];
    let i = 0;
    const next = () => {
      if (i >= rounds.length) {
        const list = `<div class="result-list" style="text-align:left;margin:12px auto;max-width:460px">${log
          .map((l) => `<div>${l.ok ? "✅" : "❌"} <b>${esc(l.word)}</b>${l.ok ? "" : ` <span class="muted">you wrote:</span> <span class="diff">${App.letterDiff(l.given, l.word)}</span>`}${App.spk(l.word)}</div>`)
          .join("")}</div>`;
        return App.finish(box, res.filter(Boolean).length, rounds.length, () => spelling(box, words, key, count), done(key, res) + list);
      }
      const w = rounds[i];
      let tries = 0, hint = 0;
      box.innerHTML = `<div class="game-top"><h2>✍️ Spelling test · ทดสอบสะกดคำ</h2>${dots(rounds.length, res, i)}</div>
        <div class="big-say"><button class="spk" id="hear" aria-label="Hear the word">🔊</button>
          <div class="row"><button class="btn ghost small" id="slow">🐢 Slow</button><button class="btn ghost small" id="hint">💡 Hint · คำใบ้</button></div>
          <div id="hintBox" class="center"></div></div>
        <div class="write-row"><input type="text" id="sp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Write what you hear… เขียนคำที่ได้ยิน"><button class="btn mint" id="go">✔ Check</button></div>
        <div class="fb" id="fb"></div>`;
      const inp = box.querySelector("#sp"), fb = box.querySelector("#fb");
      const hear = (slow) => App.say(w.en, { rate: slow ? 0.55 : undefined });
      box.querySelector("#hear").onclick = () => hear(false);
      box.querySelector("#slow").onclick = () => hear(true);
      box.querySelector("#hint").onclick = () => {
        hint++;
        const hb = box.querySelector("#hintBox");
        if (hint === 1) hb.innerHTML = `${App.pic(w.pic, "big")}<div class="th" lang="th">${esc(w.th)}</div>`;
        else hb.innerHTML += `<div class="letters-hint">${esc(w.en.split("").map((c, k) => (c === " " ? "  " : k === 0 || c === "-" ? c : "_")).join(" "))}</div>`;
      };
      setTimeout(() => hear(false), 300);
      inp.focus();
      const go = () => {
        const v = inp.value.trim();
        if (!v) return;
        tries++;
        const ok = App.normalize(v) === App.normalize(w.en);
        if (ok) {
          if (tries === 1) App.cheer(hint ? 1 : 2, false);
          fb.className = "fb good";
          fb.innerHTML = `✔ ${esc(w.en)} — ${esc(w.th)}`;
          App.say(w.en);
          res[i] = tries === 1;
          if (tries === 1 && key === "review") { delete App.state.wrongWords[w.en]; App.save(); }
          log.push({ word: w.en, ok: tries === 1, given: v });
          i++;
          setTimeout(next, 1300);
        } else {
          App.state.wrongWords[w.en] = (App.state.wrongWords[w.en] || 0) + 1;
          App.save();
          fb.className = "fb";
          fb.innerHTML = `Look at the letters · ดูตัวอักษร: <span class="diff">${App.letterDiff(v, w.en)}</span>`;
          if (tries >= 2) {
            fb.innerHTML += `<span class="row" style="margin-top:8px"><button class="btn sun small" id="nx">Next ➜</button></span>`;
            fb.querySelector("#nx").onclick = () => {
              res[i] = false;
              log.push({ word: w.en, ok: false, given: v });
              i++;
              next();
            };
          } else {
            App.say("Try again", { rate: 1 });
            setTimeout(() => hear(true), 900);
          }
          inp.select();
        }
      };
      box.querySelector("#go").onclick = go;
      inp.addEventListener("keydown", (e) => e.key === "Enter" && go());
    };
    next();
  };

  /* ================================================================ */
  /* 3. Memory match: picture ↔ word                                   */
  /* ================================================================ */
  function memory(box, words, key) {
    const uniq = [...new Map(picWords(words).map((w) => [w.pic, w])).values()];
    const pairs = pick(uniq, 6);
    const cards = shuffle(pairs.flatMap((w) => [{ w, side: "pic" }, { w, side: "word" }]));
    let open = [], found = 0, moves = 0;
    box.innerHTML = `<div class="game-top"><h2>🃏 Memory match · จับคู่</h2><span class="muted" id="mv">Moves: 0</span></div>
      <p class="muted">Find the picture and its word. หาภาพกับคำที่คู่กัน</p>
      <div class="mem">${cards.map((c, k) => `<button data-k="${k}" aria-label="card">❓</button>`).join("")}</div>`;
    const btns = [...box.querySelectorAll(".mem button")];
    btns.forEach((b, k) => {
      b.onclick = () => {
        if (open.length === 2 || b.classList.contains("open") || b.classList.contains("gone")) return;
        const c = cards[k];
        b.classList.add("open");
        b.innerHTML = c.side === "pic" ? App.pic(c.w.pic, "sm") : `<span class="lbl">${esc(c.w.en)}</span>`;
        App.say(c.w.en);
        open.push(k);
        if (open.length === 2) {
          moves++;
          box.querySelector("#mv").textContent = "Moves: " + moves;
          const [a, z] = open.map((x) => cards[x]);
          if (a.w.en === z.w.en && a.side !== z.side) {
            setTimeout(() => {
              open.forEach((x) => btns[x].classList.replace("open", "gone"));
              open = [];
              found++;
              App.cheer(1, false);
              if (found === pairs.length) {
                const score = Math.max(1, Math.min(pairs.length, pairs.length * 2 - moves + pairs.length));
                if (key) App.markDone(key, 1);
                setTimeout(() => App.finish(box, pairs.length, pairs.length, () => memory(box, words, key), `<p>Moves: ${moves}</p>`), 600);
              }
            }, 500);
          } else {
            setTimeout(() => {
              open.forEach((x) => { btns[x].classList.remove("open"); btns[x].textContent = "❓"; });
              open = [];
            }, 1000);
          }
        }
      };
    });
  }

  /* ================================================================ */
  /* 4. Bubble pop: hear a word, pop its bubble                        */
  /* ================================================================ */
  function bubbles(box, words, key) {
    const pool = words.filter((w) => w.en.length <= 14);
    const targets = pick(pool, Math.min(8, pool.length));
    const res = [];
    let i = 0, timers = [];
    const stop = () => { timers.forEach((t) => { clearInterval(t); clearTimeout(t); }); timers = []; };
    const next = () => {
      stop();
      if (i >= targets.length) return App.finish(box, res.filter(Boolean).length, targets.length, () => bubbles(box, words, key), done(key, res));
      const t = targets[i];
      box.innerHTML = `<div class="game-top"><h2>🫧 Bubble pop · เป่าฟอง</h2>${dots(targets.length, res, i)}</div>
        <div class="row" style="margin-bottom:8px"><button class="spk" id="hear">🔊</button><span class="muted">Pop the word you hear! แตะฟองที่มีคำที่ได้ยิน</span></div>
        <div class="pond" id="pond"></div>`;
      const pond = box.querySelector("#pond");
      const hear = () => App.say(t.en);
      box.querySelector("#hear").onclick = hear;
      setTimeout(hear, 300);
      let missed = false;
      const others = pool.filter((w) => w.en !== t.en);
      const nLanes = pond.clientWidth < 450 ? 4 : 5;        // columns, so bubbles don't overlap or get cut off

      /** One bubble. startAt (s) > 0 means it is already part-way up when it appears. */
      const bubble = (w, lane, startAt) => {
        const b = document.createElement("button");
        b.className = "bub";
        b.textContent = w.en;
        b.style.left = `calc((100% - var(--bub)) * ${lane / (nLanes - 1)})`;
        const dur = 7 + Math.random() * 4;                   // different speeds
        b.style.animationDuration = dur + "s";
        b.style.animationDelay = -Math.min(startAt, dur * 0.7) + "s";
        b.onclick = () => {
          if (w.en === t.en) {
            b.classList.add("pop");
            res[i] = !missed;
            if (!missed) App.cheer(1, false);
            App.say(t.en);
            i++;
            stop();
            setTimeout(next, 900);
          } else {
            missed = true;
            b.classList.add("pop");
            App.say(w.en);
          }
        };
        b.addEventListener("animationend", (e) => e.animationName === "rise" && b.remove());
        pond.appendChild(b);
      };

      /**
       * A wave: the right word plus 3-4 others, in random lanes and at
       * random heights, so the right bubble is not always the top one.
       */
      const wave = (first) => {
        if (!document.body.contains(pond)) return stop();
        const words = shuffle([t, ...pick(others, nLanes - 1 - Math.floor(Math.random() * 2))]);
        const lanes = shuffle([...Array(nLanes).keys()]);
        words.forEach((w, k) => {
          const startAt = first ? Math.random() * 5 : 0;     // first wave fills the pond at once
          const wait = first ? 0 : Math.random() * 2200;     // later waves come in one by one
          timers.push(setTimeout(() => document.body.contains(pond) && bubble(w, lanes[k], startAt), wait));
        });
      };
      wave(true);
      timers.push(setInterval(() => wave(false), 3200));
    };
    next();
  }

  /* ================================================================ */
  /* 5. Sentence builder: put the words in order                       */
  /* ================================================================ */
  function builder(box, sentences, key) {
    const pool = sentences.filter((s) => { const n = s.en.split(/\s+/).length; return n >= 3 && n <= 10; });
    const rounds = pick(pool, Math.min(6, pool.length));
    const res = [];
    let i = 0;
    const next = () => {
      if (i >= rounds.length) return App.finish(box, res.filter(Boolean).length, rounds.length, () => builder(box, sentences, key), done(key, res));
      const s = rounds[i];
      const words = s.en.split(/\s+/);
      let order = shuffle(words.map((w, k) => ({ w, k })));
      if (order.every((o, k) => o.k === k) && words.length > 1) order = order.reverse();
      const chosen = [];
      let tries = 0;
      const draw = () => {
        box.innerHTML = `<div class="game-top"><h2>🧩 Build the sentence · เรียงประโยค</h2>${dots(rounds.length, res, i)}</div>
          <p class="th" lang="th" style="font-size:19px">${App.state.showThai ? esc(s.th) : ""}</p>
          <div class="row" style="margin-bottom:8px">${App.spk(s.en)}<span class="muted">Listen, then tap the words in order. ฟังแล้วแตะคำตามลำดับ</span></div>
          <div class="tiles" id="ans">${chosen.map((o, k) => `<button class="tile" data-c="${k}">${esc(o.w)}</button>`).join("")}</div>
          <div class="tiles" style="border-style:solid;margin-top:10px">${order.filter((o) => !chosen.includes(o)).map((o) => `<button class="tile" data-o="${o.k}">${esc(o.w)}</button>`).join("")}</div>
          <div class="controls"><button class="btn mint" id="chk" ${chosen.length === words.length ? "" : "disabled"}>✔ Check</button><button class="btn ghost small" id="clr">↺ Start again</button></div>
          <div class="fb" id="fb"></div>`;
        box.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { const o = order.find((x) => x.k === +b.dataset.o); chosen.push(o); App.say(o.w.replace(/[^\w']/g, "")); draw(); }));
        box.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { chosen.splice(+b.dataset.c, 1); draw(); }));
        box.querySelector("#clr").onclick = () => { chosen.length = 0; draw(); };
        box.querySelector("#chk").onclick = () => {
          tries++;
          const given = chosen.map((o) => o.w).join(" ");
          const fb = box.querySelector("#fb");
          if (App.normalize(given) === App.normalize(s.en)) {
            res[i] = tries === 1;
            if (tries === 1) App.cheer(2, false);
            fb.className = "fb good";
            fb.textContent = "✔ " + s.en;
            App.say(s.en);
            i++;
            setTimeout(next, 1800);
          } else {
            fb.className = "fb";
            fb.innerHTML = `Not quite. ลองอีกครั้ง <span class="diff">${App.wordDiff(given, s.en)}</span>`;
            if (tries >= 2) { res[i] = false; fb.innerHTML += `<button class="btn sun small" id="nx" style="margin-top:8px">Next ➜</button>`; fb.querySelector("#nx").onclick = () => { i++; next(); }; }
          }
        };
      };
      draw();
      setTimeout(() => App.say(s.en), 300);
    };
    next();
  }

  /* ================================================================ */
  /* 6. Say it! (speaking practice)                                    */
  /* ================================================================ */
  function sayIt(box, items, key) {
    const rounds = pick(items, Math.min(6, items.length));
    const res = [];
    let i = 0;
    const next = () => {
      if (i >= rounds.length) return App.finish(box, res.filter(Boolean).length, rounds.length, () => sayIt(box, items, key), done(key, res));
      const it = rounds[i];
      const canMic = App.canListen();
      box.innerHTML = `<div class="game-top"><h2>🗣️ Say it! · พูดตาม</h2>${dots(rounds.length, res, i)}</div>
        <div class="big-say">${it.pic ? App.pic(it.pic, "big") : ""}
          <div style="font-size:26px;font-weight:600;text-align:center">${App.tappable(it.en)}</div>
          <div class="th muted" lang="th">${esc(it.th || "")}</div>
          <div class="row">${App.spk(it.en)}<button class="btn ghost small" id="slow">🐢 Slow</button></div>
          ${canMic ? `<button class="btn grape" id="mic">🎤 Tap and say it · แตะแล้วพูด</button>` : `<p class="muted center">Listen, then say it out loud. ฟังแล้วพูดออกเสียงตาม</p><button class="btn mint" id="said">✔ I said it! ฉันพูดแล้ว</button>`}
          <div class="fb center" id="fb"></div></div>`;
      box.querySelector("#slow").onclick = () => App.say(it.en, { rate: 0.55 });
      setTimeout(() => App.say(it.en), 300);
      const fb = box.querySelector("#fb");
      const good = (stars) => { res[i] = true; App.cheer(stars, true); i++; setTimeout(next, 1500); };
      if (!canMic) {
        box.querySelector("#said").onclick = () => good(1);
        return;
      }
      let tries = 0;
      box.querySelector("#mic").onclick = async (e) => {
        const btn = e.currentTarget;
        btn.textContent = "👂 Listening… กำลังฟัง";
        const heard = await App.listen();
        btn.textContent = "🎤 Tap and say it again";
        if (heard === null) { fb.textContent = "The microphone is not available here."; return; }
        tries++;
        const r = App.check(heard || "", [it.en]);
        if (r.ok || r.score >= 0.75) {
          fb.className = "fb good center";
          fb.textContent = `I heard: “${heard}” ✔`;
          good(r.ok ? 2 : 1);
        } else {
          fb.className = "fb center";
          fb.innerHTML = `I heard: “${esc(heard || "…")}”<span class="diff">${App.wordDiff(heard || "", it.en)}</span>`;
          if (tries >= 3) { res[i] = false; fb.innerHTML += `<button class="btn sun small" id="nx">Next ➜</button>`; fb.querySelector("#nx").onclick = () => { i++; next(); }; }
        }
      };
    };
    next();
  }

  /* ================================================================ */
  /* 7. Sound sort (phonics)                                           */
  /* ================================================================ */
  function soundSort(box, unit, key) {
    const groups = unit.phonics.groups;
    if (groups.length < 2) return soundHunt(box, unit, key);
    const all = shuffle(groups.flatMap((g, gi) => g.words.map(([en, pic]) => ({ en, pic, gi }))));
    let i = 0, score = 0;
    const placed = groups.map(() => []);
    const draw = () => {
      if (i >= all.length) return App.finish(box, score, all.length, () => soundSort(box, unit, key), done(key, Array(all.length).fill(true).map((_, k) => k < score)));
      const w = all[i];
      box.innerHTML = `<div class="game-top"><h2>🔤 Sound sort · แยกเสียง</h2><span class="muted">${i + 1} / ${all.length}</span></div>
        <div class="big-say">${App.pic(w.pic, "big")}<div class="row"><b style="font-size:28px">${esc(w.en)}</b>${App.spk(w.en)}</div>
        <span class="muted">Which sound? เสียงไหน</span></div>
        <div class="buckets">${groups.map((g, gi) => `<button class="bucket" data-g="${gi}"><h3>${esc(g.label)}</h3>${placed[gi].map((p) => `<span class="tile">${esc(p)}</span>`).join("")}</button>`).join("")}</div>`;
      setTimeout(() => App.say(w.en), 200);
      box.querySelectorAll(".bucket").forEach((b) => {
        let wrong = false;
        b.onclick = () => {
          if (+b.dataset.g === w.gi) {
            if (!b._wrong && !box._miss) { score++; App.cheer(1, false); }
            box._miss = false;
            placed[w.gi].push(w.en);
            i++;
            draw();
          } else {
            box._miss = true;
            b.style.borderColor = "var(--bad)";
            App.say("Try again", { rate: 1 });
          }
        };
      });
    };
    box._miss = false;
    draw();
  }

  /** One-sound units: find the words that have the sound. */
  function soundHunt(box, unit, key) {
    const g = unit.phonics.groups[0];
    const yes = g.words.map(([en, pic]) => ({ en, pic, ok: true }));
    const otherUnits = (App.currentBook?.units || []).filter((u) => u.phonics && u.id !== unit.id);
    const no = pick(otherUnits.flatMap((u) => u.phonics.groups.flatMap((gg) => gg.words)).filter(([en]) => !en.toLowerCase().includes(g.label.replace(/[^a-z]/gi, "").toLowerCase())).map(([en, pic]) => ({ en, pic, ok: false })), 4);
    const cards = shuffle([...pick(yes, 6), ...no]);
    let found = 0, mistakes = 0;
    const need = cards.filter((c) => c.ok).length;
    box.innerHTML = `<div class="game-top"><h2>🔎 Sound hunt · หาเสียง “${esc(g.label)}”</h2><span class="muted" id="cnt">0 / ${need}</span></div>
      <p class="muted">Tap every word with the “${esc(g.label)}” sound. แตะคำที่มีเสียง ${esc(g.label)}</p>
      <div class="choices" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${cards.map((c, k) => `<button class="choice" data-k="${k}">${App.pic(c.pic)}<span>${esc(c.en)}</span></button>`).join("")}</div>`;
    box.querySelectorAll(".choice").forEach((b) => {
      b.onclick = () => {
        const c = cards[+b.dataset.k];
        App.say(c.en);
        if (b.classList.contains("right")) return;
        if (c.ok) {
          b.classList.add("right");
          found++;
          box.querySelector("#cnt").textContent = `${found} / ${need}`;
          App.cheer(1, false);
          if (found === need) setTimeout(() => App.finish(box, Math.max(0, need - mistakes), need, () => soundHunt(box, unit, key)), 900);
        } else {
          b.classList.add("wrong");
          mistakes++;
        }
      };
    });
  }

  /* ================================================================ */
  /* 8. Unit games: shop (u5), prepositions (u4), actions (u7)         */
  /* ================================================================ */
  function shop(box, unit, key) {
    const items = pick(unit.words.filter((w) => w.pos === "noun" && !["baht", "shop", "homework", "thing", "shelf"].includes(w.en)), 5)
      .map((w) => ({ ...w, price: 5 + Math.floor(Math.random() * 26) }));
    const res = [];
    let i = 0;
    const next = () => {
      if (i >= items.length) return App.finish(box, res.filter(Boolean).length, items.length, () => shop(box, unit, key), done(key, res));
      const it = items[i];
      let paid = 0, tries = 0;
      const plural = /s$/.test(it.en) && !/glass/.test(it.en);
      const q = `How much ${plural ? "are these" : "is this"} ${it.en}?`;
      const a = `${plural ? "They are" : "It is"} ${it.price} baht.`;
      box.innerHTML = `<div class="game-top"><h2>🏪 Shop game · เล่นขายของ</h2>${dots(items.length, res, i)}</div>
        <div class="big-say">${App.pic(it.pic, "big")}
          <div class="row"><b style="font-size:22px">${esc(q)}</b>${App.spk(q)}</div>
          <div class="bubble" style="background:var(--sun-l);color:inherit">${esc(a)} ${App.spk(a)}</div></div>
        <p class="center muted">Pay with the coins! แตะเหรียญให้ครบราคา</p>
        <div class="paid" id="paid">0 baht</div>
        <div class="coins">${[1, 2, 5, 10, 20].map((c) => `<button class="coin c${c}" data-c="${c}">${c}฿</button>`).join("")}</div>
        <div class="controls" style="justify-content:center"><button class="btn mint" id="pay">💰 Pay · จ่ายเงิน</button><button class="btn ghost small" id="clr">↺ Clear</button></div>
        <div class="fb center" id="fb"></div>`;
      setTimeout(() => App.say(q + " " + a), 300);
      const show = () => (box.querySelector("#paid").textContent = paid + " baht");
      box.querySelectorAll(".coin").forEach((c) => (c.onclick = () => { paid += +c.dataset.c; show(); App.say(String(paid), { rate: 1 }); }));
      box.querySelector("#clr").onclick = () => { paid = 0; show(); };
      box.querySelector("#pay").onclick = () => {
        tries++;
        const fb = box.querySelector("#fb");
        if (paid === it.price) {
          res[i] = tries === 1;
          App.cheer(tries === 1 ? 2 : 1);
          fb.className = "fb good center";
          fb.textContent = "Thank you! ขอบคุณค่ะ 🛍️";
          i++;
          setTimeout(next, 1500);
        } else {
          fb.className = "fb center";
          fb.textContent = paid > it.price ? `Too much! เกินไป ${paid - it.price} baht` : `Not enough! ยังขาดอีก ${it.price - paid} baht`;
          App.say(paid > it.price ? "Too much!" : "Not enough!", { rate: 1 });
        }
      };
    };
    next();
  }

  function prepositions(box, unit, key) {
    const P = ["in", "on", "under", "in front of", "next to", "near"];
    const things = [["box", "svg:p-"], ["table", "svg:p-"]];
    const rounds = shuffle([...P, ...pick(P, 2)]);
    const res = [];
    let i = 0;
    const next = () => {
      if (i >= rounds.length) return App.finish(box, res.filter(Boolean).length, rounds.length, () => prepositions(box, unit, key), done(key, res));
      const p = rounds[i];
      const pic = "svg:p-" + { in: "in", on: "on", under: "under", "in front of": "front", "next to": "next", near: "near" }[p];
      const thing = p === "under" ? "table" : "box";
      const ans = `The ball is ${p} the ${thing}.`;
      let tries = 0;
      box.innerHTML = `<div class="game-top"><h2>📦 Where is the ball? · ลูกบอลอยู่ที่ไหน</h2>${dots(rounds.length, res, i)}</div>
        <div class="scene">${App.pic(pic, "big")}</div>
        <p style="font-size:21px" class="center">The ball is <b class="hl">___</b> the ${thing}.</p>
        <div class="opts" style="justify-content:center">${shuffle(P).map((o) => `<button class="opt" data-v="${o}">${o}</button>`).join("")}</div>
        <div class="fb center" id="fb"></div>`;
      setTimeout(() => App.say("Where is the ball?"), 300);
      box.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
        tries++;
        if (b.dataset.v === p) {
          b.classList.add("right");
          res[i] = tries === 1;
          if (tries === 1) App.cheer(1, false);
          App.say(ans);
          box.querySelector("#fb").className = "fb good center";
          box.querySelector("#fb").textContent = ans;
          i++;
          setTimeout(next, 1800);
        } else { b.classList.add("wrong"); App.say(b.dataset.v); }
      }));
    };
    next();
  }

  function actions(box, unit, key) {
    const acts = unit.words.filter((w) => w.pos === "phrase");
    const people = [["👧", "she", "She"], ["👦", "he", "He"], ["🧒🧒", "they", "They"]];
    const ing = (phrase) => phrase.replace(/^(\w+)/, (v) => (v.endsWith("e") && v !== "see" ? v.slice(0, -1) : v.endsWith("t") && v === "sit" ? v + "t" : v) + "ing");
    const rounds = pick(acts, Math.min(6, acts.length));
    const res = [];
    let i = 0;
    const next = () => {
      if (i >= rounds.length) return App.finish(box, res.filter(Boolean).length, rounds.length, () => actions(box, unit, key), done(key, res));
      const a = rounds[i];
      const [face, , Subj] = people[i % people.length];
      const be = Subj === "They" ? "are" : "is";
      const ans = `${Subj} ${be} ${ing(a.en)}.`;
      const opts = shuffle([a, ...pick(acts.filter((x) => x.en !== a.en), 2)]).map((x) => `${Subj} ${be} ${ing(x.en)}.`);
      let tries = 0;
      box.innerHTML = `<div class="game-top"><h2>🎬 What ${be} ${Subj.toLowerCase()} doing? · กำลังทำอะไร</h2>${dots(rounds.length, res, i)}</div>
        <div class="stage" style="min-height:170px"><span class="actor on">${face}</span><span class="actor on" style="animation-delay:.25s">${App.esc(a.pic)}</span></div>
        <div class="opts" style="flex-direction:column">${opts.map((o) => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>
        <div class="fb" id="fb"></div>`;
      setTimeout(() => App.say(`What ${be} ${Subj.toLowerCase()} doing?`), 300);
      box.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
        tries++;
        App.say(b.dataset.v);
        if (b.dataset.v === ans) {
          b.classList.add("right");
          res[i] = tries === 1;
          if (tries === 1) App.cheer(1, false);
          i++;
          setTimeout(next, 1700);
        } else b.classList.add("wrong");
      }));
    };
    next();
  }

  /* ================================================================ */
  /* Game catalogue                                                    */
  /* ================================================================ */
  const allSentences = (u) => [
    ...(u.phrases || []),
    ...(u.reading?.sentences || []),
    ...(u.grammar?.examples || []).filter((s) => !s.en.includes("?") || s.en.split("?").length === 2),
    ...(u.dialogue?.lines || []).map(([, en, th]) => ({ en, th })),
  ];

  App.GAMES = [
    { id: "listen", ico: "🎧", name: "Listen & pick", th: "ฟังแล้วเลือกภาพ", color: "g-sky", ok: (u) => picWords(App.unitWords(u)).length >= 4, run: (b, u, k) => listenPick(b, App.unitWords(u), k) },
    { id: "spell", ico: "✍️", name: "Spelling test", th: "ทดสอบสะกดคำ", color: "g-pink", ok: (u) => App.unitWords(u).length >= 3, run: (b, u, k) => App.spellingTest(b, App.unitWords(u), k) },
    { id: "memory", ico: "🃏", name: "Memory match", th: "เกมจับคู่", color: "g-grape", ok: (u) => new Set(picWords(App.unitWords(u)).map((w) => w.pic)).size >= 6, run: (b, u, k) => memory(b, App.unitWords(u), k) },
    { id: "bubbles", ico: "🫧", name: "Bubble pop", th: "เกมเป่าฟอง", color: "g-sky", ok: (u) => App.unitWords(u).length >= 4, run: (b, u, k) => bubbles(b, App.unitWords(u), k) },
    { id: "builder", ico: "🧩", name: "Build a sentence", th: "เรียงประโยค", color: "g-sun", ok: (u) => allSentences(u).length >= 2, run: (b, u, k) => builder(b, allSentences(u), k) },
    { id: "sayit", ico: "🗣️", name: "Say it!", th: "ฝึกพูด", color: "g-mint", ok: (u) => App.unitWords(u).length > 0, run: (b, u, k) => sayIt(b, [...pick(App.unitWords(u), 4), ...pick(u.phrases || [], 2)], k) },
    { id: "sounds", ico: "🔤", name: "Sound game", th: "เกมเสียงตัวอักษร", color: "g-ink", ok: (u) => !!u.phonics, run: (b, u, k) => soundSort(b, u, k) },
    { id: "shop", ico: "🏪", name: "Shop game", th: "เล่นขายของ", color: "g-sun", ok: (u) => u.grammar?.game === "shop", run: shop },
    { id: "prepositions", ico: "📦", name: "Where is the ball?", th: "ลูกบอลอยู่ที่ไหน", color: "g-pink", ok: (u) => u.grammar?.game === "prepositions", run: prepositions },
    { id: "actions", ico: "🎬", name: "What are they doing?", th: "กำลังทำอะไร", color: "g-grape", ok: (u) => u.grammar?.game === "actions", run: actions },
  ];

  /* exported for the "My texts" page */
  App.games = { listenPick, memory, bubbles, builder, sayIt };
})();
