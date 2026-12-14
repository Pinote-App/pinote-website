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

import { CONFIG, DEMO_MODE } from "./config.js";
import { supabase, cloudUser, cloudProfile, cloudPlus, refreshProfile } from "./cloud.js";

// Real accounts (Supabase) whenever config.js has the Supabase settings.
// Signed out, everyone is a guest with a workspace on this device.
function online() {
  return !DEMO_MODE && Boolean(cloudUser());
}

// Can people create accounts / sign in on this copy of the site?
export function accountsOn() {
  return !DEMO_MODE;
}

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
  pinote: { id: "pinote", username: "pinote", display: "Pinote", official: true, pet: "reindeer", emoji: "✦", followers: 128, following: 3 },
  emma: { id: "emma", username: "emma", display: "Emma (sample)", pet: "cat", emoji: "🌷", followers: 42, following: 18 },
  mila: { id: "mila", username: "mila.reads", display: "Mila (sample)", pet: "bunny", emoji: "📚", followers: 27, following: 31 },
  partner: { id: "partner", username: "sample.partner", display: "Sample partner", pet: "penguin", emoji: "🤝", followers: 5, following: 0 }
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

// Can this browser keep things after a reload? (Some private or
// locked-down browsers can't.) Only then do we say "Saved on this device".
const STORAGE_OK = (function () {
  try {
    localStorage.setItem("pinoteStorageTest", "1");
    const ok = localStorage.getItem("pinoteStorageTest") === "1";
    localStorage.removeItem("pinoteStorageTest");
    return ok;
  } catch (e) {
    return false;
  }
})();

let lastSaveWorked = STORAGE_OK;

function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(local));
    lastSaveWorked = STORAGE_OK;
  } catch (e) {
    lastSaveWorked = false;
  }
}

export function savedOnDevice() {
  return lastSaveWorked;
}


/* ---------- Guest workspace ----------
   Until sign-up is connected, everyone is a guest: folders and
   pinotes are private drafts kept in this browser only.
   When sign-up is ready, guestDrafts() is what gets copied into
   the new account (see README). */

export function isGuest() {
  return !online();
}

// Creating an account works whenever accounts are switched on
export function signupReady() {
  return !DEMO_MODE;
}

export function hasGuestDrafts() {
  return local.folders.length > 0;
}

// After signing in: move the guest's folders and pinotes into the
// account. The database applies the free limits; anything that doesn't
// fit stays on this device and is tried again next time.
let bringing = null;
export function bringGuestDrafts() {
  if (!online() || !local.folders.length) return Promise.resolve(null);
  if (bringing) return bringing;
  bringing = (async function () {
    let moved = 0;
    let left = 0;
    for (const f of local.folders.slice().sort(byCreated)) {
      // A folder that was half-moved last time keeps its new home
      let newId = f.movedTo || null;
      if (!newId) {
        try {
          newId = await cloudCreateFolder({ title: f.title, color: f.color, emoji: f.emoji, visibility: "private" });
          f.movedTo = newId;
          saveLocal();
        } catch (err) {
          left += 1;
          continue;
        }
      }
      const notes = local.pinotes.filter(function (p) { return p.folder === f.id; }).sort(byCreated);
      let allMoved = true;
      for (const p of notes) {
        try {
          const pid = await cloudCreatePinote(newId);
          await cloudUpdatePinote(pid, {
            title: p.title || "",
            text: p.text || "",
            paper: p.paper === "white" && cloudPlus() ? "white" : "original"
          });
          local.pinotes = local.pinotes.filter(function (n) { return n !== p; });
        } catch (err) {
          allMoved = false;
        }
      }
      if (allMoved) {
        local.folders = local.folders.filter(function (x) { return x !== f; });
        moved += 1;
      } else {
        left += 1;
      }
      saveLocal();
    }
    return { moved: moved, left: left };
  })();
  bringing.finally(function () { bringing = null; });
  return bringing;
}

export function guestDrafts() {
  return { folders: local.folders.slice(), pinotes: local.pinotes.slice() };
}

export function guestPromptDismissed() {
  return Boolean(local.guestPromptDismissed);
}

export function dismissGuestPrompt() {
  local.guestPromptDismissed = true;
  saveLocal();
}

function newId(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}


/* ---------- Session and Plus status ---------- */

export function getSession() {
  if (online()) {
    const user = cloudUser();
    const profile = cloudProfile();
    return { userId: user ? user.id : null, username: profile && profile.username ? profile.username : "", demo: false };
  }
  return { userId: "me", username: "you", demo: true };
}

