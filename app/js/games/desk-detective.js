/* DESK DETECTIVE
   A pinote has gone missing on a tiny bedroom desk. Click around
   (look under the mug, open the drawer, flip the photo...) and a
   handwritten clue leads you to the next hiding spot. Fewer wrong
   guesses and a quicker find give more points. */

import { shellHTML, shellController, shuffle } from "./shell.js";
import { esc } from "../ui.js";

const INK = "#4A2C12";

const SPOTS = {
  lamp: {
    look: "Look under the lamp",
    clues: ["Look under the thing that glows at night.", "It’s bright on top, but its base keeps secrets."],
    empty: ["Just a little dust bunny.", "Warm, but empty."]
  },
  books: {
    look: "Look between the books",
    clues: ["Check between the stories you’ve already read.", "A stack of pages is hiding something."],
    empty: ["Only a bookmark from 2019.", "Some very pressed flowers. No pinote."]
  },
  photo: {
    look: "Flip over the photo",
    clues: ["Smile! Then look behind the memory.", "Flip over the picture of that sunny day."],
    empty: ["The back just says “summer!!”", "Nothing but a price sticker."]
  },
  mug: {
    look: "Look under the mug",
    clues: ["Peek under something you sip cocoa from.", "It’s warm in the morning and cold by noon."],
    empty: ["Just a ring of old cocoa.", "A tiny marshmallow. Cute, but no pinote."]
  },
  plant: {
    look: "Look behind the plant",
    clues: ["It drinks water but never says thank you.", "Check where something green is growing."],
    empty: ["A very happy worm says hi.", "Only soil and good vibes."]
  },
  pencils: {
    look: "Look in the pencil cup",
    clues: ["Ask the pencils. They know everything.", "Something sharp is keeping a secret."],
    empty: ["Pencil shavings everywhere.", "A pen that doesn’t work. Classic."]
  },
  notebook: {
    look: "Open the notebook",
    clues: ["Lift the cover where to-do lists are born.", "Check the pages with doodles in the margins."],
    empty: ["A to-do list: “find pinote”. Helpful.", "Just a doodle of a cat."]
  },
  drawer: {
    look: "Open the drawer",
    clues: ["Pull the little brass knob.", "Things that get ‘put away for later’ live here."],
    empty: ["Rubber bands and one lonely button.", "Stickers! But no pinote."]
  }
};

const FOUND_NOTES = [
  "You found me! I was just napping ✦",
  "Thank you, detective! Cocoa is on me.",
  "Found! Pinotes don’t like being lost.",
  "Case closed. You’re very good at this.",
  "Hi! I was hiding from the to-do list."
];

