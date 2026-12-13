/* STICKER DRAWER
   Dig through a messy drawer to find three stickers before time
   runs out. Each round adds more mess and a little less time.
   Switch between everyday and Christmas stickers any time. */

import { STICKERS, stickerSVG } from "./art.js";
import { shellHTML, shellController, shuffle } from "./shell.js";
import { esc } from "../ui.js";

const SET_KEY = "pinoteStickerSet";

function defaultSet() {
  try {
    const saved = localStorage.getItem(SET_KEY);
    if (saved === "everyday" || saved === "christmas") return saved;
  } catch (e) {}
  // Christmas stickers from 1 December to 6 January
  const d = new Date();
  return (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)) ? "christmas" : "everyday";
}

export function html() {
  return shellHTML({
    stats: [{ key: "score", label: "Score" }, { key: "time", label: "Time" }, { key: "round", label: "Round", start: 1 }],
    above:
      '<div class="sd-bar">' +
        '<div class="sd-find"><span class="sd-find-label">Find:</span><ul class="sd-targets" data-targets></ul></div>' +
        '<button type="button" class="sd-set" data-set aria-pressed="false"></button>' +
      "</div>",
    stageClass: "sd-stage",
    stage: '<div class="sd-drawer" data-drawer role="group" aria-label="Messy sticker drawer"></div>',
    emoji: "🍒",
    startTitle: "Sticker Drawer",
    startText: "Your sticker drawer is a mess! Find the three stickers shown above the drawer before the timer runs out.",
    hint: "<span>Click or tap a sticker to pick it up. Some are hiding under others!</span>"
  });
}

export function mount(root) {

  const ui = shellController(root, "stickers");
  const drawer = root.querySelector("[data-drawer]");
  const targetsEl = root.querySelector("[data-targets]");
  const setBtn = root.querySelector("[data-set]");

  let set = defaultSet();
  let playing = false;
  let score = 0;
  let round = 1;
  let timeLeft = 0;
  let targets = [];
  let found = {};
  let timer = null;

  function stickersInSet() {
    return STICKERS.filter(function (s) { return s.set === set; });
  }

  function paintSetButton() {
    setBtn.textContent = set === "christmas" ? "🎄 Christmas stickers" : "🍒 Everyday stickers";
    setBtn.setAttribute("aria-label", "Sticker set: " + (set === "christmas" ? "Christmas" : "everyday") + ". Click to switch.");
  }
  paintSetButton();

  setBtn.addEventListener("click", function () {
    set = set === "christmas" ? "everyday" : "christmas";
    try { localStorage.setItem(SET_KEY, set); } catch (e) {}
    paintSetButton();
    if (playing) {
      buildRound();
      ui.toast(set === "christmas" ? "Christmas stickers ✦" : "Everyday stickers ✦");
    } else {
      previewMess();
    }
  });

  function paintTargets() {
    targetsEl.innerHTML = targets.map(function (s) {
      return '<li class="sd-target' + (found[s.id] ? " is-found" : "") + '">' +
        stickerSVG(s, 30) + '<span>' + esc(s.name) + "</span>" +
        (found[s.id] ? '<span class="sd-check" aria-label="found">✓</span>' : "") +
      "</li>";
    }).join("");
  }

  // Puts stickers in the drawer: one of each target, plus lots of others
  function fill(targetList, decoyCount) {
    const decoyKinds = stickersInSet().filter(function (s) {
      return !targetList.some(function (t) { return t.id === s.id; });
    });
    const items = targetList.map(function (s) { return { s: s, target: true }; });
    for (let i = 0; i < decoyCount; i++) {
      items.push({ s: decoyKinds[i % decoyKinds.length], target: false });
    }

    const w = drawer.clientWidth || 600;
    const h = drawer.clientHeight || 360;
    const size = Math.max(42, Math.min(64, Math.round(Math.min(w, h) / 6.2)));

    drawer.innerHTML = "";
    shuffle(items).forEach(function (it) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sd-sticker";
      b.setAttribute("aria-label", it.s.name);
      b.dataset.id = it.s.id;
      if (it.target) b.dataset.target = "1";
      const s = size * (0.85 + Math.random() * 0.35);
      b.style.width = b.style.height = Math.round(s) + "px";
      b.style.left = (Math.random() * Math.max(0, w - s)).toFixed(0) + "px";
      b.style.top = (Math.random() * Math.max(0, h - s)).toFixed(0) + "px";
      b.style.setProperty("--r", (Math.random() * 70 - 35).toFixed(0) + "deg");
      b.innerHTML = stickerSVG(it.s, "100%");
      drawer.appendChild(b);
    });
  }

  function previewMess() {
    targets = [];
    targetsEl.innerHTML = "";
    fill(shuffle(stickersInSet()).slice(0, 3), 14);
    drawer.querySelectorAll(".sd-sticker").forEach(function (b) { b.tabIndex = -1; });
  }

  function buildRound() {
    targets = shuffle(stickersInSet()).slice(0, 3);
    found = {};
    paintTargets();
    fill(targets, 16 + round * 7);
    ui.say("Round " + round + ". Find the " + targets.map(function (t) { return t.name; }).join(", the ") + ".");
  }

  function tick() {
    timeLeft -= 1;
    ui.set("time", timeLeft);
    if (timeLeft <= 5 && timeLeft > 0) ui.set("time", timeLeft, true);
    if (timeLeft <= 0) end();
  }

  function start() {
    score = 0;
    round = 1;
    ui.set("score", 0);
    ui.set("round", 1);
    ui.hideOverlays();
    playing = true;
    startRound();
  }

  function startRound() {
    timeLeft = Math.max(18, 40 - (round - 1) * 4);
    ui.set("time", timeLeft);
    buildRound();
    clearInterval(timer);
    timer = setInterval(tick, 1000);
    const first = drawer.querySelector(".sd-sticker");
    if (first) first.focus({ preventScroll: true });
  }

  function end() {
    playing = false;
    clearInterval(timer);
    drawer.querySelectorAll(".sd-sticker").forEach(function (b) { b.disabled = true; });
    ui.over(score, { title: "Time’s up!", text: "You reached round " + round + ". Your score", emoji: "⏰" });
  }

  drawer.addEventListener("click", function (e) {
    const b = e.target.closest(".sd-sticker");
    if (!b || !playing) return;

    if (b.dataset.target && !found[b.dataset.id]) {
      found[b.dataset.id] = true;
      score += 10;
      ui.set("score", score, true);
      b.classList.add("is-picked");
      b.disabled = true;
      paintTargets();
      ui.say("Found the " + b.getAttribute("aria-label") + "!");

      if (Object.keys(found).length === 3) {
        clearInterval(timer);
        const bonus = timeLeft * 2;
        score += bonus;
        ui.set("score", score, true);
        ui.toast("Round " + round + " done! +" + bonus + " time bonus");
        round += 1;
        ui.set("round", round);
        setTimeout(function () { if (playing) startRound(); }, 900);
      }
    } else {
      // Digging: a wrong sticker wiggles and gets pushed to the
      // bottom of the pile, so whatever was under it shows
      bottom -= 1;
      b.style.zIndex = bottom;
      b.classList.remove("is-wrong");
      void b.offsetWidth;
      b.classList.add("is-wrong");
    }
  });

  let bottom = 0;

  ui.onStart(start);
  previewMess();

  return function destroy() {
    playing = false;
    clearInterval(timer);
    ui.destroy();
  };
}
