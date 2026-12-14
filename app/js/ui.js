/* =========================================================
   PINOTE UI PIECES: buttons, icons, cards, pop-ups, toasts
   (same look as the original Pinote app screens)
   ========================================================= */

// Makes user text safe to put into HTML
export function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + ", " +
    d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}


/* ---------- Outline icons ---------- */

const PATHS = {
  star: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
  folder: '<path d="M3.5 17.5V6A1.5 1.5 0 0 1 5 4.5h4l2 2h7.5A1.5 1.5 0 0 1 20 8v1.5"/><path d="M5 19h13.1a1.5 1.5 0 0 0 1.44-1.08l2-7A1 1 0 0 0 20.58 9.5H7.1a1.5 1.5 0 0 0-1.44 1.08L3.5 17.5A1.5 1.5 0 0 0 5 19z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5a7.5 7.5 0 0 0-2.6 1.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.4z"/>',
  back: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  at: '<circle cx="12" cy="12" r="3.5"/><path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.4 6.8"/>',
  text: '<path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6"/>',
  block: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>',
  logout: '<path d="M14 4.5h3.5A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>',
  doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5"/>',
  shield: '<path d="M12 3.5l7 2.5v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/>',
  sparkle: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/>',
  smiley: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2a4.2 4.2 0 0 0 7 0"/><path d="M9 9.6h.01M15 9.6h.01" stroke-width="2.6"/>',
  pointer: '<path d="M5 3l13 11-6 .7 3.6 6.8-2.6 1.3-3.5-6.8L5 20z"/>',
  game: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4M15.5 11.5h.01M17.5 13.5h.01"/>',
  home: '<path d="M4 11l8-6.5 8 6.5V20h-5v-5.5H9V20H4z"/>',
  card: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5 18.5a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2l-5.5-9v-6"/>',
  more: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.2"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>'
};

export function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (PATHS[name] || "") + "</svg>";
}


/* ---------- Buttons ---------- */

/* A round pill button or link.
   opts: { href, variant: "primary|secondary|glitter", small, block, icon, attrs, type: "submit" } */
export function btn(label, opts) {
  const o = opts || {};
  const classes = ["btn", "btn--" + (o.variant || "primary")];
  if (o.small) classes.push("btn--small");
  if (o.block) classes.push("btn--block");

  const inner =
    (o.icon ? '<span aria-hidden="true">' + o.icon + "</span>" : "") +
    "<span>" + esc(label) + "</span>";

  const attrs = o.attrs || "";

  if (o.href) {
    return '<a class="' + classes.join(" ") + '" href="' + esc(o.href) + '" ' + attrs + ">" + inner + "</a>";
  }
  return '<button type="' + (o.type === "submit" ? "submit" : "button") + '" class="' + classes.join(" ") + '" ' + attrs + ">" + inner + "</button>";
}

/* A round icon button (back arrow, +, bell). Always has a label for screen readers. */
export function iconBtn(name, label, opts) {
  const o = opts || {};
  const classes = ["icon-btn"];
  if (o.variant) classes.push("icon-btn--" + o.variant);
  const attrs = 'aria-label="' + esc(label) + '" title="' + esc(label) + '" ' + (o.attrs || "");
  if (o.href) {
    return '<a class="' + classes.join(" ") + '" href="' + esc(o.href) + '" ' + attrs + ">" + icon(name) + "</a>";
  }
  return '<button type="button" class="' + classes.join(" ") + '" ' + attrs + ">" + icon(name) + "</button>";
}


/* ---------- Folder card (colored tab on top) ---------- */

export function folderCard(f, opts) {

  const o = opts || {};
  const owner = f.owner
    ? (f.owner.official ? "Curated by Pinote" : "@" + f.owner.username)
    : "";

  const color = f.color || "lavender";
  const glitter = color.indexOf("glitter") === 0;
  const hasCover = Boolean(f.cover);
  const locked = f.lockedForMe || f.overLimit;

  const classes = ["fcard", "c-" + color];
  if (hasCover) classes.push("fcard--cover");
  if (locked) classes.push("fcard--locked");

  const foot = o.foot
    ? esc(o.foot)
    : f.isMine
    ? '<span class="fcard-dot" aria-hidden="true"></span>' + esc(f.count + (f.count === 1 ? " pinote" : " pinotes"))
    : esc(owner);

  const label =
    f.title + ", folder" +
    (f.owner && !f.isMine ? ", by " + owner : "") +
    (f.isMine ? ", " + (f.visibility === "public" ? "public" : "private") + ", " + f.count + " pinotes" : "") +
    (f.lockedForMe ? ", part of Pinote Plus" : "") +
    (f.overLimit ? ", locked" : "");

  const tag = o.static ? "div" : "a";
  const href = o.static ? "" : ' href="' + esc(o.href || "#/folder/" + encodeURIComponent(f.id)) + '"';

  return (
    "<" + tag + ' class="' + classes.join(" ") + '"' + href +
      (f.lockedForMe && !o.static ? ' data-locked-folder="' + esc(f.id) + '"' : "") +
      (o.static ? ' aria-hidden="true"' : ' aria-label="' + esc(label) + '"') + ">" +
      (hasCover ? '<span class="fcard-layer" style="background:' + esc(f.cover) + '"></span>'
        : glitter ? '<span class="fcard-layer fcard-layer--glitter"></span>' : "") +
      '<span class="fcard-title">' + esc(f.title) + "</span>" +
      (f.emoji ? '<span class="fcard-emoji" aria-hidden="true">' + esc(f.emoji) + "</span>" : "") +
      '<span class="fcard-foot">' + foot + "</span>" +
      (locked ? '<span class="fcard-lock">' + icon("lock") + "</span>" : "") +
    "</" + tag + ">"
  );
}