// Your profile emoji ("" = not chosen yet, shows the smiley outline)
export function getProfileEmoji() {
  if (online()) {
    const profile = cloudProfile();
    return (profile && profile.avatar_emoji) || "";
  }
  return local.profileEmoji || "";
}

export function setProfileEmoji(emoji) {
  if (online()) {
    const profile = cloudProfile();
    if (profile) profile.avatar_emoji = emoji || null;
    supabase().then(function (sb) {
      return sb.from("profiles").update({ avatar_emoji: emoji || null }).eq("id", profile.id);
    }).catch(function () {});
    return;
  }
  local.profileEmoji = emoji || "";
  saveLocal();
}

// The ONE place the app asks "is this person Plus?"
// (in Supabase this becomes the is_plus() database function,
// fed only by the payment provider's webhook).
export function isPlus() {
  if (online()) return cloudPlus();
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

// Someone's profile (banner + their public folders)
export async function getProfile(id) {
  const p = PROFILES[id];
  if (!p) throw new AccessError("not_found");
  const folders = SAMPLE_FOLDERS.filter(function (f) { return f.owner === id && f.visibility === "public"; }).map(card);
  return {
    profile: { id: p.id, username: p.username, display: p.display, pet: p.pet || "none", emoji: p.emoji || "", followers: p.followers || 0, following: p.following || 0 },
    folders: folders
  };
}

export async function getMyFolders() {
  if (online()) return cloudMyFolders();
  return local.folders.slice().sort(byCreated).map(card);
}

// Folder card info is always readable (title, cover, lock),
// but the contents follow the access rules.
// Sample folders/pinotes (Explore, profiles) open for everyone,
// signed in or not; they never come from the database.
export function isSampleId(id) {
  return SAMPLE_FOLDERS.some(function (f) { return f.id === id; }) ||
    SAMPLE_PINOTES.some(function (p) { return p.id === id; });
}

export async function getFolder(id) {
  if (online() && !isSampleId(id)) return cloudGetFolder(id);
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

  if (online() && !isSampleId(id)) return cloudGetPinote(id);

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

  if (online()) return cloudCreateFolder(data);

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

  if (online()) return cloudCreatePinote(folderId);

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

  if (online()) return cloudUpdatePinote(id, changes);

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
    folders: online() ? cloudOwnFolderCount : local.folders.length,
    limit: CONFIG.limits.freeFolders
  };
}


/* ---------- Helpers ---------- */

function textOf(html) {
  const div = document.createElement("div");
  div.innerHTML = html.replace(/<\/(p|li|h\d)>/g, "</$1> ");
  return (div.textContent || "").replace(/\s+/g, " ").trim();
}


/* =========================================================
   REAL ACCOUNTS (Supabase)
   The database decides everything (Row Level Security +
   triggers). These functions only ask and translate the
   answers for the screens.
   ========================================================= */

let cloudOwnFolderCount = 0;

function me() {
  const user = cloudUser();
  if (!user) throw new AccessError("signed_out");
  return user.id;
}

// Database messages → the error codes the screens already know
function cloudError(error) {
  const msg = String((error && error.message) || "");
  let code = "error";
  if (/Free accounts have 3 folders|Free folders hold 3/.test(msg)) code = "limit";
  else if (/locked/i.test(msg)) code = "locked";
  else if (/Pinote Plus/.test(msg)) code = "plus_required";
  else if (error && error.code === "42501") code = "not_allowed";
  const e = new AccessError(code);
  e.message = msg || "Something went wrong.";
  return e;
}

function personOf(row) {
  if (!row) return { id: "", username: "", display: "" };
  return { id: row.id, username: row.username || "", display: row.display_name || "", emoji: row.avatar_emoji || "" };
}

function countOf(embedded) {
  return embedded && embedded[0] ? embedded[0].count : 0;
}

function cloudCard(row, opts) {
  const o = opts || {};
  const mine = row.owner_id === cloudUser().id;
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    color: row.color,
    emoji: row.emoji || "",
    cover: null,
    visibility: row.visibility,
    requiresPlus: row.requires_plus,
    curated: false,
    owner: mine ? { id: row.owner_id, username: (cloudProfile() || {}).username || "" } : personOf(row.owner),
    isMine: mine,
    isMember: Boolean(o.member),
    memberCount: countOf(row.folder_members),
    count: countOf(row.pinotes),
    lockedForMe: row.requires_plus && !cloudPlus() && !mine && !o.member,
    overLimit: Boolean(o.overLimit)
  };
}

