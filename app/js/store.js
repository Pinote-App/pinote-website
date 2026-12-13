/* =========================================================
   PINOTE DATA

   One place the screens ask for data. Right now it runs in
   DEMO MODE: sample folders + your own folders saved in this
   browser (localStorage). When Supabase is connected, these
   same functions will read the real database, where Row Level
   Security enforces every rule on the server.

   IMPORTANT: in demo mode the Plus rules below run in the
   browser only, so they are NOT security. The real protection
   is the database (see pinote-app/docs/schema-proposal.md).
   ========================================================= */

import { CONFIG } from "./config.js";

const STORAGE_KEY = "pinoteDemoV1";

export class AccessError extends Error {
  constructor(code, folder) {
    super(code);
    this.code = code;       // "plus_required" | "not_found" | "private" | "locked" | "limit"
    this.folder = folder || null;
  }
}


/* ---------- Sample content (demo only) ---------- */

const PROFILES = {
  pinote: { id: "pinote", username: "pinote", display: "Pinote", official: true },
  emma: { id: "emma", username: "emma", display: "Emma (sample)" },
  mila: { id: "mila", username: "mila.reads", display: "Mila (sample)" },
  partner: { id: "partner", username: "sample.partner", display: "Sample partner" }
};

const SAMPLE_FOLDERS = [
  {
    id: "christmas-movies",
    owner: "pinote",
    title: "Christmas Movies for a Night In",
    description: "Three festive films for a slow evening in, with the lights low and the cocoa warm.",
    color: "pink",
    emoji: "🎄",
    visibility: "public",
    requiresPlus: false,
    curated: true,
    seasonal: true
  },
  {
    id: "cozy-winter-weekend",
    owner: "pinote",
    title: "A Cozy Winter Weekend",
    description: "A slow weekend plan: something warm to sip, something to read, and a movie night to finish.",
    color: "glitter-purple",
    emoji: "☕",
    visibility: "public",
    requiresPlus: true,
    curated: true,
    seasonal: true
  },
  {
    id: "emma-ideas",
    owner: "emma",
    title: "Ideas",
    description: "",
    color: "mint",
    emoji: "💡",
    visibility: "public",
    requiresPlus: false
  },
  {
    id: "mila-wishlist",
    owner: "mila",
    title: "Wishlist",
    description: "",
    color: "lavender",
    emoji: "🎀",
    visibility: "public",
    requiresPlus: false
  },
  {
    id: "emma-movies",
    owner: "emma",
    title: "Movies",
    description: "",
    color: "lavender",
    emoji: "🎬",
    visibility: "public",
    requiresPlus: false
  },
  {
    id: "emma-mornings",
    owner: "emma",
    title: "Morning Rituals",
    description: "",
    color: "pink",
    emoji: "☕",
    visibility: "public",
    requiresPlus: false
  }
];

// Content is written for the demo. Highlights use the 6 pastel colors.
const SAMPLE_PINOTES = [
  {
    id: "cm-holiday", folder: "christmas-movies", title: "The Holiday",
    html: "<p>Two strangers swap homes for Christmas and end up swapping a little bit of their lives too.</p><p><mark class=\"hl-pink\">Best for:</mark> a blanket, a big mug, and nowhere to be.</p>",
    updated: "2026-12-01T19:30:00Z"
  },
  {
    id: "cm-home-alone", folder: "christmas-movies", title: "Home Alone",
    html: "<p>Left behind for the holidays, one kid turns the whole house into a very creative defense plan.</p><p><mark class=\"hl-yellow\">Snack pairing:</mark> cheese pizza, obviously.</p>",
    updated: "2026-12-01T19:40:00Z"
  },
  {
    id: "cm-klaus", folder: "christmas-movies", title: "Klaus",
    html: "<p>An animated story about a postman, a toymaker and how small kind acts can spread.</p><p><mark class=\"hl-mint\">Why it's cozy:</mark> the art looks like a storybook come to life.</p>",
    updated: "2026-12-01T19:50:00Z"
  },
  {
    id: "cw-cocoa", folder: "cozy-winter-weekend", title: "Cinnamon hot chocolate",
    html: "<ol><li>Warm a mug of milk on low heat.</li><li>Whisk in 2 spoons of cocoa and 1 of sugar.</li><li>Add a pinch of cinnamon and a tiny pinch of salt.</li><li>Top with whipped cream ✦</li></ol>",
    updated: "2026-12-02T10:00:00Z"
  },
  {
    id: "cw-reading", folder: "cozy-winter-weekend", title: "Winter reading pick",
    html: "<p>Pick one book you can finish in a weekend. Read the first chapter on Friday night, with the phone in another room.</p>",
    updated: "2026-12-02T10:10:00Z"
  },
  {
    id: "cw-movie-night", folder: "cozy-winter-weekend", title: "Movie-night checklist",
    html: "<p>☐ fairy lights on</p><p>☐ softest blanket</p><p>☐ popcorn + one sweet snack</p><p>☐ phones on silent</p>",
    updated: "2026-12-02T10:20:00Z"
  },
  {
    id: "ei-1", folder: "emma-ideas", title: "Weekend projects",
    html: "<p>Repot the plants, make a playlist for December, try the new bakery.</p>",
    updated: "2026-11-20T09:00:00Z"
  },
  {
    id: "mw-1", folder: "mila-wishlist", title: "Little things",
    html: "<p>A cute planner, lavender hair clips, a film camera.</p>",
    updated: "2026-11-18T09:00:00Z"
  },
  {
    id: "em-1", folder: "emma-movies", title: "Autumn Vibes",
    html: "<ol><li><mark class=\"hl-mint\">Gilmore girls</mark></li><li><mark class=\"hl-pink\">The good witch</mark></li><li><mark class=\"hl-lavender\">Harry Potter</mark> (all the parts)</li></ol>",
    updated: "2026-08-03T20:03:00Z"
  },
  {
    id: "mr-1", folder: "emma-mornings", title: "Slow mornings",
    html: "<p>Water first, then coffee. Open the window. Five minutes of stretching.</p>",
    updated: "2026-10-10T07:30:00Z"
  }
];

