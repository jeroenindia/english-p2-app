/*
 * app.js — start-up and navigation.
 *
 * Screens are chosen by the address hash so the phone's back button works:
 *   #home                    home screen
 *   #b0-u3-story             book 0, unit u3, tab "story"
 *   #b0-u3-games-spell       a game inside a unit
 *   #addtext, #text-<id>     "My texts"
 *   #text-<id>-spell         a game made from one of my texts
 *   #review                  words missed in spelling tests
 */
"use strict";

(function () {
  /** Change screen. */
  App.go = (route) => {
    if (location.hash.slice(1) === route) App.render();
    else location.hash = route;
  };

  /** Title bar text; `back` shows the back button. */
  App.setTop = (title, back) => {
    document.getElementById("topTitle").textContent = title;
    document.getElementById("backBtn").hidden = !back;
  };

  /** Draw the screen for the current hash. */
  App.render = () => {
    App.stopSpeaking();
    App.playing = (App.playing || 0) + 1;
    document.querySelector(".pop")?.remove();
    const r = location.hash.slice(1) || "home";
    let m;
    if ((m = r.match(/^b(\d+)-([a-z0-9]+)-([a-z]+)(?:-([a-z]+))?$/))) App.viewUnit(+m[1], m[2], m[3], m[4]);
    else if ((m = r.match(/^text-([a-z0-9]+)(?:-([a-z]+))?$/))) App.viewText(m[1], m[2]);
    else if (r === "addtext") App.viewAddText();
    else if (r === "review") App.viewReview();
    else App.viewHome();
    window.scrollTo(0, 0);
  };

  /** Where "back" goes from the current screen. */
  function parentRoute() {
    const r = location.hash.slice(1);
    let m;
    if ((m = r.match(/^(b\d+-[a-z0-9]+)-games-[a-z]+$/))) return m[1] + "-games";
    if ((m = r.match(/^(text-[a-z0-9]+)-[a-z]+$/))) return m[1];
    return "home";
  }

  // Any element with data-go="route" navigates; data-back goes up one level.
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g && !g.disabled) {
      e.preventDefault();
      App.closeModal();
      App.go(g.dataset.go);
      return;
    }
    if (e.target.closest("[data-back]")) App.go(parentRoute());
  });

  window.addEventListener("hashchange", App.render);

  function boot() {
    App.load();
    // books imported earlier from a file
    for (const b of App.state.myBooks || []) registerBook(b);
    App.buildDictionary();
    App.updateStarBadge();
    document.getElementById("backBtn").onclick = () => App.go(parentRoute());
    document.getElementById("transBtn").onclick = () => App.openTranslator(window.getSelection().toString().trim());
    document.getElementById("setBtn").onclick = App.openSettings;
    document.getElementById("starBtn").onclick = App.openStickers;
    App.render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
