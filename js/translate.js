/*
 * translate.js — instant English ⇄ Thai translation.
 *
 * 1. Words: a built-in dictionary made from every loaded book plus a list
 *    of everyday words. Works offline, answers instantly.
 * 2. Sentences that appear in a book: the book's own translation.
 * 3. Any other text: Claude (when the app runs on claude.ai), otherwise
 *    the free MyMemory service, otherwise a Google Translate link.
 */
"use strict";

(function () {
  /** Everyday words that young learners meet in every unit. */
  const COMMON = {
    a: "หนึ่ง (คำนำหน้านาม)", an: "หนึ่ง (คำนำหน้านาม)", the: "(คำนำหน้านามเจาะจง)",
    i: "ฉัน", you: "คุณ, เธอ", he: "เขา (ผู้ชาย)", she: "เธอ (ผู้หญิง)", it: "มัน", we: "พวกเรา", they: "พวกเขา",
    me: "ฉัน", him: "เขา", her: "เธอ, ของเธอ", us: "พวกเรา", them: "พวกเขา",
    my: "ของฉัน", your: "ของคุณ", his: "ของเขา", its: "ของมัน", our: "ของเรา", their: "ของพวกเขา",
    is: "เป็น, อยู่, คือ", am: "เป็น, อยู่, คือ", are: "เป็น, อยู่, คือ", be: "เป็น, อยู่",
    "isn't": "ไม่ใช่, ไม่มี", "aren't": "ไม่ใช่, ไม่มี", "don't": "ไม่", "doesn't": "ไม่", "i'm": "ฉันเป็น/อยู่",
    "it's": "มันคือ", "that's": "นั่นคือ", "let's": "มา...กันเถอะ", "we'll": "เราจะ", "i'll": "ฉันจะ", "there's": "มี",
    do: "ทำ", does: "ทำ", have: "มี, กิน", has: "มี, กิน", go: "ไป", goes: "ไป", come: "มา",
    there: "ที่นั่น, มี (There is/are)", here: "ที่นี่", this: "นี้, สิ่งนี้", that: "นั้น, สิ่งนั้น", these: "เหล่านี้", those: "เหล่านั้น",
    what: "อะไร", where: "ที่ไหน", who: "ใคร", whose: "ของใคร", why: "ทำไม", how: "อย่างไร", when: "เมื่อไร", which: "อันไหน",
    "how much": "ราคาเท่าไร", "how many": "กี่ (จำนวน)",
    yes: "ใช่", no: "ไม่", not: "ไม่", and: "และ", or: "หรือ", but: "แต่", so: "ดังนั้น", also: "ด้วย, เช่นกัน",
    in: "ใน", on: "บน", at: "ที่", to: "ไปยัง, ถึง", for: "สำหรับ", of: "ของ", with: "กับ, ด้วย", by: "โดย, ด้วย",
    from: "จาก", about: "เกี่ยวกับ", after: "หลังจาก", before: "ก่อน", inside: "ข้างใน", together: "ด้วยกัน",
    please: "กรุณา, โปรด", "thank you": "ขอบคุณ", thanks: "ขอบคุณ", hello: "สวัสดี", hi: "สวัสดี", goodbye: "ลาก่อน", sorry: "ขอโทษ",
    good: "ดี", ok: "โอเค, ตกลง", great: "ยอดเยี่ยม", wow: "ว้าว", well: "ดี, อืม", fun: "สนุก", happy: "มีความสุข",
    new: "ใหม่", old: "เก่า, แก่", big: "ใหญ่", small: "เล็ก", far: "ไกล", late: "สาย", early: "เช้า, แต่เนิ่น ๆ", sick: "ป่วย",
    day: "วัน", today: "วันนี้", morning: "ตอนเช้า", noon: "เที่ยง", evening: "ตอนเย็น", night: "กลางคืน", now: "ตอนนี้",
    every: "ทุก", "every day": "ทุกวัน", always: "เสมอ", again: "อีกครั้ง", week: "สัปดาห์", year: "ปี", years: "ปี",
    school: "โรงเรียน", teacher: "ครู", class: "ชั้นเรียน", home: "บ้าน", house: "บ้าน", room: "ห้อง", family: "ครอบครัว",
    mother: "แม่", mom: "แม่", father: "พ่อ", dad: "พ่อ", people: "ผู้คน", everybody: "ทุกคน", everyone: "ทุกคน", kids: "เด็ก ๆ",
    boy: "เด็กผู้ชาย", girl: "เด็กผู้หญิง", name: "ชื่อ", seat: "ที่นั่ง", question: "คำถาม", questions: "คำถาม", owner: "เจ้าของ",
    look: "ดู", see: "เห็น", say: "พูด", tell: "บอก", answer: "ตอบ, คำตอบ", like: "ชอบ", love: "รัก", want: "ต้องการ",
    learn: "เรียน", study: "เรียน", studies: "เรียน", work: "ทำงาน", play: "เล่น", sing: "ร้องเพลง", song: "เพลง", songs: "เพลง",
    game: "เกม", games: "เกม", sit: "นั่ง", down: "ลง", stand: "ยืน", up: "ขึ้น", feel: "รู้สึก", find: "หา, พบ",
    keep: "เก็บ", maybe: "บางที", can: "สามารถ, ได้", may: "อาจจะ, ขออนุญาต", will: "จะ", must: "ต้อง",
    back: "กลับ", bake: "อบ", bakes: "อบ", cake: "เค้ก", trip: "การเดินทาง", way: "ทาง, วิธี", there_: "ที่นั่น",
    one: "หนึ่ง", two: "สอง", three: "สาม", four: "สี่", five: "ห้า", six: "หก", seven: "เจ็ด", eight: "แปด", nine: "เก้า", ten: "สิบ",
    red: "สีแดง", blue: "สีน้ำเงิน", green: "สีเขียว", yellow: "สีเหลือง", pink: "สีชมพู", orange_: "สีส้ม", white: "สีขาว", black: "สีดำ", color: "สี",
    table: "โต๊ะ", chair: "เก้าอี้", desk: "โต๊ะเรียน", wall: "ผนัง", bag: "กระเป๋า", book: "หนังสือ", books: "หนังสือ",
    cat: "แมว", dog: "สุนัข", dogs: "สุนัข", tree: "ต้นไม้", trees: "ต้นไม้", hand: "มือ", hair: "ผม", flower: "ดอกไม้",
    carrots: "แครอท", cabbages: "กะหล่ำปลี", tomatoes: "มะเขือเทศ", pizza: "พิซซ่า", rice: "ข้าว", meal: "มื้ออาหาร", canteen: "โรงอาหาร",
    lot: "มาก", "a lot of": "มากมาย", palace: "พระราชวัง", "grand palace": "พระบรมมหาราชวัง", stairs: "บันได", teddy: "ตุ๊กตา", bear: "หมี",
    saleswoman: "พนักงานขาย (หญิง)", looking: "กำลังมองหา", things: "สิ่งของ", list: "รายการ", shopping: "การซื้อของ",
  };

  let dict = null;      // en (lowercase) -> th
  let sentenceMap = null; // normalized English sentence -> Thai
  let reverse = null;   // th -> en

  /** Build the lookup tables from all loaded books (and again after imports). */
  App.buildDictionary = () => {
    dict = {};
    sentenceMap = {};
    reverse = {};
    for (const [k, v] of Object.entries(COMMON)) dict[k.replace(/_$/, "")] = dict[k.replace(/_$/, "")] || v;
    for (const book of App.books) {
      for (const u of book.units || []) {
        for (const w of App.unitWords(u)) {
          dict[w.en.toLowerCase()] = w.th;
          reverse[w.th] = w.en;
        }
        const sentences = [
          ...(u.phrases || []),
          ...(u.reading?.sentences || []),
          ...(u.grammar?.examples || []),
          ...(u.dialogue?.lines || []).map(([, en, th]) => ({ en, th })),
        ];
        for (const s of sentences) if (s.th) sentenceMap[App.normalize(s.en)] = s.th;
      }
    }
    for (const t of App.state.myTexts || []) {
      for (const [en, th] of Object.entries(t.glossary || {})) dict[en.toLowerCase()] = dict[en.toLowerCase()] || th;
    }
  };

  /** Simple word-ending rules so "plays", "washing", "boxes" are found. */
  function baseForms(w) {
    const out = [w];
    const add = (x) => x && x.length > 1 && out.push(x);
    if (w.endsWith("'s")) add(w.slice(0, -2));
    if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
    if (w.endsWith("es")) add(w.slice(0, -2));
    if (w.endsWith("s")) add(w.slice(0, -1));
    if (w.endsWith("ing")) {
      const b = w.slice(0, -3);
      add(b);
      add(b + "e");
      if (/(.)\1$/.test(b)) add(b.slice(0, -1));
    }
    if (w.endsWith("ed")) {
      add(w.slice(0, -2));
      add(w.slice(0, -1));
    }
    return out;
  }

  /** Thai meaning of one English word or short phrase, or null. */
  App.lookup = (word) => {
    if (!dict) App.buildDictionary();
    const w = String(word).toLowerCase().replace(/[’]/g, "'").trim();
    for (const f of baseForms(w)) if (dict[f]) return dict[f];
    return null;
  };

  /** English for a Thai word if it is in the books. */
  App.lookupThai = (th) => {
    if (!dict) App.buildDictionary();
    const t = th.trim();
    if (reverse[t]) return reverse[t];
    const hit = Object.keys(reverse).find((k) => k.split(/,\s*/).includes(t));
    return hit ? reverse[hit] : null;
  };

  /** Book translation of a whole sentence, if the sentence is in a book. */
  App.bookSentence = (text) => {
    if (!dict) App.buildDictionary();
    return sentenceMap[App.normalize(text)] || null;
  };

  App.isThai = (text) => /[฀-๿]/.test(text);

  /**
   * Word-by-word gloss for instant display.
   * Joins 2- and 3-word phrases first ("pencil case", "in front of").
   */
  App.gloss = (text) => {
    if (!dict) App.buildDictionary();
    const words = (String(text).match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []);
    const out = [];
    for (let i = 0; i < words.length; ) {
      let hit = null;
      for (const n of [3, 2]) {
        if (i + n <= words.length) {
          const p = words.slice(i, i + n).join(" ");
          const th = App.lookup(p);
          if (th) { hit = { en: p, th }; i += n; break; }
        }
      }
      if (!hit) {
        hit = { en: words[i], th: App.lookup(words[i]) };
        i++;
      }
      out.push(hit);
    }
    return out;
  };

  /* ---------------------------------------------------------------- */
  /* Full-sentence translation                                         */
  /* ---------------------------------------------------------------- */

  const cache = new Map();

  /**
   * Translate any text. Resolves to { text, source } or { text:null }.
   * source: "book" | "claude" | "online"
   */
  App.translate = async (text) => {
    const clean = String(text).trim();
    if (!clean) return { text: "" };
    const toThai = !App.isThai(clean);

    if (toThai) {
      const fromBook = App.bookSentence(clean);
      if (fromBook) return { text: fromBook, source: "book" };
    }
    const key = (toThai ? "en>" : "th>") + clean;
    if (cache.has(key)) return cache.get(key);

    let result = await viaClaude(clean, toThai);
    if (!result) result = await viaMyMemory(clean, toThai);
    result = result || { text: null };
    if (result.text) cache.set(key, result);
    return result;
  };

  async function viaClaude(text, toThai) {
    const sample = await App.useCapQuick("sample", 2500);
    if (!sample) return null;
    const target = toThai ? "Thai" : "English";
    const prompt =
      `Translate the text below into simple ${target} that a 7-year-old Thai child learning English understands. ` +
      `Reply with the translation only, no notes.\n\nText:\n${text}`;
    try {
      const r = await sample(prompt, { modelTier: "quick" });
      return r?.text ? { text: r.text.trim(), source: "claude" } : null;
    } catch (e) {
      return null;
    }
  }

  async function viaMyMemory(text, toThai) {
    try {
      const pair = toThai ? "en|th" : "th|en";
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 450))}&langpair=${pair}`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      const data = await res.json();
      const t = data?.responseData?.translatedText;
      return t && !/MYMEMORY WARNING/i.test(t) ? { text: t, source: "online" } : null;
    } catch (e) {
      return null;
    }
  }

  /** Link to Google Translate for anything we could not translate. */
  App.googleLink = (text) => {
    const toThai = !App.isThai(text);
    return `https://translate.google.com/?sl=${toThai ? "en" : "th"}&tl=${toThai ? "th" : "en"}&text=${encodeURIComponent(text)}&op=translate`;
  };
})();
