/*
 * icons.js — pictures for words that have no good emoji, simple shape
 * drawings, number cards and the app's mascot "Pom" the elephant.
 * All drawings are original inline SVG so the app works offline.
 */
"use strict";

(function () {
  const svg = (body, vb = "0 0 100 100") =>
    `<svg viewBox="${vb}" class="pic-svg" aria-hidden="true">${body}</svg>`;

  /** Hand-drawn style pictures, keyed by name (used as "svg:<name>"). */
  const DRAW = {
    eraser: svg(`<g transform="rotate(-20 50 50)"><rect x="18" y="35" width="64" height="30" rx="6" fill="#ff8fb1"/><rect x="18" y="35" width="26" height="30" rx="6" fill="#5aa9ff"/><rect x="38" y="35" width="6" height="30" fill="#5aa9ff"/></g>`),
    sharpener: svg(`<rect x="28" y="38" width="44" height="34" rx="6" fill="#ffcf3f"/><circle cx="50" cy="55" r="9" fill="#333"/><polygon points="50,20 56,46 44,46" fill="#f4a261"/><polygon points="50,20 53,32 47,32" fill="#333"/>`),
    pencilcase: svg(`<rect x="12" y="34" width="76" height="34" rx="14" fill="#8e7cff"/><path d="M18 40 H82" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/><circle cx="82" cy="40" r="4" fill="#ffcf3f"/>`),
    oven: svg(`<rect x="14" y="20" width="72" height="62" rx="8" fill="#555"/><rect x="22" y="34" width="44" height="38" rx="4" fill="#ffb347"/><circle cx="76" cy="40" r="4" fill="#ddd"/><circle cx="76" cy="54" r="4" fill="#ddd"/><rect x="14" y="20" width="72" height="9" rx="4" fill="#777"/>`),
    stove: svg(`<rect x="12" y="44" width="76" height="34" rx="6" fill="#9aa3ad"/><ellipse cx="34" cy="44" rx="14" ry="5" fill="#333"/><ellipse cx="66" cy="44" rx="14" ry="5" fill="#333"/><path d="M28 40 q6 -14 0 -22 M40 40 q6 -14 0 -22 M60 40 q6 -14 0 -22" stroke="#4aa3ff" stroke-width="3" fill="none"/>`),
    armchair: svg(`<rect x="22" y="24" width="56" height="34" rx="10" fill="#e76f51"/><rect x="12" y="44" width="76" height="24" rx="10" fill="#f4a261"/><rect x="18" y="68" width="6" height="12" fill="#6b4226"/><rect x="76" y="68" width="6" height="12" fill="#6b4226"/>`),
    rug: svg(`<rect x="12" y="30" width="76" height="40" rx="4" fill="#e9c46a"/><path d="M12 40 H88 M12 50 H88 M12 60 H88" stroke="#e76f51" stroke-width="4"/><path d="M8 32 v36 M92 32 v36" stroke="#2a9d8f" stroke-width="3" stroke-dasharray="3 3"/>`),
    shelf: svg(`<rect x="22" y="12" width="56" height="76" fill="#a0673a"/><rect x="27" y="17" width="46" height="20" fill="#f6e3c7"/><rect x="27" y="41" width="46" height="20" fill="#f6e3c7"/><rect x="27" y="65" width="46" height="19" fill="#f6e3c7"/><rect x="30" y="21" width="6" height="16" fill="#e63946"/><rect x="37" y="23" width="6" height="14" fill="#457b9d"/><rect x="44" y="20" width="6" height="17" fill="#2a9d8f"/><circle cx="62" cy="54" r="7" fill="#f4a261"/>`),
    towel: svg(`<rect x="20" y="18" width="60" height="6" rx="3" fill="#888"/><rect x="30" y="22" width="40" height="60" rx="3" fill="#7fc8f8"/><path d="M30 70 H70 M30 75 H70" stroke="#fff" stroke-width="3"/>`),
    glue: svg(`<g transform="rotate(25 50 50)"><rect x="38" y="30" width="24" height="52" rx="5" fill="#f1f1f1" stroke="#ccc"/><rect x="38" y="18" width="24" height="16" rx="4" fill="#e63946"/><text x="50" y="62" font-size="9" text-anchor="middle" fill="#333" font-family="sans-serif" font-weight="700">GLUE</text></g>`),
    blackboard: svg(`<rect x="10" y="20" width="80" height="54" rx="4" fill="#a0673a"/><rect x="15" y="25" width="70" height="44" fill="#2d5a3d"/><text x="50" y="52" font-size="14" text-anchor="middle" fill="#fff" font-family="sans-serif">ABC</text><rect x="30" y="74" width="40" height="5" fill="#a0673a"/>`),
    fan: svg(`<circle cx="50" cy="40" r="26" fill="none" stroke="#5aa9ff" stroke-width="4"/><g fill="#9bd0ff"><ellipse cx="50" cy="28" rx="7" ry="12"/><ellipse cx="38" cy="46" rx="12" ry="7" transform="rotate(30 38 46)"/><ellipse cx="62" cy="46" rx="12" ry="7" transform="rotate(-30 62 46)"/></g><circle cx="50" cy="40" r="5" fill="#2364aa"/><rect x="47" y="66" width="6" height="16" fill="#2364aa"/><rect x="34" y="82" width="32" height="6" rx="3" fill="#2364aa"/>`),
    yoghurt: svg(`<path d="M28 34 H72 L66 82 H34 Z" fill="#fff" stroke="#ccc" stroke-width="2"/><rect x="26" y="28" width="48" height="8" rx="3" fill="#ff8fb1"/><path d="M33 50 H67" stroke="#ff8fb1" stroke-width="6"/><rect x="56" y="12" width="5" height="34" rx="2" fill="#bbb" transform="rotate(15 58 30)"/>`),
    mop: svg(`<rect x="47" y="10" width="6" height="56" fill="#a0673a"/><path d="M30 66 H70 L76 86 H24 Z" fill="#7fc8f8"/><path d="M32 70 v14 M42 70 v14 M52 70 v14 M62 70 v14" stroke="#fff" stroke-width="2"/>`),
    floor: svg(`<path d="M10 60 L50 40 L90 60 L50 80 Z" fill="#e9c46a"/><path d="M30 50 L70 70 M50 40 L90 60 M30 70 L70 50" stroke="#c49a3a" stroke-width="2"/>`),
    skirt: svg(`<rect x="34" y="24" width="32" height="8" rx="2" fill="#1d3557"/><path d="M34 32 H66 L82 78 H18 Z" fill="#1d3557"/><path d="M42 32 L34 78 M50 32 V78 M58 32 L66 78" stroke="#457b9d" stroke-width="2"/>`),
    chalk: svg(`<g transform="rotate(-30 50 50)"><rect x="20" y="42" width="60" height="16" rx="5" fill="#fff" stroke="#bbb" stroke-width="2"/></g><path d="M20 80 q20 -10 40 0 t30 -4" stroke="#fff" stroke-width="3" fill="none"/>`),
    whistle: svg(`<circle cx="40" cy="56" r="20" fill="#9aa3ad"/><rect x="40" y="36" width="42" height="18" rx="4" fill="#9aa3ad"/><circle cx="40" cy="56" r="7" fill="#555"/><circle cx="20" cy="40" r="5" fill="none" stroke="#e63946" stroke-width="3"/>`),
    stamp: svg(`<rect x="22" y="20" width="56" height="60" fill="#fff" stroke="#e63946" stroke-width="3" stroke-dasharray="5 3"/><rect x="30" y="28" width="40" height="44" fill="#8ecae6"/><circle cx="50" cy="46" r="9" fill="#ffb703"/><path d="M30 72 L44 56 L56 66 L70 52 V72 Z" fill="#2a9d8f"/>`),
    /* Prepositions: a red ball and a brown box */
    "p-in": svg(`<path d="M22 44 H78 V82 H22 Z" fill="#c8915a"/><circle cx="50" cy="56" r="12" fill="#e63946"/><path d="M22 60 H78 V82 H22 Z" fill="#b07a45"/>`),
    "p-on": svg(`<rect x="22" y="50" width="56" height="32" fill="#c8915a"/><circle cx="50" cy="38" r="12" fill="#e63946"/>`),
    "p-under": svg(`<rect x="18" y="30" width="64" height="8" fill="#a0673a"/><rect x="22" y="38" width="6" height="44" fill="#a0673a"/><rect x="72" y="38" width="6" height="44" fill="#a0673a"/><circle cx="50" cy="70" r="12" fill="#e63946"/>`),
    "p-front": svg(`<rect x="30" y="20" width="50" height="44" fill="#c8915a"/><circle cx="44" cy="66" r="16" fill="#e63946"/>`),
    "p-next": svg(`<rect x="14" y="42" width="40" height="40" fill="#c8915a"/><circle cx="72" cy="70" r="12" fill="#e63946"/>`),
    "p-near": svg(`<rect x="12" y="42" width="40" height="40" fill="#c8915a"/><circle cx="80" cy="70" r="10" fill="#e63946"/><path d="M56 78 H68" stroke="#999" stroke-dasharray="3 3" stroke-width="2"/>`),
  };

  /** Simple geometry shapes (used as "shape:<name>"). */
  const SHAPES = {
    circle: `<circle cx="50" cy="50" r="34" fill="#ff6b9a"/>`,
    oval: `<ellipse cx="50" cy="50" rx="40" ry="26" fill="#ffb703"/>`,
    square: `<rect x="18" y="18" width="64" height="64" fill="#4cc9f0"/>`,
    triangle: `<polygon points="50,14 88,84 12,84" fill="#80ed99"/>`,
    rectangle: `<rect x="10" y="28" width="80" height="44" fill="#9b5de5"/>`,
  };

  /** Turn a word's `pic` value into HTML. */
  App.pic = (pic, cls = "") => {
    if (!pic) return `<span class="pic ${cls}">❓</span>`;
    if (pic.startsWith("svg:")) return `<span class="pic ${cls}">${DRAW[pic.slice(4)] || "❓"}</span>`;
    if (pic.startsWith("shape:")) return `<span class="pic ${cls}">${svg(SHAPES[pic.slice(6)] || "")}</span>`;
    if (pic.startsWith("num:")) return `<span class="pic num ${cls}">${App.esc(pic.slice(4))}</span>`;
    return `<span class="pic emoji ${cls}">${App.esc(pic)}</span>`;
  };

  /**
   * Pom the elephant — the app's helper character.
   * mood: "happy" | "wow" | "think" | "sad"
   */
  App.mascot = (mood = "happy", size = 120) => {
    const mouth = {
      happy: `<path d="M86 104 q12 12 24 0" stroke="#3a2a4a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      wow: `<ellipse cx="98" cy="108" rx="7" ry="9" fill="#3a2a4a"/>`,
      think: `<path d="M88 108 h20" stroke="#3a2a4a" stroke-width="4" stroke-linecap="round"/>`,
      sad: `<path d="M86 112 q12 -10 24 0" stroke="#3a2a4a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    }[mood] || "";
    return `<svg class="mascot mood-${mood}" viewBox="0 0 200 200" width="${size}" height="${size}" aria-label="Pom the elephant">
      <ellipse cx="100" cy="186" rx="56" ry="8" fill="rgba(0,0,0,.12)"/>
      <ellipse cx="46" cy="92" rx="38" ry="44" fill="#a9c7f5"/>
      <ellipse cx="46" cy="92" rx="26" ry="32" fill="#ffc2d6"/>
      <ellipse cx="154" cy="92" rx="38" ry="44" fill="#a9c7f5"/>
      <ellipse cx="154" cy="92" rx="26" ry="32" fill="#ffc2d6"/>
      <rect x="60" y="120" width="80" height="62" rx="30" fill="#8fb4ee"/>
      <circle cx="100" cy="92" r="54" fill="#9dbff2"/>
      <path d="M100 108 q-4 34 14 50 q8 6 12 -2" stroke="#9dbff2" stroke-width="18" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="84" r="9" fill="#fff"/><circle cx="120" cy="84" r="9" fill="#fff"/>
      <circle cx="82" cy="86" r="5" fill="#3a2a4a"/><circle cx="122" cy="86" r="5" fill="#3a2a4a"/>
      <circle cx="66" cy="104" r="7" fill="#ff8fb1" opacity=".7"/><circle cx="134" cy="104" r="7" fill="#ff8fb1" opacity=".7"/>
      ${mouth}
      <path d="M78 40 q22 -26 44 0" fill="#ffcf3f"/><circle cx="100" cy="30" r="7" fill="#e8457c"/>
    </svg>`;
  };
})();
