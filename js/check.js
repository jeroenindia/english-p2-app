/*
 * check.js — marking answers and showing the difference between what
 * the child wrote and the right answer (word by word, and letter by
 * letter for spelling).
 */
"use strict";

(function () {
  const CONTRACTIONS = {
    "isn't": "is not", "aren't": "are not", "don't": "do not", "doesn't": "does not",
    "i'm": "i am", "it's": "it is", "they're": "they are", "we're": "we are", "you're": "you are",
    "he's": "he is", "she's": "she is", "that's": "that is", "there's": "there is",
    "can't": "can not", "cannot": "can not", "where's": "where is", "where're": "where are",
    "what's": "what is", "let's": "let us", "i'll": "i will", "we'll": "we will",
  };

  /* Number words, so "19" and "nineteen" count as the same answer
     (speech recognition usually writes numbers as digits). */
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

  /** Replace number words ("twenty-one", "twenty one", "nineteen") with digits. */
  function numbersToDigits(words) {
    const out = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const [a, b] = w.split("-");
      if (TENS[a] !== undefined && b && ONES.indexOf(b) > 0 && ONES.indexOf(b) < 10) {
        out.push(String(TENS[a] + ONES.indexOf(b)));          // twenty-one
      } else if (TENS[w] !== undefined) {
        const next = ONES.indexOf(words[i + 1]);
        if (next > 0 && next < 10) { out.push(String(TENS[w] + next)); i++; } // twenty one
        else out.push(String(TENS[w]));
      } else if (ONES.includes(w) && w !== "one") {
        out.push(String(ONES.indexOf(w)));                     // "one" stays: "the round one"
      } else out.push(w);
    }
    return out;
  }

  /** Normalize for comparing: lower case, no punctuation, contractions expanded, numbers as digits. */
  function canon(s) {
    const words = App.normalize(s)
      .split(" ")
      .flatMap((w) => (CONTRACTIONS[w] || w).split(" "))
      .filter(Boolean);
    return numbersToDigits(words).join(" ");
  }

  /** Levenshtein distance between two arrays (letters or words). */
  function lev(a, b) {
    const m = a.length, n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  App.lev = lev;

  /**
   * Edit script between two arrays: list of {op:"same"|"del"|"ins"|"sub", a, b}.
   * "del" = only in the child's answer, "ins" = missing from it.
   */
  function diff(a, b, same = (x, y) => x === y) {
    const m = a.length, n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (same(a[i - 1], b[j - 1]) ? 0 : 1));
    const ops = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (same(a[i - 1], b[j - 1]) ? 0 : 1)) {
        ops.push({ op: same(a[i - 1], b[j - 1]) ? "same" : "sub", a: a[i - 1], b: b[j - 1] });
        i--; j--;
      } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
        ops.push({ op: "del", a: a[i - 1] });
        i--;
      } else {
        ops.push({ op: "ins", b: b[j - 1] });
        j--;
      }
    }
    return ops.reverse();
  }

  /** Letter-level difference for one word, as HTML. */
  App.letterDiff = (given, correct) => {
    const ops = diff([...given.toLowerCase()], [...correct.toLowerCase()]);
    return ops
      .map((o) => {
        if (o.op === "same") return `<span class="d-same">${App.esc(o.a)}</span>`;
        if (o.op === "del") return `<span class="d-del">${App.esc(o.a)}</span>`;
        if (o.op === "ins") return `<span class="d-ins">${App.esc(o.b)}</span>`;
        return `<span class="d-del">${App.esc(o.a)}</span><span class="d-ins">${App.esc(o.b)}</span>`;
      })
      .join("");
  };

  /** Word-level difference for a sentence, as HTML (misspelt words get a letter diff). */
  App.wordDiff = (given, correct) => {
    const a = canon(given).split(" ").filter(Boolean);
    const b = canon(correct).split(" ").filter(Boolean);
    const ops = diff(a, b);
    return ops
      .map((o) => {
        if (o.op === "same") return `<span class="d-same">${App.esc(o.a)}</span>`;
        if (o.op === "del") return `<span class="d-del" title="not needed">${App.esc(o.a)}</span>`;
        if (o.op === "ins") return `<span class="d-ins" title="missing">${App.esc(o.b)}</span>`;
        // a substituted word that is close: show the spelling mistake inside it
        if (lev([...o.a], [...o.b]) <= Math.max(2, Math.floor(o.b.length / 3)))
          return `<span class="d-word">${App.letterDiff(o.a, o.b)}</span>`;
        return `<span class="d-del">${App.esc(o.a)}</span> <span class="d-ins">${App.esc(o.b)}</span>`;
      })
      .join(" ");
  };

  /**
   * Mark an answer against one or more accepted answers.
   * Returns { ok, close, best, score (0..1), diffHtml }.
   */
  App.check = (given, accepted) => {
    const list = Array.isArray(accepted) ? accepted : [accepted];
    const g = canon(given);
    let best = list[0], bestDist = Infinity;
    for (const ans of list) {
      const c = canon(ans);
      if (g === c) return { ok: true, close: true, best: ans, score: 1, diffHtml: "" };
      const dist = lev([...g], [...c]);
      if (dist < bestDist) { bestDist = dist; best = ans; }
    }
    const len = Math.max(1, canon(best).length);
    const score = Math.max(0, 1 - bestDist / len);
    const single = !/\s/.test(canon(best));
    return {
      ok: false,
      close: score >= 0.8,
      best,
      score,
      diffHtml: single ? App.letterDiff(App.normalize(given), App.normalize(best)) : App.wordDiff(given, best),
    };
  };
})();
