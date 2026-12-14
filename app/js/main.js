/* =========================================================
   PINOTE WEB APP — page switching (router)
   Addresses look like  /app/#/explore  or  /app/#/folder/ID
   ========================================================= */

import { DEMO_MODE } from "./config.js";
import { initCloud, signedIn, onboarded } from "./cloud.js";
import { isPlus, isSampleId, bringGuestDrafts } from "./store.js";
import { toast } from "./ui.js";
import { closeModal } from "./ui.js";
import { applyCursor, getCursor } from "./cursor.js";

import { startPet } from "./pet.js";

// Show the chosen cute cursor (candy cane for new visitors)
applyCursor(getCursor());

// The screen pet that peeks out from behind folders now and then
startPet();

const ROUTES = [
  { pattern: /^\/explore$/, tab: "explore", load: function () { return import("./views/explore.js"); } },
  { pattern: /^\/folders$/, tab: "folders", load: function () { return import("./views/folders.js"); } },
  { pattern: /^\/plus$/, tab: "plus", load: function () { return import("./views/plus.js"); } },
  { pattern: /^\/settings$/, tab: "settings", load: function () { return import("./views/settings.js"); } },
  { pattern: /^\/games$/, tab: "explore", load: function () { return import("./views/games.js"); } },
  { pattern: /^\/games\/([^/]+)$/, keys: ["id"], tab: "explore", load: function () { return import("./views/games.js"); } },
  { pattern: /^\/(signin|signup|welcome)$/, keys: ["mode"], tab: null, open: true, load: function () { return import("./views/auth.js"); } },
  { pattern: /^\/tutorial$/, tab: null, load: function () { return import("./views/tutorial.js"); } },
  { pattern: /^\/u\/([^/]+)$/, keys: ["id"], tab: null, load: function () { return import("./views/profile.js"); } },
  { pattern: /^\/folder\/([^/]+)$/, keys: ["id"], tab: null, load: function () { return import("./views/folder.js"); } },
  { pattern: /^\/pinote\/([^/]+)$/, keys: ["id"], tab: null, load: function () { return import("./views/pinote.js"); } }
];

const view = document.getElementById("view");
let cleanup = null;
let renderCount = 0;

async function route() {

  const hash = location.hash.replace(/^#/, "") || "/folders";
  const [path, queryString] = hash.split("?");
  const query = new URLSearchParams(queryString || "");

  let match = null;
  let params = {};

  for (const r of ROUTES) {
    const m = path.match(r.pattern);
    if (m) {
      match = r;
      (r.keys || []).forEach(function (k, i) { params[k] = decodeURIComponent(m[i + 1]); });
      break;
    }
  }

  if (!match) {
    location.replace("#/folders");
    return;
  }

  // Real accounts: your folders need you to be signed in.
  // Explore, games and the intro game stay open to everyone.
  if (!DEMO_MODE && !match.open) {
    // Signed out = guest: Folders and Settings work as a guest
    // workspace on this device. Only a link to a real account folder
    // or pinote (and the Plus checkout) needs signing in.
    const accountLink = /^\/(folder|pinote)\//.test(path) && UUID.test(params.id || "") && !isSampleId(params.id);
    if (!signedIn()) {
      if (accountLink || match.tab === "plus") {
        location.replace("#/signin?next=" + encodeURIComponent(hash));
        return;
      }
    } else if (!onboarded()) {
      const needsUsername = ["folders", "plus", "settings"].indexOf(match.tab) !== -1 || accountLink;
      if (needsUsername) {
        location.replace("#/welcome?next=" + encodeURIComponent(hash));
        return;
      }
    } else {
      moveGuestDrafts();
    }
  }

  const thisRender = ++renderCount;

  // Stop the previous page (e.g. the game) before showing the next one
  if (typeof cleanup === "function") cleanup();
  cleanup = null;
  closeModal();

  setActiveTab(match.tab);

  try {
    const module = await match.load();
    const page = await module.render(params, query);
    if (thisRender !== renderCount) return;   // the person already moved on

    view.innerHTML = page.html;
    document.title = (page.title ? page.title + " · " : "") + "Pinote";

    if (page.mount) {
      const result = page.mount(view);
      if (typeof result === "function") cleanup = result;
    }

    // Keep scroll position when only the side pinote changes on desktop
    if (!query.get("p")) window.scrollTo(0, 0);
    // Move keyboard focus to the new page, unless the page already chose a field
    if (!view.contains(document.activeElement) && !document.querySelector(".modal")) {
      view.focus({ preventScroll: true });
    }

  } catch (err) {
    console.error(err);
    view.innerHTML =
      '<div class="empty" style="margin-top:20px">Something went wrong loading this page. Please try again.</div>';
  }
}

function setActiveTab(tab) {
  document.querySelectorAll("[data-tab]").forEach(function (el) {
    if (el.dataset.tab === tab) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
}

function updateWordmark() {
  const plus = document.querySelector("[data-wordmark-plus]");
  if (plus) plus.hidden = !isPlus();
}

window.addEventListener("hashchange", route);

window.addEventListener("pinote:plus-changed", function () {
  updateWordmark();
  route();
});

document.querySelectorAll("[data-demo-badge]").forEach(function (el) {
  el.hidden = !DEMO_MODE;
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Folders made as a guest come along into the account
function moveGuestDrafts() {
  bringGuestDrafts().then(function (result) {
    if (!result || (!result.moved && !result.left)) return;
    const movedText = result.moved === 1
      ? "Your guest folder is now in your account ✦"
      : "Your " + result.moved + " guest folders are now in your account ✦";
    const leftText = result.left === 1
      ? "1 guest folder didn’t fit the free plan, so it’s still saved on this device."
      : result.left + " guest folders didn’t fit the free plan, so they’re still saved on this device.";
    toast(result.moved && result.left ? movedText + " " + leftText : result.moved ? movedText : leftText);
    if (result.moved && /^#\/folders/.test(location.hash)) route();
  }).catch(function () {});
}

async function start() {
  if (!DEMO_MODE) {
    try {
      // Sign-in state first, so the right page shows at once
      await initCloud(function () {
        updateWordmark();
        route();
      });
    } catch (err) {
      console.error(err);
      view.innerHTML = '<div class="empty" style="margin-top:20px">Can’t reach Pinote right now. Check your internet connection and reload.</div>';
      return;
    }
  }
  updateWordmark();
  route();
}

start();
