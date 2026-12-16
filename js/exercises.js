/*
 * exercises.js — book exercises with instant marking.
 *
 * Exercise types (see docs/ADDING_BOOKS.md):
 *   { type:"choice", q, options:[...], answer:"..." }
 *   { type:"tf",     q, answer:true|false }
 *   { type:"write",  q, answer:["accepted 1","accepted 2"], fill?:true }
 * In a question "___" marks the blank. With fill:true the child may type
 * just the missing word or the whole sentence.
 */
"use strict";

(function () {
  const { esc } = App;

  /** Accepted answers for a write question (adds the full sentence for fill-ins). */
  function acceptedFor(ex) {
    const list = [...ex.answer];
    if (ex.fill && ex.q.includes("___")) {
      const base = ex.q.replace(/\s*\([^)]*\)\s*$/, "").trim();
      for (const a of ex.answer) list.push(base.replace("___", a));
    }
    return list;
  }

  /** Sentence to read aloud as the model answer. */
  function modelAnswer(ex) {
    if (ex.type === "tf") return ex.answer ? "True" : "False";
    if (ex.type === "choice") {
      return ex.q.includes("___") ? ex.q.replace(/^[^\w]*\([^)]*\)\s*/, "").replace(/\s*\([^)]*\)\s*$/, "").replace("___", ex.answer) : ex.answer;
    }
    return ex.fill ? acceptedFor(ex).slice(-1)[0] : ex.answer[0];
  }

  /** Question text as tappable words; emoji and Thai stay as they are. */
  const qHtml = (q) => App.tappable(q).replace(/___/g, '<b class="hl">___</b>');

  /**
   * Render a list of exercises into `box`.
   * opts.key — progress key ("book/unit/section"); opts.title — heading.
   */
  App.renderExercises = (box, list, opts = {}) => {
    if (!list || !list.length) { box.innerHTML = ""; return; }
    let right = 0, answered = 0;
    box.innerHTML = `${opts.title ? `<h2>${esc(opts.title)}</h2>` : ""}
      <p class="legend">Tap a word to hear it and see the Thai meaning. แตะคำเพื่อฟังเสียงและดูคำแปล ·
      <span class="d-del">red</span> = not needed / wrong letter, <span class="d-ins">green</span> = missing / right letter</p>
      <div class="ex-list">${list.map((ex, i) => itemHtml(ex, i)).join("")}</div>
      <div class="scorebar" aria-live="polite"><span class="sc">Score: 0 / ${list.length}</span>
      <button class="btn sun small rs">🔁 Try again</button></div>`;

    const scoreEl = box.querySelector(".sc");
    const update = () => {
      scoreEl.textContent = `Score: ${right} / ${list.length}` + (answered === list.length ? (right === list.length ? " 🏆 Perfect!" : " ✔ Done") : "");
      if (answered === list.length && opts.key) App.markDone(opts.key, right / list.length);
      if (answered === list.length && right === list.length) App.confetti(30);
    };
    box.querySelector(".rs").onclick = () => App.renderExercises(box, list, opts);

    list.forEach((ex, i) => {
      const el = box.querySelector(`[data-i="${i}"]`);
      const fb = el.querySelector(".fb");
      let tries = 0, settled = false;
      const settle = (ok) => {
        if (settled) return;
        settled = true;
        answered++;
        if (ok) right++;
        update();
      };

      if (ex.type === "choice" || ex.type === "tf") {
        el.querySelectorAll(".opt").forEach((b) => {
          b.onclick = () => {
            if (el.classList.contains("solved")) return;
            const val = ex.type === "tf" ? b.dataset.v === "true" : b.dataset.v;
            const ok = val === ex.answer;
            tries++;
            if (ok) {
              b.classList.add("right");
              el.classList.add("solved");
              fb.className = "fb good";
              fb.textContent = App.cheer(tries === 1 ? 1 : 0);
              App.say(modelAnswer(ex));
              settle(tries === 1);
            } else {
              b.classList.add("wrong");
              App.say("Try again", { rate: 1 });
              fb.className = "fb";
              fb.textContent = "Not quite — try again! ลองอีกครั้งนะ";
              if (tries >= 2) settle(false);
            }
          };
        });
      } else {
        const inp = el.querySelector("input");
        const go = () => {
          const v = inp.value.trim();
          if (!v || el.classList.contains("solved")) return;
          tries++;
          const r = App.check(v, acceptedFor(ex));
          if (r.ok) {
            el.classList.add("solved");
            inp.style.borderColor = "var(--mint)";
            fb.className = "fb good";
            fb.textContent = "✔ " + App.cheer(tries === 1 ? 1 : 0);
            settle(tries === 1);
          } else {
            fb.className = "fb";
            fb.innerHTML = `${r.close ? "Almost! เกือบถูกแล้ว" : "Not yet. ยังไม่ถูก"} — look at the difference:
              <span class="diff">${r.diffHtml}</span>
              <span class="row" style="margin-top:6px"><button class="btn ghost small show">👀 Show answer</button>${App.spk(r.best)}</span>`;
            fb.querySelector(".show").onclick = () => {
              fb.innerHTML += `<span class="diff"><b>${esc(r.best)}</b></span>`;
              settle(false);
            };
            if (tries >= 3) settle(false);
          }
        };
        el.querySelector(".chk").onclick = go;
        inp.addEventListener("keydown", (e) => e.key === "Enter" && go());
      }
    });
  };

  function itemHtml(ex, i) {
    let input = "";
    if (ex.type === "choice") {
      input = `<div class="opts">${App.shuffle(ex.options).map((o) => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
    } else if (ex.type === "tf") {
      input = `<div class="opts"><button class="opt" data-v="true">✔ True · ถูก</button><button class="opt" data-v="false">✘ False · ผิด</button></div>`;
    } else {
      input = `<div class="write-row"><input type="text" autocomplete="off" autocapitalize="sentences" spellcheck="false"
        placeholder="${ex.fill ? "Type the missing word… พิมพ์คำที่หายไป" : "Type your answer… พิมพ์คำตอบ"}"><button class="btn mint chk">✔ Check</button></div>`;
    }
    const sayQ = ex.q.replace(/\([^)]*\)/g, "").replace(/___/g, "blank").replace(/[^\x00-\x7F]+/g, " ");
    return `<div class="ex" data-i="${i}"><div class="q"><span class="qt">${qHtml(ex.q)}</span>${App.spk(sayQ)}</div>${input}<div class="fb"></div></div>`;
  }
})();
