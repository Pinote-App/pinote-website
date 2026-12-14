/* SCREEN PET
   A little friend who now and then peeks out from behind one of
   the folders on screen. Click it and it leaves you a tiny doodle
   or a one-line note. Choose your pet (or no pet) in Settings.
   It never shows during games or while a pop-up is open.
   The choice is saved in this browser. */

const STORAGE_KEY = "pinotePet";
export const DEFAULT_PET = "reindeer";

const INK = "#4A2C12";
const EYES = function (y) {
  return '<circle cx="26" cy="' + y + '" r="2" fill="' + INK + '"/><circle cx="38" cy="' + y + '" r="2" fill="' + INK + '"/>' +
    '<circle cx="26.7" cy="' + (y - 0.7) + '" r=".7" fill="#fff"/><circle cx="38.7" cy="' + (y - 0.7) + '" r=".7" fill="#fff"/>';
};
const CHEEKS = function (y) {
  return '<ellipse cx="21" cy="' + y + '" rx="3.2" ry="2" fill="#F7A8C0" opacity=".75"/><ellipse cx="43" cy="' + y + '" rx="3.2" ry="2" fill="#F7A8C0" opacity=".75"/>';
};

// Each pet is drawn in a 64×64 box: head on top, paws at the bottom
// (the paws hold on to the top edge of the folder). The right paw
// is its own group (pet-paw-r) so it can wave on profiles.
export const PETS = [
  {
    id: "reindeer", name: "Reindeer",
    line: "I practiced flying all day. You should rest a bit too!",
    svg:
      '<path d="M23 24 L17 7 M19 13 L11 11 M41 24 L47 7 M45 13 L53 11" stroke="#9B6A43" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="15" cy="30" rx="7" ry="4" fill="#B98352" transform="rotate(-25 15 30)"/><ellipse cx="49" cy="30" rx="7" ry="4" fill="#B98352" transform="rotate(25 49 30)"/>' +
      '<ellipse cx="32" cy="38" rx="15" ry="16" fill="#C98A55"/>' +
      '<ellipse cx="32" cy="47" rx="9" ry="7" fill="#E8C59E"/>' +
      EYES(34) + '<circle cx="32" cy="43" r="4.2" fill="#E0404F"/><circle cx="30.6" cy="41.6" r="1.2" fill="#fff" opacity=".8"/>' +
      '<path d="M29 50 q3 2.5 6 0" stroke="' + INK + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '<g class="pet-paw-l"><ellipse cx="17" cy="59" rx="7" ry="4.5" fill="#8A5A35"/></g><g class="pet-paw-r"><ellipse cx="47" cy="59" rx="7" ry="4.5" fill="#8A5A35"/></g>'
  },
  {
    id: "santa", name: "Santa",
    line: "Ho ho ho! You’re on the nice list this year.",
    svg:
      '<circle cx="32" cy="38" r="14.5" fill="#F6D2B8"/>' +
      '<path d="M15 27 Q20 4 44 8 Q53 12 50 27 Z" fill="#E0404F"/>' +
      '<circle cx="50" cy="10" r="4.5" fill="#fff" stroke="#E8DCD0"/>' +
      '<rect x="13" y="23" width="38" height="8" rx="4" fill="#fff" stroke="#E8DCD0"/>' +
      EYES(36) + CHEEKS(41) +
      '<path d="M17 40 Q19 61 32 62 Q45 61 47 40 Q40 49 32 48 Q24 49 17 40Z" fill="#fff" stroke="#E8DCD0"/>' +
      '<circle cx="32" cy="41.5" r="2.4" fill="#F2A99A"/>' +
      '<path d="M25 45.5 q7 -5 7 -1 q0 -4 7 1 q-7 3 -14 0z" fill="#fff" stroke="#E8DCD0"/>' +
      '<g class="pet-paw-l"><ellipse cx="13" cy="58" rx="7" ry="5" fill="#E0404F"/></g><g class="pet-paw-r"><ellipse cx="51" cy="58" rx="7" ry="5" fill="#E0404F"/></g>'
  },
  {
    id: "snowman", name: "Snowman",
    line: "Stay cozy! I’ll stay chilly for both of us.",
    svg:
      '<circle cx="32" cy="38" r="16" fill="#fff" stroke="#D5E3F1" stroke-width="1.6"/>' +
      '<rect x="20" y="10" width="24" height="14" rx="2" fill="#3B3B44"/><rect x="15" y="22" width="34" height="5" rx="2.5" fill="#3B3B44"/>' +
      '<rect x="20" y="18" width="24" height="4" fill="#E0404F"/>' +
      '<circle cx="26" cy="35" r="2.2" fill="#3B3B44"/><circle cx="38" cy="35" r="2.2" fill="#3B3B44"/>' +
      '<path d="M32 39 L42 41 L32 43 Z" fill="#F0913A"/>' + CHEEKS(42) +
      '<g fill="#3B3B44"><circle cx="27" cy="47" r="1"/><circle cx="30" cy="48.5" r="1"/><circle cx="34" cy="48.5" r="1"/><circle cx="37" cy="47" r="1"/></g>' +
      '<path d="M16 52 Q32 60 48 52 L48 57 Q32 64 16 57 Z" fill="#6DB475"/>' +
      '<g class="pet-paw-l"><ellipse cx="13" cy="59" rx="6.5" ry="4.5" fill="#E0404F"/></g><g class="pet-paw-r"><ellipse cx="51" cy="59" rx="6.5" ry="4.5" fill="#E0404F"/></g>'
  },
  {
    id: "penguin", name: "Penguin",
    line: "Sliding by to say hi! Don’t forget your earmuffs.",
    svg:
      '<ellipse cx="32" cy="38" rx="16" ry="17" fill="#2F3440"/>' +
      '<path d="M32 30 Q24 24 21 32 Q19 44 32 52 Q45 44 43 32 Q40 24 32 30Z" fill="#fff"/>' +
      EYES(36) + CHEEKS(42) +
      '<path d="M28.5 41 L35.5 41 L32 45.5 Z" fill="#F0913A"/>' +
      '<path d="M14 34 Q16 14 32 14 Q48 14 50 34" stroke="#F7A8C0" stroke-width="3" fill="none"/>' +
      '<circle cx="14.5" cy="36" r="6" fill="#F9C6CF" stroke="#F28CA8"/><circle cx="49.5" cy="36" r="6" fill="#F9C6CF" stroke="#F28CA8"/>' +
      '<g class="pet-paw-l"><ellipse cx="15" cy="59" rx="7" ry="4.5" fill="#2F3440"/></g><g class="pet-paw-r"><ellipse cx="49" cy="59" rx="7" ry="4.5" fill="#2F3440"/></g>'
  },
  {
    id: "cat", name: "Sleepy cat",
    line: "I took a nap in your folder. It was perfect.",
    svg:
      '<path d="M16 32 L17 13 L28 23 Z M48 32 L47 13 L36 23 Z" fill="#F5C28E"/>' +
      '<path d="M19 27 L19.5 18 L25 23 Z M45 27 L44.5 18 L39 23 Z" fill="#F7A8C0"/>' +
      '<ellipse cx="32" cy="39" rx="17" ry="15" fill="#F5C28E"/>' +
      '<path d="M28 26 q4 3 8 0 M30 30 h4" stroke="#E3A167" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M23 37 q3 2.5 6 0 M35 37 q3 2.5 6 0" stroke="' + INK + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      CHEEKS(43) +
      '<path d="M30.5 42 l1.5 1.5 1.5-1.5" stroke="' + INK + '" stroke-width="1.4" fill="none"/>' +
      '<path d="M13 42 h7 M13 45 l7 -1 M51 42 h-7 M51 45 l-7 -1" stroke="#C98A55" stroke-width="1"/>' +
      '<text x="48" y="14" font-family="Georgia" font-size="10" font-weight="700" fill="#8E6FC0">z</text>' +
      '<g class="pet-paw-l"><ellipse cx="17" cy="58" rx="7.5" ry="5" fill="#F5C28E"/><path d="M15 56 v3 M19 56 v3" stroke="#E3A167" stroke-width="1"/></g>' +
      '<g class="pet-paw-r"><ellipse cx="47" cy="58" rx="7.5" ry="5" fill="#F5C28E"/><path d="M45 56 v3 M49 56 v3" stroke="#E3A167" stroke-width="1"/></g>'
  },
  {
    id: "bunny", name: "Bunny",
    line: "Hop hop! Here’s a little cheer for you.",
    svg:
      '<ellipse cx="24" cy="14" rx="5.5" ry="14" fill="#fff" stroke="#EADCE3" transform="rotate(-8 24 14)"/>' +
      '<ellipse cx="40" cy="14" rx="5.5" ry="14" fill="#fff" stroke="#EADCE3" transform="rotate(8 40 14)"/>' +
      '<ellipse cx="24" cy="15" rx="2.6" ry="10" fill="#F9C6CF" transform="rotate(-8 24 15)"/>' +
      '<ellipse cx="40" cy="15" rx="2.6" ry="10" fill="#F9C6CF" transform="rotate(8 40 15)"/>' +
      '<circle cx="32" cy="40" r="15.5" fill="#fff" stroke="#EADCE3" stroke-width="1.4"/>' +
      EYES(38) + CHEEKS(44) +
      '<path d="M30 43 h4 l-2 2.2 z" fill="#F28CA8"/>' +
      '<path d="M32 45 v2 M32 47 q-2 2 -4 1 M32 47 q2 2 4 1" stroke="' + INK + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      '<g class="pet-paw-l"><ellipse cx="17" cy="59" rx="7" ry="4.8" fill="#fff" stroke="#EADCE3"/></g><g class="pet-paw-r"><ellipse cx="47" cy="59" rx="7" ry="4.8" fill="#fff" stroke="#EADCE3"/></g>'
  }
];

