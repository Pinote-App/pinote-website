/* One folder: back arrow, title, + button, taped pinote cards.
   Wide screens: the chosen pinote opens beside the cards. */

import { getFolder, createPinote, AccessError } from "../store.js";
import { esc, btn, iconBtn, icon, pinoteCard, openPlusLockModal, toast } from "../ui.js";
import { renderPaper, mountPaper } from "./pinote.js";

const WIDE = "(min-width: 1100px)";

function goBack() {
  if (history.length > 1) history.back();
  else location.hash = "#/explore";
}

export async function render(params, query) {

  let data;

  try {
    data = await getFolder(params.id);
  } catch (err) {
    if (err instanceof AccessError && err.code === "plus_required") return lockedScreen(err.folder);
    if (err instanceof AccessError) return notFound();
    throw err;
  }

  const f = data.folder;
  const selected = query.get("p");
  const wide = window.matchMedia(WIDE).matches;

  let side = "";
  if (selected && wide) {
    const paper = await renderPaper(selected, { backHref: "#/folder/" + encodeURIComponent(f.id) });
    side = paper.html;
  }

  const count = f.count + (f.count === 1 ? " pinote" : " pinotes");
  const pill = f.isMine
    ? '<span class="pill">' + (f.visibility === "public" ? "Public" : "Private") + " · " + esc(count) + "</span>"
    : f.requiresPlus
      ? '<span class="pill pill--plus">✦ Pinote Plus · ' + esc(count) + "</span>"
      : f.curated
        ? '<span class="pill pill--free">Free · Curated by Pinote · ' + esc(count) + "</span>"
        : '<span class="pill">@' + esc(f.owner.username) + " · " + esc(count) + "</span>";

  const html =
    '<div class="split' + (side ? " has-side" : "") + '">' +
      "<div>" +
        '<div class="title-row">' +
          iconBtn("back", "Back", { attrs: "data-back" }) +
          "<h1>" + (f.emoji ? esc(f.emoji) + " " : "") + esc(f.title) + "</h1>" +
          (f.isMine
            ? iconBtn("plus", "New pinote", {
                variant: "add",
                attrs: "data-new-pinote" + (f.overLimit ? ' aria-disabled="true"' : "")
              })
            : "") +
        "</div>" +

        '<div class="folder-info">' +
          (f.description ? "<p>" + esc(f.description) + "</p>" : "") +
          pill +
        "</div>" +

        (data.pinotes.length
          ? '<div class="pinote-grid">' +
              data.pinotes.map(function (p) {
                return pinoteCard(p, { dataId: true, current: p.id === selected });
              }).join("") +
            "</div>"
          : '<div class="empty">This folder is empty.' + (f.isMine ? " Tap + to write your first pinote ✦" : "") + "</div>") +
      "</div>" +

      '<aside class="split-side" aria-label="Open pinote">' + side + "</aside>" +
    "</div>";

  return {
    html: html,
    title: f.title,
    mount: function (root) {

      root.querySelector("[data-back]").addEventListener("click", goBack);

      // On wide screens, open pinotes beside the folder instead of full screen
      root.addEventListener("click", function (e) {
        const cardEl = e.target.closest("[data-pinote]");
        if (cardEl && window.matchMedia(WIDE).matches) {
          e.preventDefault();
          location.hash = "#/folder/" + encodeURIComponent(f.id) + "?p=" + encodeURIComponent(cardEl.dataset.pinote);
        }
      });

      const newBtn = root.querySelector("[data-new-pinote]");
      if (newBtn) {
        newBtn.addEventListener("click", async function () {
          try {
            const id = await createPinote(f.id);
            location.hash = window.matchMedia(WIDE).matches
              ? "#/folder/" + encodeURIComponent(f.id) + "?p=" + encodeURIComponent(id)
              : "#/pinote/" + encodeURIComponent(id);
          } catch (err) {
            if (err.code === "limit") {
              toast("Free folders hold 3 pinotes. Pinote Plus makes it unlimited ✦");
            } else if (err.code === "locked") {
              toast("This folder is locked. Pinote Plus unlocks it again.");
            } else {
              toast("Couldn’t make a pinote. Please try again.");
            }
          }
        });
      }

      if (side) mountPaper(root.querySelector(".split-side .paper"), selected);
    }
  };
}

function lockedScreen(folder) {

  const html =
    '<div class="title-row">' +
      iconBtn("back", "Back", { attrs: "data-back" }) +
      "<h1>" + esc(folder ? folder.title : "Pinote Plus folder") + "</h1>" +
    "</div>" +
    '<div class="locked-screen card">' +
      '<div class="lock-circle" aria-hidden="true">' + icon("lock") + "</div>" +
      "<h1>This folder is part of Pinote Plus</h1>" +
      "<p>Join Pinote Plus to open it.</p>" +
      '<div class="modal-actions">' +
        btn("Maybe later", { variant: "secondary", attrs: "data-later" }) +
        btn("See Pinote Plus", { href: "#/plus" }) +
      "</div>" +
    "</div>";

  return {
    html: html,
    title: folder ? folder.title : "Pinote Plus",
    mount: function (root) {
      root.querySelector("[data-back]").addEventListener("click", goBack);
      root.querySelector("[data-later]").addEventListener("click", goBack);
      // Same pop-up as tapping the card in Explore
      openPlusLockModal(goBack);
    }
  };
}

function notFound() {
  return {
    title: "Not found",
    html:
      '<div class="empty" style="margin-top:20px">This folder doesn’t exist or isn’t shared with you.</div>' +
      '<div style="text-align:center;margin-top:16px">' + btn("Go to Explore", { href: "#/explore" }) + "</div>"
  };
}