async function cloudMyFolders() {
  const sb = await supabase();
  const { data, error } = await sb.from("folders")
    .select("*, pinotes(count), folder_members(count)")
    .eq("owner_id", me())
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw cloudError(error);
  cloudOwnFolderCount = data.length;
  const plus = cloudPlus();
  return data.map(function (row, i) {
    return cloudCard(row, { overLimit: !plus && i >= CONFIG.limits.freeFolders });
  });
}

// Folders other people shared with you ("Shared with me")
export async function getSharedFolders() {
  if (!online()) return [];
  const sb = await supabase();
  const { data: rows, error } = await sb.from("folder_members").select("folder_id").eq("user_id", me()).eq("status", "accepted");
  if (error) throw cloudError(error);
  if (!rows.length) return [];
  const { data, error: err2 } = await sb.from("folders")
    .select("*, pinotes(count), owner:profiles!folders_owner_id_fkey(id, username, display_name, avatar_emoji)")
    .in("id", rows.map(function (r) { return r.folder_id; }))
    .order("updated_at", { ascending: false });
  if (err2) throw cloudError(err2);
  return data.map(function (row) { return cloudCard(row, { member: true }); });
}

async function cloudGetFolder(id) {
  const sb = await supabase();
  const uid = me();

  const { data: row, error } = await sb.from("folders")
    .select("*, pinotes(count), owner:profiles!folders_owner_id_fkey(id, username, display_name, avatar_emoji)")
    .eq("id", id)
    .maybeSingle();
  if (error && error.code !== "22P02") throw cloudError(error);   // 22P02: not a valid id
  if (!row) throw new AccessError("not_found");

  // Who has access (only the owner and members can read this list)
  const { data: memberRows } = await sb.from("folder_members")
    .select("user_id, role, status, created_at, member:profiles!folder_members_user_id_fkey(id, username, display_name, avatar_emoji)")
    .eq("folder_id", row.parent_id || row.id)
    .order("created_at", { ascending: true });
  // Everyone listed (owner's view includes pending invitations)
  const people = (memberRows || []).map(function (m) {
    return { id: m.user_id, role: m.role, status: m.status, since: m.created_at, person: personOf(m.member) };
  });
  const members = people.filter(function (m) { return m.status === "accepted"; });
  const invited = people.filter(function (m) { return m.status === "invited"; });

  const mine = row.owner_id === uid;
  const member = members.some(function (m) { return m.id === uid; });
  const info = cloudCard(row, { member: member });
  info.canEdit = mine || member;
  info.isTopLevel = !row.parent_id;

  if (row.requires_plus && !cloudPlus() && !info.canEdit) throw new AccessError("plus_required", info);

  const { data: notes, error: err2 } = await sb.from("pinotes")
    .select("id, title, content_text, paper_style, created_at, updated_at, created_by, updated_by")
    .eq("folder_id", id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (err2) throw cloudError(err2);

  // Names for "added by / edited by" in shared folders
  const names = {};
  names[row.owner_id] = mine ? { username: (cloudProfile() || {}).username } : personOf(row.owner);
  people.forEach(function (m) { names[m.id] = m.person; });

  const plus = cloudPlus();
  const pinotes = notes.map(function (p, index) {
    return {
      id: p.id,
      title: p.title || "Untitled",
      preview: p.content_text || "",
      paper: p.paper_style,
      updated: p.updated_at,
      isMine: info.canEdit,
      locked: mine && (info.overLimit || (!plus && index >= CONFIG.limits.freePinotesPerFolder)),
      addedBy: names[p.created_by] ? names[p.created_by].username : "",
      editedBy: names[p.updated_by] ? names[p.updated_by].username : ""
    };
  });

  return { folder: info, pinotes: pinotes, members: members, invited: mine ? invited : [] };
}

async function cloudGetPinote(id) {
  const sb = await supabase();
  me();
  const { data: p, error } = await sb.from("pinotes")
    .select("id, folder_id, title, content_text, paper_style, updated_at, updated_by")
    .eq("id", id)
    .maybeSingle();
  if (error && error.code !== "22P02") throw cloudError(error);
  if (!p) throw new AccessError("not_found");

  const { folder, pinotes } = await cloudGetFolder(p.folder_id);
  const summary = pinotes.find(function (n) { return n.id === id; }) || {};

  return {
    id: p.id,
    title: p.title || "",
    html: null,
    text: p.content_text || "",
    paper: p.paper_style,
    updated: p.updated_at,
    folder: folder,
    isMine: folder.canEdit,
    locked: Boolean(summary.locked),
    editedBy: summary.editedBy || ""
  };
}

async function cloudCreateFolder(data) {
  const sb = await supabase();
  me();
  const title = String(data.title || "").trim().slice(0, 60);
  if (!title) throw new Error("A folder needs a name.");
  const { data: row, error } = await sb.from("folders").insert({
    title: title,
    color: data.color || "lavender",
    emoji: data.emoji || null,
    visibility: data.visibility === "public" ? "public" : "private"
  }).select("id").single();
  if (error) throw cloudError(error);
  cloudOwnFolderCount += 1;
  return row.id;
}

async function cloudCreatePinote(folderId) {
  const sb = await supabase();
  me();
  const { data: row, error } = await sb.from("pinotes")
    .insert({ folder_id: folderId, title: "", content_text: "" })
    .select("id").single();
  if (error) throw cloudError(error);
  return row.id;
}

async function cloudUpdatePinote(id, changes) {
  const sb = await supabase();
  me();
  const patch = {};
  if ("title" in changes) patch.title = String(changes.title).slice(0, 120);
  if ("text" in changes) patch.content_text = String(changes.text).slice(0, 20000);
  if ("paper" in changes) patch.paper_style = changes.paper === "white" ? "white" : "original";
  const { data, error } = await sb.from("pinotes").update(patch).eq("id", id).select("updated_at");
  if (error) throw cloudError(error);
  if (!data || !data.length) throw new AccessError("not_allowed");
  return data[0].updated_at;
}


/* ---------- Folder sharing ---------- */

// The account that matches a username (shown before you confirm)
export async function findUser(username) {
  const sb = await supabase();
  const uid = me();
  const name = String(username || "").trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9._]{3,30}$/.test(name)) return null;
  const { data, error } = await sb.from("profiles")
    .select("id, username, display_name, avatar_emoji")
    .eq("username", name)
    .not("onboarding_completed_at", "is", null)
    .maybeSingle();
  if (error) throw cloudError(error);
  if (!data) return null;
  const person = personOf(data);
  person.isMe = data.id === uid;
  return person;
}

