/* FOLDER SHUFFLE
   Pinotes slide across the desk. Sort the front one (the one
   closest to the edge) into the right folder before the notes
   pile up. Five on the pile and the game is over. Every round
   is faster, adds folders, and the notes get sillier. */

import { shellHTML, shellController, reducedMotion } from "./shell.js";
import { esc } from "../ui.js";

const FOLDERS = [
  { id: "movies", name: "Movie Night", emoji: "🎬", color: "pink", from: 1 },
  { id: "baking", name: "Baking", emoji: "🧁", color: "yellow", from: 1 },
  { id: "travel", name: "Travel", emoji: "✈️", color: "sky", from: 1 },
  { id: "garden", name: "Garden", emoji: "🌱", color: "mint", from: 3 },
  { id: "music", name: "Music", emoji: "🎧", color: "lavender", from: 5 }
];

// [text, icon, round it starts appearing]
const NOTES = {
  movies: [
    ["Movie ticket, row F", "🎟️", 1], ["Popcorn coupon", "🍿", 1], ["Watchlist for Friday", "📺", 1],
    ["Ticket to a film about a sleepy cat", "🐱", 2], ["Popcorn kernel with a tiny face", "🍿", 3],
    ["Review: 10/10, cried twice", "🥲", 4], ["Snack plan: yes", "🍫", 5]
  ],
  baking: [
    ["Scribbled cookie recipe", "🍪", 1], ["Banana bread timer", "⏲️", 1], ["Flour handprint", "🖐️", 1],
    ["Recipe: toast (advanced)", "🍞", 2], ["A cake that says “no”", "🎂", 3],
    ["Croissant, but square?", "🥐", 4], ["Muffin with a secret", "🧁", 5]
  ],
  travel: [
    ["Postcard from Paris", "💌", 1], ["Boarding pass, gate 7", "🛫", 1], ["Tiny hand-drawn map", "🗺️", 1],
    ["Postcard from the fridge", "🧊", 2], ["One-way ticket to the moon", "🌙", 3],
    ["Map to the snack drawer", "📍", 4], ["Suitcase full of socks", "🧳", 5]
  ],
  garden: [
    ["Seed packet: sunflowers", "🌻", 3], ["Watering reminder", "💧", 3],
    ["A leaf that says hi", "🍃", 4], ["Tomato with big dreams", "🍅", 5]
  ],
  music: [
    ["Mixtape tracklist", "📼", 5], ["Concert wristband", "🎫", 5],
    ["Song stuck in head: 4 hours", "🎶", 6], ["Kazoo solo, sheet music", "🎺", 6]
  ]
};

const PILE_MAX = 5;
const PER_ROUND = 8;

export function html() {
  return shellHTML({
    stats: [{ key: "score", label: "Score" }, { key: "round", label: "Round", start: 1 }, { key: "pile", label: "Pile", start: "0/5" }],
    stageClass: "fs-stage",
    stage:
      '<div class="fs-desk">' +
        '<div class="fs-lane" data-lane aria-hidden="true"></div>' +
        '<div class="fs-pile" data-pile aria-hidden="true"><span class="fs-pile-label">pile</span></div>' +
        '<p class="fs-next" data-next aria-live="polite"></p>' +
        '<div class="fs-folders" data-folders role="group" aria-label="Folders"></div>' +
      "</div>",
    emoji: "🗂️",
    startTitle: "Folder Shuffle",
    startText: "Pinotes are sliding across the desk! Sort the front note into the right folder before the pile gets too big.",
    hint: "<span>Click a folder, or press its number key <kbd>1</kbd>–<kbd>5</kbd></span><span>The glowing note is next</span>"
  });
}

