/*
 * core.js — shared helpers, book registry and saved progress.
 * Loaded first; every other script uses the global `App` namespace.
 */
"use strict";

const App = (window.App = window.App || {});

/* ------------------------------------------------------------------ */
/* Book registry                                                       */
/* ------------------------------------------------------------------ */

App.books = [];

/**
 * Called by each file in /books. Adds a book to the shelf.
 * A book with the same id replaces the old one (handy when re-importing).
 */
function registerBook(book) {
  const i = App.books.findIndex((b) => b.id === book.id);
  if (i >= 0) App.books[i] = book;
  else App.books.push(book);
}
window.registerBook = registerBook;

App.findBook = (id) => App.books.find((b) => b.id === id);
App.findUnit = (bookId, unitId) =>
  (App.findBook(bookId)?.units || []).find((u) => u.id === unitId);

/** All words of a unit: main words, then extra lists (numbers, days). */
App.unitWords = (unit) => [...(unit.words || []), ...(unit.extraWords || [])];

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

/** Escape text before it goes into an HTML string. */
App.esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

App.shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

App.pick = (arr, n) => App.shuffle(arr).slice(0, n);

App.$ = (sel, root = document) => root.querySelector(sel);
App.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Split English text into word tokens (keeps apostrophes and hyphens). */
App.tokens = (text) => String(text).match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*|[^A-Za-z0-9\s]+|\s+/g) || [];

App.isWord = (t) => /^[A-Za-z0-9]/.test(t);

/** Lowercase, unify apostrophes, drop end punctuation, squeeze spaces. */
App.normalize = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.!?,;:"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Wrap each English word in a tappable span so it can be translated. */
App.tappable = (text) =>
  App.tokens(text)
    .map((t) => (App.isWord(t) ? `<span class="w" data-w="${App.esc(t)}">${App.esc(t)}</span>` : App.esc(t)))
    .join("");

/* ------------------------------------------------------------------ */
/* Saved state (localStorage, with a safe in-memory fallback)          */
/* ------------------------------------------------------------------ */

const STORE_KEY = "p2english.v1";

App.state = {
  stars: 0,
  stickers: [],          // earned sticker emojis
  done: {},              // "bookId/unitId/section" -> best score 0..1
  wrongWords: {},        // "en" -> count of misses in spelling tests
  myTexts: [],           // user-added articles: {id,title,text,created}
  rate: 0.85,            // speech speed
  showThai: true,
  name: "",
};

App.load = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) Object.assign(App.state, JSON.parse(raw));
  } catch (e) {
    /* storage blocked: keep defaults */
  }
};

App.save = () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(App.state));
  } catch (e) {
    /* ignore */
  }
};

/* Sticker rewards: one new sticker every 10 stars. */
App.STICKERS = ["🐘", "🦒", "🐼", "🦁", "🐯", "🐨", "🐸", "🦄", "🐙", "🦋", "🐬", "🦖",
  "🐢", "🦜", "🐧", "🦊", "🐰", "🐳", "🦉", "🐝", "🐞", "🦔", "🐿️", "🦩"];

/** Add stars; returns a newly earned sticker or null. */
App.addStars = (n) => {
  App.state.stars += n;
  let sticker = null;
  const due = Math.floor(App.state.stars / 10);
  if (due > App.state.stickers.length && App.state.stickers.length < App.STICKERS.length) {
    sticker = App.STICKERS[App.state.stickers.length];
    App.state.stickers.push(sticker);
  }
  App.save();
  App.updateStarBadge?.();
  return sticker;
};

/** Remember the best score (0..1) for one section of a unit. */
App.markDone = (key, score) => {
  App.state.done[key] = Math.max(App.state.done[key] || 0, score);
  App.save();
};

/* ------------------------------------------------------------------ */
/* Claude page capabilities (only present when run as a claude.ai      */
/* artifact). Each resolves to null elsewhere, so the app works as a   */
/* plain web page too.                                                 */
/* ------------------------------------------------------------------ */

App.cap = {};
App.useCap = (name) => {
  // Not inside claude.ai (yet): answer null but don't remember it,
  // so a later call can still pick the capability up.
  if (!window.claude || typeof window.claude.use !== "function") return Promise.resolve(null);
  if (!(name in App.cap)) App.cap[name] = window.claude.use(name).catch(() => null);
  return App.cap[name];
};

/** Like useCap, but gives up after `ms` so buttons never hang. */
App.useCapQuick = (name, ms = 1500) =>
  Promise.race([App.useCap(name), new Promise((r) => setTimeout(() => r(null), ms))]);