function scene() {
  const spot = function (id, inner) {
    return '<g class="dd-spot" data-spot="' + id + '" tabindex="0" role="button" aria-label="' + esc(SPOTS[id].look) + '">' +
      '<g class="dd-lift">' + inner + "</g></g>";
  };
  return '<svg class="dd-scene" viewBox="0 0 600 400" role="group" aria-label="A tiny bedroom desk">' +
    // wall, window and shelf
    '<rect width="600" height="236" fill="#F6ECF3"/>' +
    '<g opacity=".5" fill="#E7D2E3">' + Array.from({ length: 40 }, function (_, i) {
      return '<circle cx="' + (15 + (i % 10) * 62) + '" cy="' + (18 + Math.floor(i / 10) * 52) + '" r="2"/>';
    }).join("") + "</g>" +
    '<rect x="430" y="26" width="130" height="96" rx="6" fill="#DCEBF7" stroke="#C4A882" stroke-width="6"/>' +
    '<path d="M495 26 V122 M430 74 H560" stroke="#C4A882" stroke-width="4"/>' +
    '<circle cx="530" cy="50" r="10" fill="#FFF3C4"/>' +
    '<path d="M70 70 q10 -14 20 0 q10 -14 20 0" stroke="#D4C5E8" stroke-width="3" fill="none"/>' +
    '<text x="70" y="106" font-family="Sofia, cursive" font-size="22" fill="#B79BD6">cozy corner</text>' +
    // desk
    '<rect x="0" y="232" width="600" height="34" fill="#D8B48A"/>' +
    '<rect x="0" y="262" width="600" height="138" fill="#C99D6E"/>' +
    '<rect x="0" y="262" width="600" height="6" fill="#B88A5C"/>' +
    spot("drawer",
      '<rect x="210" y="292" width="180" height="76" rx="8" fill="#D8B48A" stroke="#A47E54" stroke-width="3"/>' +
      '<rect x="285" y="322" width="30" height="10" rx="5" fill="#E2BE5A" stroke="#B88A1E" stroke-width="2"/>') +
    // lamp
    spot("lamp",
      '<ellipse cx="80" cy="234" rx="34" ry="7" fill="#8E6FC0"/>' +
      '<path d="M80 232 L80 170 L100 140" stroke="#8E6FC0" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M78 128 L122 120 L134 156 L92 166 Z" fill="#F5E6A8" stroke="#D9C26A" stroke-width="2"/>') +
    // books
    spot("books",
      '<rect x="130" y="210" width="78" height="22" rx="3" fill="#F9C6CF" stroke="#D99AAA" stroke-width="2"/>' +
      '<rect x="136" y="190" width="70" height="20" rx="3" fill="#C5DAF0" stroke="#93B3D6" stroke-width="2"/>' +
      '<rect x="128" y="172" width="74" height="18" rx="3" fill="#C5E8D4" stroke="#8EC6A6" stroke-width="2"/>' +
      '<path d="M140 221 H196 M146 200 H194" stroke="#fff" stroke-width="2"/>') +
    // photo frame
    spot("photo",
      '<g transform="rotate(-6 262 196)">' +
        '<rect x="228" y="160" width="68" height="74" rx="4" fill="#fff" stroke="#C4A882" stroke-width="5"/>' +
        '<rect x="237" y="169" width="50" height="44" fill="#FCE3B0"/>' +
        '<circle cx="273" cy="180" r="6" fill="#F5C842"/>' +
        '<path d="M237 213 L252 192 L262 203 L270 196 L287 213 Z" fill="#9BCFA9"/>' +
      "</g>") +
    // mug
    spot("mug",
      '<path d="M318 192 h40 v34 q0 8 -8 8 h-24 q-8 0 -8 -8 z" fill="#F9C6CF" stroke="#D99AAA" stroke-width="2.5"/>' +
      '<path d="M358 200 q14 0 14 12 q0 12 -14 12" stroke="#D99AAA" stroke-width="5" fill="none"/>' +
      '<path d="M330 214 l4 -4 4 4 4 -4" stroke="#fff" stroke-width="2" fill="none"/>' +
      '<path d="M330 184 q-5 -8 0 -16 M342 184 q5 -8 0 -16" stroke="#D5C8C0" stroke-width="2.5" fill="none" stroke-linecap="round"/>') +
    // plant
    spot("plant",
      '<path d="M392 200 h48 l-6 34 h-36 z" fill="#F5D4B8" stroke="#D9A97E" stroke-width="2.5"/>' +
      '<path d="M416 200 q-26 -10 -24 -40 q20 8 24 40 M416 200 q22 -14 28 -44 q-26 10 -28 44 M416 200 q0 -30 4 -56 q8 26 -4 56" fill="#7BC47F" stroke="#4E9A62" stroke-width="2"/>') +
    // pencil cup
    spot("pencils",
      '<rect x="460" y="190" width="34" height="44" rx="5" fill="#D4C5E8" stroke="#A88BCC" stroke-width="2.5"/>' +
      '<path d="M468 190 L464 150 M478 190 L480 144 M488 190 L496 156" stroke="#F5D27A" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M464 150 l-1 -6 M480 144 l0 -6 M496 156 l2 -6" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>') +
    // notebook
    spot("notebook",
      '<g transform="rotate(5 550 228)">' +
        '<rect x="510" y="214" width="80" height="20" rx="3" fill="#fff" stroke="#E0D6C8" stroke-width="2"/>' +
        '<rect x="508" y="206" width="84" height="14" rx="3" fill="#A88BCC" stroke="#8E6FC0" stroke-width="2"/>' +
        '<circle cx="550" cy="213" r="3" fill="#F5D27A"/>' +
      "</g>") +
    // where the found pinote appears
    '<g class="dd-found" data-found transform="translate(300 160)"><g class="dd-found-inner">' +
      '<rect x="-118" y="-46" width="236" height="92" rx="6" fill="#F5EDD6" stroke="#C4A882" stroke-width="2"/>' +
      '<rect x="-24" y="-54" width="48" height="14" fill="#D4C5E8" opacity=".9"/>' +
      '<path d="M-118 -14 H118 M-118 14 H118" stroke="#E6D6B6"/><path d="M-96 -46 V46" stroke="#E7A7A7"/>' +
      '<text x="10" y="-20" text-anchor="middle" font-family="Sofia, cursive" font-size="20" fill="' + INK + '">Found it!</text>' +
      '<text x="10" y="8" text-anchor="middle" font-family="Georgia, serif" font-size="11.5" fill="' + INK + '" data-found-text></text>' +
    "</g></g>" +
  "</svg>";
}

export function html() {
  return shellHTML({
    stats: [{ key: "score", label: "Score" }, { key: "case", label: "Case", start: 1 }, { key: "time", label: "Time" }],
    above:
      '<div class="dd-clue" data-clue-card>' +
        '<span class="dd-clue-step" data-clue-step>Clue</span>' +
        '<p class="dd-clue-text" data-clue>Somewhere on this desk, a pinote is hiding…</p>' +
        '<p class="dd-look" data-look aria-live="polite"></p>' +
      "</div>",
    stageClass: "dd-stage",
    stage: scene(),
    emoji: "🔍",
    startTitle: "Desk Detective",
    startText: "A pinote has gone missing! Read the handwritten clue and click around the desk to follow it. Each clue leads to the next hiding spot.",
    hint: "<span>Click or tap things on the desk, or use <kbd>Tab</kbd> and <kbd>Enter</kbd></span><span>Fewer wrong guesses = more points</span>"
  });
}