export function mount(root) {

  const ui = shellController(root, "shuffle");
  const lane = root.querySelector("[data-lane]");
  const pileEl = root.querySelector("[data-pile]");
  const nextEl = root.querySelector("[data-next]");
  const foldersEl = root.querySelector("[data-folders]");
  const calm = reducedMotion();

  const ac = new AbortController();

  let state = "ready";
  let notes = [];       // { el, folder, text, x }
  let score = 0, round = 1, sortedThisRound = 0, pile = 0;
  let spawnIn = 0, raf = null, last = 0, front = null, uid = 0;

  function activeFolders() {
    return FOLDERS.filter(function (f) { return f.from <= round; });
  }

  function paintFolders() {
    foldersEl.innerHTML = activeFolders().map(function (f, i) {
      return '<button type="button" class="fs-folder c-' + f.color + '" data-folder="' + f.id + '">' +
        '<span class="fs-key" aria-hidden="true">' + (i + 1) + "</span>" +
        '<span class="fs-emoji" aria-hidden="true">' + f.emoji + "</span>" +
        '<span class="fs-name">' + esc(f.name) + "</span>" +
      "</button>";
    }).join("");
  }

  function paintPile() {
    ui.set("pile", pile + "/" + PILE_MAX, true);
    pileEl.querySelectorAll(".fs-pile-note").forEach(function (n) { n.remove(); });
    for (let i = 0; i < pile; i++) {
      const n = document.createElement("span");
      n.className = "fs-pile-note";
      n.style.setProperty("--i", i);
      n.style.setProperty("--r", ((i * 37) % 22 - 11) + "deg");
      pileEl.appendChild(n);
    }
  }

  function laneWidth() { return lane.clientWidth || 600; }

  function speed() { return 46 + (round - 1) * 12; }   // px per second

  function pickNote() {
    const folders = activeFolders();
    const f = folders[Math.floor(Math.random() * folders.length)];
    const options = NOTES[f.id].filter(function (n) { return n[2] <= round; });
    // From round 2, sillier notes show up more often
    const silly = options.filter(function (n) { return n[2] > 1; });
    const list = silly.length && Math.random() < Math.min(0.7, round * 0.15) ? silly : options;
    const n = list[Math.floor(Math.random() * list.length)];
    return { folder: f.id, text: n[0], icon: n[1] };
  }

  function spawn() {
    const n = pickNote();
    const el = document.createElement("div");
    el.className = "fs-note";
    el.style.setProperty("--tilt", (Math.random() * 8 - 4).toFixed(1) + "deg");
    el.style.setProperty("--tape", ["#D4C5E8", "#F9C6CF", "#F5E6A8", "#C5DAF0", "#C5E8D4"][uid % 5]);
    el.innerHTML = '<span class="fs-note-icon" aria-hidden="true">' + n.icon + "</span><span>" + esc(n.text) + "</span>";
    lane.appendChild(el);
    const note = { el: el, folder: n.folder, text: n.text, x: -el.offsetWidth - 10, id: uid++ };
    notes.push(note);
    place(note);
  }

  function place(n) {
    n.el.style.transform = "translateX(" + n.x.toFixed(1) + "px) rotate(var(--tilt))";
  }

  function updateFront() {
    let best = null;
    notes.forEach(function (n) { if (!best || n.x > best.x) best = n; });
    if (!best) nextEl.textContent = "";
    if (best !== front) {
      if (front) front.el.classList.remove("is-front");
      front = best;
      if (front) {
        front.el.classList.add("is-front");
        nextEl.textContent = "Next: " + front.text;
      } else {
        nextEl.textContent = "";
      }
    }
  }

  function toPile(n) {
    notes.splice(notes.indexOf(n), 1);
    n.el.classList.add("is-piled");
    setTimeout(function () { n.el.remove(); }, calm ? 0 : 350);
    pile += 1;
    paintPile();
    ui.shake();
    if (front === n) front = null;
    updateFront();
    if (pile >= PILE_MAX) end();
  }

  function sort(folderId) {
    if (state !== "playing" || !front) return;
    const n = front;
    const folderBtn = foldersEl.querySelector('[data-folder="' + folderId + '"]');
    if (n.folder === folderId) {
      notes.splice(notes.indexOf(n), 1);
      front = null;
      score += 10 + (round - 1) * 2;
      ui.set("score", score, true);
      n.el.classList.add("is-sorted");
      if (folderBtn) {
        folderBtn.classList.remove("is-happy");
        void folderBtn.offsetWidth;
        folderBtn.classList.add("is-happy");
      }
      setTimeout(function () { n.el.remove(); }, calm ? 0 : 300);
      sortedThisRound += 1;
      updateFront();
      if (sortedThisRound >= PER_ROUND) nextRound();
    } else {
      const right = FOLDERS.find(function (f) { return f.id === n.folder; });
      ui.toast("Oops! That one goes in " + right.name);
      ui.say("Wrong folder. It belonged in " + right.name + ".");
      toPile(n);
    }
  }

  function nextRound() {
    round += 1;
    sortedThisRound = 0;
    ui.set("round", round, true);
    const before = foldersEl.children.length;
    paintFolders();
    const added = foldersEl.children.length > before;
    ui.toast("Round " + round + "! " + (added ? "A new folder appeared ✦" : "A little faster now"));
    ui.say("Round " + round + ".");
  }

  function loop(now) {
    if (state !== "playing") return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    spawnIn -= dt;
    // A new note waits until the last one has moved out of the way
    const roomy = notes.every(function (n) { return n.x > 24; });
    if (spawnIn <= 0 && roomy) {
      spawn();
      spawnIn = Math.max(1.1, 3.2 - round * 0.3) * (0.8 + Math.random() * 0.4);
    }

    const edge = laneWidth();
    const v = speed();
    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      n.x += v * dt;
      place(n);
      if (n.x + n.el.offsetWidth * 0.6 > edge) {
        toPile(n);
        if (state !== "playing") return;
      }
    }
    updateFront();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    notes.forEach(function (n) { n.el.remove(); });
    notes = []; front = null;
    score = 0; round = 1; sortedThisRound = 0; pile = 0; spawnIn = 0.2;
    ui.set("score", 0); ui.set("round", 1);
    paintPile(); paintFolders();
    ui.hideOverlays();
    state = "playing";
    const first = foldersEl.querySelector("button");
    if (first) first.focus({ preventScroll: true });
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function end() {
    state = "over";
    cancelAnimationFrame(raf);
    nextEl.textContent = "";
    ui.over(score, { title: "The pile toppled!", text: "You made it to round " + round + ". Your score", emoji: "🗂️" });
  }

  function pause() {
    if (state !== "playing") return;
    state = "paused";
    cancelAnimationFrame(raf);
    ui.toast("Paused: click a folder to keep going");
  }

  function resume() {
    if (state !== "paused") return;
    state = "playing";
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  foldersEl.addEventListener("click", function (e) {
    const b = e.target.closest("[data-folder]");
    if (!b) return;
    if (state === "paused") { resume(); return; }
    sort(b.dataset.folder);
  }, { signal: ac.signal });

  window.addEventListener("keydown", function (e) {
    if (!root.isConnected || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") { pause(); return; }
    const i = parseInt(e.key, 10);
    if (i >= 1 && i <= 5) {
      const f = activeFolders()[i - 1];
      if (!f) return;
      e.preventDefault();
      if (state === "paused") resume();
      sort(f.id);
    }
  }, { signal: ac.signal });

  window.addEventListener("blur", pause, { signal: ac.signal });
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); }, { signal: ac.signal });

  ui.onStart(start);
  paintFolders();

  return function destroy() {
    state = "over";
    cancelAnimationFrame(raf);
    ac.abort();
    ui.destroy();
  };
}