const NOTES = [
  "You’re doing lovely today ✦",
  "Drink some water, little bean.",
  "Tiny steps still count.",
  "Your ideas are safe with me.",
  "Have you stretched today?",
  "Don’t forget to take a little break.",
  "Proud of you, just saying.",
  "Wishing you a warm cup of cocoa.",
  "This folder looks so cozy.",
  "Saving a spot for your next big idea."
];

// Tiny ink doodles (48×48)
const DOODLES = [
  { name: "a heart", svg: '<path d="M24 40 C10 30 6 22 8 15 C10 8 20 7 24 15 C28 7 38 8 40 15 C42 22 38 30 24 40Z"/>' },
  { name: "a star", svg: '<path d="M24 6 L29 18 L42 19 L32 27 L35 40 L24 33 L13 40 L16 27 L6 19 L19 18 Z"/>' },
  { name: "a flower", svg: '<circle cx="24" cy="20" r="4"/><path d="M24 16 q-6 -10 0 -12 q6 2 0 12 M28 20 q10 -6 12 0 q-2 6 -12 0 M24 24 q6 10 0 12 q-6 -2 0 -12 M20 20 q-10 6 -12 0 q2 -6 12 0 M24 36 v8 M24 40 q6 -4 8 -1"/>' },
  { name: "a snowflake", svg: '<path d="M24 5 v38 M8 14 l32 20 M8 34 l32 -20 M20 8 l4 4 4 -4 M20 40 l4 -4 4 4"/>' },
  { name: "a smiley cloud", svg: '<path d="M12 34 a7 7 0 0 1 -1 -14 a9 9 0 0 1 17 -5 a8 8 0 0 1 9 19 Z"/><path d="M19 26 h.1 M29 26 h.1 M21 30 q3 3 6 0"/>' },
  { name: "a tiny folder", svg: '<path d="M7 16 v-4 h12 l3 4 h19 v22 h-34 Z"/><path d="M7 20 h34"/><path d="M19 29 q5 4 10 0"/>' }
];