export function mount(root) {

  const ui = shellController(root, "detective");
  const clueEl = root.querySelector("[data-clue]");
  const stepEl = root.querySelector("[data-clue-step]");
  const lookEl = root.querySelector("[data-look]");
  const foundEl = root.querySelector("[data-found]");
  const foundText = root.querySelector("[data-found-text]");
  const ac = new AbortController();

  let state = "ready";     // ready | playing | solved
  let total = 0, caseNo = 1, chain = [], step = 0, wrong = 0, seconds = 0, timer = null;

  function chainLength() { return Math.min(5, 2 + caseNo); }   // 3, 4, 5 clues

  function clueFor(spotId) {
    const c = SPOTS[spotId].clues;
    return c[Math.floor(Math.random() * c.length)];
  }

  function showClue() {
    stepEl.textContent = "Clue " + (step + 1) + " of " + chain.length;
    clueEl.textContent = "“" + clueFor(chain[step]) + "”";
    const card = root.querySelector("[data-clue-card]");
    card.classList.remove("is-new");
    void card.offsetWidth;
    card.classList.add("is-new");
    ui.say("New clue: " + clueEl.textContent);
  }

  function resetSpots() {
    root.querySelectorAll(".dd-spot").forEach(function (s) { s.classList.remove("is-checked", "is-open", "is-wiggle"); });
    foundEl.classList.remove("is-shown");
  }

  function newCase() {
    resetSpots();
    chain = shuffle(Object.keys(SPOTS)).slice(0, chainLength());
    step = 0; wrong = 0; seconds = 0;
    ui.set("case", caseNo);
    ui.set("time", "0s");
    lookEl.textContent = "";
    state = "playing";
    showClue();
    clearInterval(timer);
    timer = setInterval(function () { seconds += 1; ui.set("time", seconds + "s"); }, 1000);
    ui.hideOverlays();
    const first = root.querySelector(".dd-spot");
    if (first) first.focus({ preventScroll: true });
  }

  function start() {
    if (state === "solved") {
      caseNo += 1;
      newCase();
      return;
    }
    total = 0; caseNo = 1;
    ui.set("score", 0);
    newCase();
  }

  function look(spotEl) {
    if (state !== "playing") return;
    const id = spotEl.dataset.spot;

    if (id === chain[step]) {
      spotEl.classList.add("is-open");
      step += 1;
      if (step < chain.length) {
        lookEl.textContent = SPOTS[id].look.replace("Look", "You looked").replace("Open", "You opened").replace("Flip over", "You flipped over") + "… and found a clue!";
        showClue();
      } else {
        solved();
      }
    } else {
      wrong += 1;
      const e = SPOTS[id].empty;
      lookEl.textContent = e[Math.floor(Math.random() * e.length)];
      spotEl.classList.remove("is-wiggle");
      void spotEl.getBoundingClientRect();
      spotEl.classList.add("is-wiggle");
    }
  }

  function solved() {
    state = "solved";
    clearInterval(timer);
    const points = Math.max(20, 100 + (chain.length - 3) * 30 - wrong * 10 - Math.floor(seconds / 3));
    total += points;
    ui.set("score", total, true);
    foundText.textContent = FOUND_NOTES[Math.floor(Math.random() * FOUND_NOTES.length)];
    foundEl.classList.add("is-shown");
    stepEl.textContent = "Case " + caseNo + " solved";
    clueEl.textContent = "“The missing pinote is back where it belongs.”";
    lookEl.textContent = "+" + points + " points" + (wrong ? " (" + wrong + " wrong " + (wrong === 1 ? "guess" : "guesses") + ")" : " (no wrong guesses!)");
    setTimeout(function () {
      if (state !== "solved") return;
      ui.over(total, {
        title: "Case solved!",
        text: "Found in " + seconds + "s with " + wrong + " wrong " + (wrong === 1 ? "guess" : "guesses") + ". Total score",
        emoji: "🔍",
        button: "Next case"
      });
    }, 1500);
  }

  root.addEventListener("click", function (e) {
    const s = e.target.closest(".dd-spot");
    if (s) look(s);
  }, { signal: ac.signal });

  root.addEventListener("keydown", function (e) {
    const s = e.target.closest && e.target.closest(".dd-spot");
    if (s && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      look(s);
    }
  }, { signal: ac.signal });

  ui.onStart(start);

  return function destroy() {
    state = "ready";
    clearInterval(timer);
    ac.abort();
    ui.destroy();
  };
}
