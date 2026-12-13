/* The frame every new game shares, so they all look like the
   falling-notes game: score pills on top, a play area, a start
   screen, a game-over screen with the best score, and a little
   pop-up message. Best scores are saved in this browser. */

import { esc } from "../ui.js";

export function shellHTML(o) {
  const pills = o.stats.map(function (s) {
    return '<div class="hud-pill"><span class="hud-label">' + esc(s.label) + '</span>' +
      '<span class="hud-value" data-stat="' + s.key + '">' + esc(s.start == null ? 0 : s.start) + "</span></div>";
  }).join("");

  const lives = o.lives
    ? '<div class="hud-lives" data-lives role="img" aria-label="3 lives left"><span>♥</span><span>♥</span><span>♥</span></div>'
    : "";

  return '<div class="game-card ' + (o.cardClass || "") + '">' +
    '<div class="game-hud">' + pills + lives +
      '<div class="hud-pill"><span class="hud-label">Best</span><span class="hud-value" data-best>0</span></div>' +
    "</div>" +
    (o.above || "") +
    '<div class="game-stage ' + (o.stageClass || "") + '" data-stage>' +
      o.stage +
      '<div class="game-toast" data-toast aria-hidden="true"></div>' +
      '<p class="visually-hidden" data-announce aria-live="polite"></p>' +

      '<div class="game-overlay is-visible" data-overlay="start">' +
        '<div class="overlay-panel">' +
          '<span class="overlay-emoji" aria-hidden="true">' + (o.emoji || "✦") + "</span>" +
          "<h3>" + esc(o.startTitle) + "</h3>" +
          "<p>" + o.startText + "</p>" +
          (o.startExtra || "") +
          '<button type="button" class="button primary" data-action="start">Start game</button>' +
        "</div>" +
      "</div>" +

      '<div class="game-overlay" data-overlay="over" aria-live="polite">' +
        '<div class="overlay-panel">' +
          '<span class="overlay-emoji" aria-hidden="true" data-over-emoji>✦</span>' +
          '<h3 data-over-title>Game over</h3>' +
          '<p data-over-text>Your score</p>' +
          '<span class="final-score" data-final>0</span>' +
          '<span class="new-best" data-new-best>✦ New best score ✦</span>' +
          '<button type="button" class="button primary" data-action="again">Play again</button>' +
        "</div>" +
      "</div>" +

    "</div>" +
    (o.hint ? '<div class="game-hint">' + o.hint + "</div>" : "") +
  "</div>";
}

export function shellController(root, gameId) {

  const bestKey = "pinoteBest:" + gameId;
  const bestEl = root.querySelector("[data-best]");
  const toastEl = root.querySelector("[data-toast]");
  const announceEl = root.querySelector("[data-announce]");
  const stage = root.querySelector("[data-stage]");
  let toastTimer = null;

  function getBest() {
    try { return parseInt(localStorage.getItem(bestKey), 10) || 0; } catch (e) { return 0; }
  }
  bestEl.textContent = getBest();

  const api = {
    stage: stage,

    set: function (key, value, bump) {
      const el = root.querySelector('[data-stat="' + key + '"]');
      if (!el) return;
      el.textContent = value;
      if (bump) {
        el.classList.remove("bump");
        void el.offsetWidth;
        el.classList.add("bump");
      }
    },

    lives: function (left) {
      const box = root.querySelector("[data-lives]");
      if (!box) return;
      box.querySelectorAll("span").forEach(function (s, i) {
        s.classList.toggle("lost", i >= left);
      });
      box.setAttribute("aria-label", left + (left === 1 ? " life left" : " lives left"));
    },

    toast: function (text) {
      toastEl.textContent = text;
      toastEl.classList.remove("show");
      void toastEl.offsetWidth;
      toastEl.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1400);
    },

    // For screen readers: short spoken updates
    say: function (text) {
      announceEl.textContent = "";
      setTimeout(function () { announceEl.textContent = text; }, 30);
    },

    shake: function () {
      stage.classList.remove("is-hit");
      void stage.offsetWidth;
      stage.classList.add("is-hit");
    },

    showStart: function () {
      root.querySelector('[data-overlay="start"]').classList.add("is-visible");
      root.querySelector('[data-overlay="over"]').classList.remove("is-visible");
    },

    hideOverlays: function () {
      root.querySelectorAll("[data-overlay]").forEach(function (o) { o.classList.remove("is-visible"); });
    },

    // Shows the end screen and saves a new best score
    over: function (score, opts) {
      const o = opts || {};
      const best = getBest();
      const isBest = score > best;
      if (isBest) {
        try { localStorage.setItem(bestKey, String(score)); } catch (e) {}
        bestEl.textContent = score;
      }
      root.querySelector("[data-over-title]").textContent = o.title || "Game over";
      root.querySelector("[data-over-text]").textContent = o.text || "Your score";
      root.querySelector("[data-over-emoji]").textContent = o.emoji || "✦";
      root.querySelector("[data-final]").textContent = score;
      root.querySelector("[data-new-best]").classList.toggle("show", isBest && score > 0);
      const again = root.querySelector('[data-action="again"]');
      again.textContent = o.button || "Play again";
      root.querySelector('[data-overlay="over"]').classList.add("is-visible");
      setTimeout(function () { again.focus(); }, 60);
    },

    onStart: function (fn) {
      root.querySelector('[data-action="start"]').addEventListener("click", fn);
      root.querySelector('[data-action="again"]').addEventListener("click", fn);
    },

    destroy: function () {
      clearTimeout(toastTimer);
    }
  };

  return api;
}

export function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