const EXPLORE = {
  community: ["christmas-movies", "cozy-winter-weekend", "emma-ideas", "mila-wishlist"],
  following: ["emma-movies", "emma-mornings"]
};


/* ---------- Your own demo data (saved in this browser) ---------- */

// A fresh profile starts with no folders and no pinotes.
// (Version 2: browsers that saved the old sample folder start fresh.)
function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.version === 2) return saved;
  } catch (e) {}
  return {
    version: 2,
    plus: false,
    folders: [],
    pinotes: []
  };
}

let local = loadLocal();

function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(local));
  } catch (e) {}
}

function newId(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}


/* ---------- Session and Plus status ---------- */

export function getSession() {
  return { userId: "me", username: "you", demo: true };
}

// Your profile emoji ("" = not chosen yet, shows the smiley outline)
export function getProfileEmoji() {
  return local.profileEmoji || "";
}

export function setProfileEmoji(emoji) {
  local.profileEmoji = emoji || "";
  saveLocal();
}

// The ONE place the app asks "is this person Plus?"
// (in Supabase this becomes the is_plus() database function,
// fed only by the payment provider's webhook).
export function isPlus() {
  return Boolean(local.plus);
}

export function setDemoPlus(value) {
  local.plus = Boolean(value);
  saveLocal();
}

export function resetDemo() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  local = loadLocal();
}


/* ---------- Folders ---------- */

function allFolders() {
  return SAMPLE_FOLDERS.concat(local.folders);
}

function ownerOf(folder) {
  if (folder.owner === "me") return { id: "me", username: "you", display: "You" };
  return PROFILES[folder.owner];
}

// Over-limit folders after a downgrade stay stored but locked:
// the oldest 3 stay open (same rule as the database design).
function myFolderLocked(folder) {
  if (isPlus() || folder.owner !== "me") return false;
  const mine = local.folders.slice().sort(byCreated);
  return mine.indexOf(folder) >= CONFIG.limits.freeFolders;
}

function byCreated(a, b) {
  return String(a.createdAt).localeCompare(String(b.createdAt));
}

function pinotesIn(folderId) {
  return SAMPLE_PINOTES.filter(function (p) { return p.folder === folderId; })
    .concat(local.pinotes.filter(function (p) { return p.folder === folderId; }).sort(byCreated));
}

function card(folder) {
  const count = pinotesIn(folder.id).length;
  return {
    id: folder.id,
    title: folder.title,
    description: folder.description,
    color: folder.color,
    emoji: folder.emoji,
    cover: folder.cover || null,
    visibility: folder.visibility,
    requiresPlus: folder.requiresPlus,
    curated: Boolean(folder.curated),
    owner: ownerOf(folder),
    isMine: folder.owner === "me",
    count: count,
    // what the card shows: locked for free users on Plus folders
    lockedForMe: folder.requiresPlus && !isPlus(),
    overLimit: myFolderLocked(folder)
  };
}