export function petSVG(pet, size) {
  return '<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" aria-hidden="true" focusable="false">' + pet.svg + "</svg>";
}

export function getPet() {
  let id = null;
  try { id = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  if (id === "none") return "none";
  return PETS.some(function (p) { return p.id === id; }) ? id : DEFAULT_PET;
}

export function setPet(id) {
  try { localStorage.setItem(STORAGE_KEY, id); } catch (e) {}
  hide(true);
  closeNote();
}


/* ---------- Peeking ---------- */

let peekEl = null;      // the little window the pet slides up in
let noteEl = null;      // the doodle / note it leaves
let hideTimer = null;
let nextTimer = null;
let started = false;

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function reduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function allowedNow() {
  if (getPet() === "none") return false;
  if (document.hidden) return false;
  if (/^#\/(games|tutorial)/.test(location.hash)) return false;
  if (document.querySelector("#modal-root .modal")) return false;
  if (noteEl) return false;
  return true;
}

// Finds a folder that's fully on screen, with room above it
function pickSpot() {
  const top = (document.querySelector(".topbar") || { getBoundingClientRect: function () { return { bottom: 0 }; } }).getBoundingClientRect().bottom;
  const tabbar = document.querySelector(".tabbar");
  const tabTop = tabbar && tabbar.offsetParent !== null ? tabbar.getBoundingClientRect().top : window.innerHeight;

  const cards = Array.from(document.querySelectorAll("#view .fcard, #view .game-preview")).filter(function (el) {
    const r = el.getBoundingClientRect();
    return r.width > 80 && r.top > top + 64 && r.top < tabTop - 40 && r.left >= 0 && r.right <= window.innerWidth;
  });

  if (cards.length) {
    const r = cards[Math.floor(Math.random() * cards.length)].getBoundingClientRect();
    return { x: r.left + r.width * (0.35 + Math.random() * 0.3), y: r.top + 7 };
  }
  // No folder on screen: peek up from the bottom edge (above the tab bar on phones)
  return { x: window.innerWidth * (0.55 + Math.random() * 0.3), y: tabTop + 7 };
}

function show() {
  if (!allowedNow() || peekEl) return;
  const pet = PETS.find(function (p) { return p.id === getPet(); });
  if (!pet) return;

  const spot = pickSpot();
  const size = 64;

  peekEl = document.createElement("div");
  peekEl.className = "pet-peek" + (reduced() ? " is-calm" : "");
  peekEl.style.left = Math.round(Math.min(window.innerWidth - size - 6, Math.max(6, spot.x - size / 2))) + "px";
  peekEl.style.top = Math.round(spot.y - size) + "px";
  peekEl.innerHTML =
    '<button type="button" class="pet-btn" aria-label="' + esc(pet.name) + ' is peeking out. Click for a little surprise">' +
      petSVG(pet, size) +
    "</button>";
  document.body.appendChild(peekEl);

  requestAnimationFrame(function () {
    requestAnimationFrame(function () { if (peekEl) peekEl.classList.add("is-up"); });
  });

  const btn = peekEl.querySelector("button");
  btn.addEventListener("click", function () { leaveNote(pet); });
  // Stays while you hover or focus it
  peekEl.addEventListener("pointerenter", function () { clearTimeout(hideTimer); });
  peekEl.addEventListener("pointerleave", function () { scheduleHide(2500); });
  btn.addEventListener("focus", function () { clearTimeout(hideTimer); });
  btn.addEventListener("blur", function () { scheduleHide(2500); });

  scheduleHide(8000);
}

function scheduleHide(ms) {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(function () { hide(false); }, ms);
}

function hide(now) {
  clearTimeout(hideTimer);
  if (!peekEl) return;
  const el = peekEl;
  peekEl = null;
  el.classList.remove("is-up");
  setTimeout(function () { el.remove(); }, now || reduced() ? 0 : 500);
}

function leaveNote(pet) {
  const rect = peekEl ? peekEl.getBoundingClientRect() : null;
  if (peekEl) peekEl.classList.add("is-happy");
  closeNote();

  const doodle = Math.random() < 0.5;
  const d = DOODLES[Math.floor(Math.random() * DOODLES.length)];
  const line = Math.random() < 0.35 ? pet.line : NOTES[Math.floor(Math.random() * NOTES.length)];

  noteEl = document.createElement("div");
  noteEl.className = "pet-note";
  noteEl.setAttribute("role", "status");
  noteEl.innerHTML =
    '<button type="button" class="pet-note-close" aria-label="Close note">×</button>' +
    (doodle
      ? '<svg class="pet-doodle" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + d.svg + "</svg>" +
        '<p class="pet-note-text">I drew you ' + esc(d.name) + "!</p>"
      : '<p class="pet-note-text">' + esc(line) + "</p>") +
    '<p class="pet-note-sign">— ' + esc(pet.name) + "</p>";
  document.body.appendChild(noteEl);

  // Place the note next to the pet, inside the screen
  const w = noteEl.offsetWidth, h = noteEl.offsetHeight;
  let left = rect ? rect.left + rect.width / 2 - w / 2 : window.innerWidth / 2 - w / 2;
  let top = rect ? rect.top - h - 8 : window.innerHeight / 2 - h / 2;
  if (top < 70) top = rect ? rect.bottom + 8 : 70;
  left = Math.max(10, Math.min(window.innerWidth - w - 10, left));
  noteEl.style.left = Math.round(left) + "px";
  noteEl.style.top = Math.round(top) + "px";

  noteEl.querySelector(".pet-note-close").addEventListener("click", closeNote);
  noteEl.querySelector(".pet-note-close").focus({ preventScroll: true });
  noteEl.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNote(); });

  scheduleHide(1200);
  setTimeout(function () { if (noteEl && !noteEl.matches(":hover, :focus-within")) closeNote(); }, 9000);
}