// Share a folder you own with an existing username (Can edit)
export async function shareFolder(folderId, username) {
  const sb = await supabase();
  me();
  const { data, error } = await sb.rpc("share_folder", {
    target_folder: folderId,
    member_username: String(username || "").trim().replace(/^@/, "")
  });
  if (error) {
    const e = cloudError(error);
    e.message = String(error.message || "Couldn’t share the folder.");
    throw e;
  }
  return data;
}

// Owner removes someone, or a member removes themselves (leave)
export async function removeMember(folderId, userId) {
  const sb = await supabase();
  me();
  const { data, error } = await sb.from("folder_members")
    .delete()
    .eq("folder_id", folderId)
    .eq("user_id", userId)
    .select("user_id");
  if (error) throw cloudError(error);
  if (!data || !data.length) throw new AccessError("not_allowed");
}

export async function leaveFolder(folderId) {
  return removeMember(folderId, me());
}


/* ---------- Invitations (the bell) ---------- */

// Folders people invited you to, waiting for Accept / Decline
export async function getInvitations() {
  if (!online()) return [];
  const sb = await supabase();
  const { data, error } = await sb.rpc("my_invitations");
  if (error) throw cloudError(error);
  return (data || []).map(function (r) {
    return {
      folderId: r.folder_id,
      title: r.folder_title,
      emoji: r.folder_emoji || "",
      color: r.folder_color,
      from: r.invited_by_username,
      fromEmoji: r.invited_by_emoji || "",
      at: r.invited_at
    };
  });
}

// Replies to invitations you sent: "@x accepted / declined …"
export async function getNotifications() {
  if (!online()) return [];
  const sb = await supabase();
  const { data, error } = await sb.rpc("my_notifications");
  if (error) throw cloudError(error);
  return (data || []).map(function (r) {
    return {
      id: r.id,
      kind: r.kind,
      folderId: r.folder_id,
      title: r.folder_title,
      emoji: r.folder_emoji || "",
      color: r.folder_color,
      from: r.actor_username,
      at: r.created_at,
      read: !!r.is_read
    };
  });
}

export async function markNotificationsRead() {
  if (!online()) return;
  const sb = await supabase();
  await sb.rpc("mark_notifications_read");
}

export async function acceptInvitation(folderId) {
  const sb = await supabase();
  me();
  const { error } = await sb.rpc("accept_invitation", { target_folder: folderId });
  if (error) throw cloudError(error);
}

export async function declineInvitation(folderId) {
  return removeMember(folderId, me());
}

export function sharingReady() {
  return online();
}

export { refreshProfile };