export async function getExplore() {
  const find = function (id) { return allFolders().find(function (f) { return f.id === id; }); };
  return {
    community: EXPLORE.community.map(find).filter(Boolean).map(card),
    following: EXPLORE.following.map(find).filter(Boolean).map(card),
  };
}

export async function getMyFolders() {
  return local.folders.slice().sort(byCreated).map(card);
}

// Folder card info is always readable (title, cover, lock),
// but the contents follow the access rules.
export async function getFolder(id) {
  const folder = allFolders().find(function (f) { return f.id === id; });
  if (!folder) throw new AccessError("not_found");

  const info = card(folder);

  if (!info.isMine && folder.visibility !== "public") throw new AccessError("not_found");
  if (folder.requiresPlus && !isPlus()) throw new AccessError("plus_required", info);

  const pinotes = pinotesIn(id).map(function (p, index) {
    return pinoteSummary(p, index, info);
  });

  return { folder: info, pinotes: pinotes };
}

function pinoteSummary(p, index, folderInfo) {
  const isMine = p.owner === "me";
  return {
    id: p.id,
    title: p.title || "Untitled",
    preview: p.html ? textOf(p.html) : (p.text || ""),
    paper: p.paper || "original",
    updated: p.updated,
    isMine: isMine,
    locked: isMine && (folderInfo.overLimit || (!isPlus() && index >= CONFIG.limits.freePinotesPerFolder))
  };
}


/* ---------- Pinotes ---------- */

export async function getPinote(id) {

  const p = SAMPLE_PINOTES.concat(local.pinotes).find(function (n) { return n.id === id; });
  if (!p) throw new AccessError("not_found");

  // Opening a pinote follows its folder's rules (direct links too)
  const { folder, pinotes } = await getFolder(p.folder);
  const summary = pinotes.find(function (n) { return n.id === id; });

  return {
    id: p.id,
    title: p.title || "",
    html: p.html || null,
    text: p.text || "",
    paper: p.paper || "original",
    updated: p.updated,
    folder: folder,
    isMine: summary.isMine,
    locked: summary.locked
  };
}

export async function createFolder(data) {

  if (!isPlus() && local.folders.length >= CONFIG.limits.freeFolders) {
    throw new AccessError("limit");
  }

  if (String(data.color).indexOf("glitter") === 0 && !isPlus()) {
    throw new AccessError("plus_required");
  }

  const title = String(data.title || "").trim().slice(0, 60);
  if (!title) throw new Error("A folder needs a name.");

  const folder = {
    id: newId("f"),
    owner: "me",
    title: title,
    description: "",
    color: data.color || "lavender",
    emoji: data.emoji || "",
    visibility: data.visibility === "public" ? "public" : "private",
    requiresPlus: false,
    createdAt: new Date().toISOString()
  };

  local.folders.push(folder);
  saveLocal();
  return folder.id;
}

export async function createPinote(folderId) {

  const { folder, pinotes } = await getFolder(folderId);

  if (!folder.isMine) throw new AccessError("not_found");
  if (folder.overLimit) throw new AccessError("locked");
  if (!isPlus() && pinotes.length >= CONFIG.limits.freePinotesPerFolder) {
    throw new AccessError("limit");
  }

  const now = new Date().toISOString();
  const pinote = {
    id: newId("p"), folder: folderId, owner: "me", title: "", text: "",
    paper: "original", updated: now, createdAt: now
  };

  local.pinotes.push(pinote);
  saveLocal();
  return pinote.id;
}

export async function updatePinote(id, changes) {

  const p = local.pinotes.find(function (n) { return n.id === id; });
  if (!p) throw new AccessError("not_found");

  const full = await getPinote(id);
  if (full.locked) throw new AccessError("locked");

  if (changes.paper === "white" && !isPlus()) throw new AccessError("plus_required");

  if ("title" in changes) p.title = String(changes.title).slice(0, 120);
  if ("text" in changes) p.text = String(changes.text).slice(0, 20000);
  if ("paper" in changes) p.paper = changes.paper === "white" ? "white" : "original";

  p.updated = new Date().toISOString();
  saveLocal();
  return p.updated;
}

export function folderCounts() {
  return {
    folders: local.folders.length,
    limit: CONFIG.limits.freeFolders
  };
}


/* ---------- Helpers ---------- */

function textOf(html) {
  const div = document.createElement("div");
  div.innerHTML = html.replace(/<\/(p|li|h\d)>/g, "</$1> ");
  return (div.textContent || "").replace(/\s+/g, " ").trim();
}