function closeNote() {
  if (!noteEl) return;
  noteEl.remove();
  noteEl = null;
}

function scheduleNext(min, max) {
  clearTimeout(nextTimer);
  nextTimer = setTimeout(function () {
    show();
    scheduleNext(60000, 120000);
  }, min + Math.random() * (max - min));
}

// Called once when the app starts
export function startPet() {
  if (started) return;
  started = true;
  scheduleNext(25000, 45000);
  // Leaving a page or scrolling tucks the pet away
  window.addEventListener("hashchange", function () { hide(true); closeNote(); });
  window.addEventListener("scroll", function () { hide(false); }, { passive: true });
}

// "Say hi now" in Settings
export function peekNow() {
  hide(true);
  closeNote();
  setTimeout(show, 50);
}


/* ---------- Pet in the profile banner ----------
   Sits just right of the username. Waves hello, breathes a little,
   and now and then walks back and forth in its own small strip
   (so it never covers the name or the buttons). Owners and
   visitors see the same pet. */

// whose: "Your" or "@emma’s" (read out by screen readers)
export function bannerPetHTML(petId, whose) {
  const pet = PETS.find(function (p) { return p.id === petId; });
  if (!pet) return "";
  return '<span class="banner-pet' + (reduced() ? " is-calm" : "") + '" data-banner-pet>' +
    '<span class="banner-pet-walker" role="img" aria-label="' + esc(whose + " pet: " + pet.name) + '">' +
      '<span class="banner-pet-body">' + petSVG(pet, 44) + "</span>" +
    "</span>" +
  "</span>";
}