/* ---------- Pinote card (cream paper with tape) ---------- */

export function pinoteCard(p, opts) {
  const o = opts || {};
  const href = o.href || "#/pinote/" + encodeURIComponent(p.id);
  const classes = ["pcard"];
  if (p.paper === "white") classes.push("pcard--white");

  return (
    '<a class="' + classes.join(" ") + '" href="' + esc(href) + '"' +
      (o.current ? ' aria-current="true"' : "") +
      (o.dataId ? ' data-pinote="' + esc(p.id) + '"' : "") +
      (p.tape ? ' style="--tape:' + esc(p.tape) + '"' : "") + ">" +
      (p.locked ? '<span class="pcard-lock" aria-label="Locked">' + icon("lock") + "</span>" : "") +
      '<h3 class="pcard-title">' + esc(p.title || "Untitled") + "</h3>" +
      (o.meta ? '<div class="pcard-meta">' + esc(o.meta) + "</div>" : "") +
      '<p class="pcard-text">' + esc(p.preview || "Empty pinote") + "</p>" +
    "</a>"
  );
}


/* ---------- Pop-ups ---------- */

let lastFocus = null;

export function openModal(opts) {

  closeModal();
  lastFocus = document.activeElement;

  const root = document.getElementById("modal-root");
  const titleId = "modal-title-" + Date.now();

  root.innerHTML =
    '<div class="modal-backdrop" data-modal-backdrop>' +
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="' + titleId + '">' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Close">' + icon("close") + "</button>" +
        '<h2 id="' + titleId + '">' + esc(opts.title) + "</h2>" +
        (opts.body || "") +
      "</div>" +
    "</div>";

  const backdrop = root.querySelector("[data-modal-backdrop]");
  const dialog = root.querySelector(".modal");

  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop || e.target.closest("[data-modal-close]")) closeModal();
  });

  dialog.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
    }
    if (e.key === "Tab") trapFocus(e, dialog);
  });

  if (opts.onMount) opts.onMount(dialog);

  const first =
    dialog.querySelector("[autofocus]") ||
    dialog.querySelector("h2 ~ * button, h2 ~ * a, h2 ~ * input, h2 ~ button, h2 ~ a");
  (first || dialog.querySelector(".modal-close")).focus();

  return dialog;
}

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (!root || !root.firstChild) return;
  root.innerHTML = "";
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}

function trapFocus(e, dialog) {
  const items = Array.prototype.filter.call(
    dialog.querySelectorAll("button, a[href], input, textarea, [tabindex]:not([tabindex='-1'])"),
    function (el) { return !el.disabled && el.offsetParent !== null; }
  );
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}


/* ---------- "This folder is part of Pinote Plus" ---------- */

export function openPlusLockModal(onLater) {
  openModal({
    title: "This folder is part of Pinote Plus",
    body:
      '<div class="lock-circle" aria-hidden="true">' + icon("lock") + "</div>" +
      "<p>Join Pinote Plus to open this folder and the rest of the Plus collection.</p>" +
      '<div class="modal-actions">' +
        btn("Maybe later", { variant: "secondary", attrs: "data-maybe-later" }) +
        btn("See Pinote Plus", { href: "#/plus", attrs: "data-see-plus" }) +
      "</div>",
    onMount: function (dialog) {
      dialog.querySelector("[data-maybe-later]").addEventListener("click", function () {
        closeModal();
        if (onLater) onLater();
      });
      dialog.querySelector("[data-see-plus]").addEventListener("click", function () {
        closeModal();
      });
    }
  });
}


/* ---------- Toast ---------- */

let toastTimer = null;

export function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.remove();
  }, 3600);
}
