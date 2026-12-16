/*
 * speech.js — reading text aloud and listening to the child.
 *
 * Speaking:  the browser's speechSynthesis (works offline on most phones).
 *            If the device has no English voice, the Claude "tts"
 *            capability is used when the app runs on claude.ai.
 * Listening: the Claude "dictation" capability on claude.ai, otherwise
 *            the browser's SpeechRecognition (Chrome / Android).
 */
"use strict";

(function () {
  const synth = window.speechSynthesis || null;
  let voices = [];

  function loadVoices() {
    if (!synth) return;
    voices = synth.getVoices() || [];
  }
  if (synth) {
    loadVoices();
    synth.onvoiceschanged = loadVoices;
  }

  // iPhone / iPad (iPadOS also reports itself as a Mac with touch).
  const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /** Best voice for a language: prefers natural/Google voices. */
  function voiceFor(lang) {
    const list = voices.filter((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(lang));
    if (!list.length) return null;
    const score = (v) =>
      (/natural|neural|google|samantha|premium|enhanced/i.test(v.name) ? 2 : 0) +
      (/en-us|th-th/i.test(v.lang) ? 1 : 0) +
      (v.localService ? 0.5 : 0) -
      (/siri|eloquence|bells|bubbles|boing|jester|whisper|zarvox|trinoids|organ|cellos|albert|bahh|superstar|wobble|good news|bad news/i.test(v.name) ? 5 : 0);
    return list.sort((a, b) => score(b) - score(a))[0];
  }

  /** True when the device can speak this language by itself. */
  App.canSpeak = (lang = "en") => !!(synth && (voiceFor(lang) || (lang === "en" && voices.length === 0)));

  /*
   * iPad / iPhone only allow sound after the first tap, and only if speech
   * is started inside that tap. Speak a silent word on the first touch so
   * later speech (also from timers) is allowed.
   */
  let unlocked = !IOS;
  function unlock() {
    if (unlocked || !synth) return;
    unlocked = true;
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      synth.speak(u);
    } catch (e) {}
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  let speakingToken = 0;
  let current = null; // keep the utterance alive: Safari drops events of collected utterances

  /**
   * Speak text. opts: { lang: "en"|"th", rate, pitch, onWord(charIndex, len), onEnd }
   * Resolves when finished (or stopped).
   */
  App.say = (text, opts = {}) => {
    const lang = opts.lang || "en";
    const rate = opts.rate ?? App.state.rate ?? 0.85;
    const token = ++speakingToken;
    // Only cancel when something is playing: on iPad, cancel() right
    // before speak() often swallows the new sentence.
    const busy = synth && (synth.speaking || synth.pending);
    App.stopSpeaking(true, !busy);

    if (synth && (voiceFor(lang) || (lang === "en" && voices.length === 0) || (IOS && voices.length === 0))) {
      return new Promise((resolve) => {
        const u = new SpeechSynthesisUtterance(text);
        const v = voiceFor(lang);
        // On iPad pick no voice unless the list is known: iOS then uses its default voice for the language.
        if (v) u.voice = v;
        u.lang = v?.lang || (lang === "th" ? "th-TH" : "en-US");
        u.rate = rate;
        u.pitch = opts.pitch ?? 1.05;
        u.volume = 1;
        u.onboundary = (e) => {
          if (e.name === "word" || e.charIndex !== undefined) opts.onWord?.(e.charIndex, e.charLength);
        };
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          if (token === speakingToken) opts.onEnd?.();
          resolve();
        };
        u.onend = done;
        u.onerror = done;
        // Safety net: some browsers never send "end"; don't let stories hang.
        const guard = setTimeout(done, 2500 + (text.length * 130) / Math.max(0.4, rate));
        current = u;
        const go = () => {
          if (token !== speakingToken) return done();
          try { synth.resume(); } catch (e) {} // Safari can get stuck "paused"
          synth.speak(u);
        };
        if (busy) setTimeout(go, IOS ? 120 : 30);
        else go();
      });
    }
    return sayWithClaude(text, lang, rate, opts).then(() => opts.onEnd?.());
  };

  /** Fallback voice from claude.ai (only inside an artifact). */
  async function sayWithClaude(text, lang, rate, opts) {
    const tts = await App.useCapQuick("tts");
    if (!tts) {
      App.toast(lang === "th" ? "This device has no Thai voice." : "No voice found on this device.");
      return;
    }
    try {
      await tts.speak(text.slice(0, 2000), { language: lang === "th" ? "th" : "en", rate: Math.max(0.7, Math.min(1.5, rate)) });
    } catch (e) {
      /* stopped or not allowed */
    }
  }

  App.stopSpeaking = (keepToken, skipCancel) => {
    if (!keepToken) speakingToken++;
    try {
      if (!skipCancel && synth && (synth.speaking || synth.pending)) synth.cancel();
    } catch (e) {}
    App.cap.tts?.then((t) => t && t.stop?.()).catch(() => {});
  };

  /* ---------------------------------------------------------------- */
  /* Listening                                                         */
  /* ---------------------------------------------------------------- */

  const BrowserSR = window.SpeechRecognition || window.webkitSpeechRecognition;

  /**
   * Listen once and resolve with what the child said (string),
   * or null if listening is not possible here.
   * Must be called straight from a click.
   */
  App.listen = () => {
    const d = App.dictation || null; // loaded at start-up, so nothing is awaited before start()
    return new Promise((resolve) => {
      if (d) {
        let text = "";
        const offFinal = d.onFinal(({ text: t }) => (text += (text ? " " : "") + t));
        const offState = d.onState(({ state }) => {
          if (state === "idle") {
            offFinal?.();
            offState?.();
            resolve(text.trim());
          }
        });
        d.start().catch(() => resolve(null));
        setTimeout(() => d.stop().catch(() => {}), 6000);
        return;
      }
      if (!BrowserSR) return resolve(null);
      try {
        const r = new BrowserSR();
        r.lang = "en-US";
        r.interimResults = false;
        r.maxAlternatives = 3;
        r.onresult = (e) => resolve(e.results[0][0].transcript);
        r.onerror = () => resolve(null);
        r.onend = () => resolve("");
        r.start();
      } catch (e) {
        resolve(null);
      }
    });
  };

  /** Whether some way of listening exists (checked once at start-up). */
  App.canListen = () => !!(BrowserSR && !window.claude) || !!App.dictationReady;

  // Warm up the claude.ai dictation capability so App.listen can start
  // straight from a click without awaiting anything first.
  setTimeout(() => {
    App.useCap("dictation").then((d) => {
      App.dictationReady = !!d;
      App.dictation = d || null;
      document.dispatchEvent(new Event("caps-ready"));
    });
  }, 300);
})();