// Starts the wave and the little walks. Returns a stop function.
export function mountBannerPet(root) {
  const el = root && root.querySelector("[data-banner-pet]");
  if (!el) return function () {};
  const walker = el.querySelector(".banner-pet-walker");
  let timers = [];
  let x = 0;

  const later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };

  const wave = function () {
    el.classList.remove("is-waving");
    void el.offsetWidth;            // restart the animation
    el.classList.add("is-waving");
    later(1700, function () { el.classList.remove("is-waving"); });
  };

  wave();
  if (reduced()) return function () { timers.forEach(clearTimeout); };

  const walk = function () {
    const room = Math.max(0, el.clientWidth - walker.offsetWidth);
    let target = Math.round(Math.random() * room);
    if (Math.abs(target - x) < room / 3) target = x < room / 2 ? room : 0;
    el.classList.toggle("faces-left", target < x);
    el.classList.add("is-walking");
    walker.style.transform = "translateX(" + target + "px)";
    x = target;
    later(2300, function () {
      el.classList.remove("is-walking");
      if (Math.random() < 0.5) wave();
      later(5000 + Math.random() * 7000, walk);
    });
  };

  later(4000 + Math.random() * 3000, walk);
  el.addEventListener("click", wave);

  return function () { timers.forEach(clearTimeout); };
}
