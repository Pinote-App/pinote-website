/* One pinote on note paper.
   Your own pinotes can be edited (simple text for now; the rich
   text editor with highlights comes next). Others are read-only. */

import { getPinote, updatePinote, isPlus, isGuest, savedOnDevice, AccessError } from "../store.js";

// Guests keep drafts in this browser; real accounts save to Pinote
function savedLabel() {
  if (!isGuest()) return "Saved ✓";
  return savedOnDevice() ? "Saved on this device" : "Not saved: this browser can’t keep it";
}
import { esc, btn, iconBtn, formatDate, openPlusLockModal, toast } from "../ui.js";

export async function render(params) {

  let paper;

  try {
    paper = await renderPaper(params.id, {});
  } catch (err) {
    if (err instanceof AccessError && err.code === "plus_required") {
      return {
        title: "Pinote Plus",
        html: '<div class="empty" style="margin-top:20px">This pinote is in a Pinote Plus folder.</div>',
        mount: function () { openPlusLockModal(function () { location.hash = "#/explore"; }); }
      };
    }
    return {
      title: "Not found",
      html:
        '<div class="empty" style="margin-top:20px">This pinote doesn’t exist or isn’t shared with you.</div>' +
        '<div style="text-align:center;margin-top:16px">' + btn("Go to Explore", { href: "#/explore" }) + "</div>"
    };
  }

  return {
    title: paper.title,
    html: '<div class="paper-wrap">' + paper.html + "</div>",
    mount: function (root) {
      return mountPaper(root.querySelector(".paper"), params.id);
    }
  };
}

// Builds the paper (used full screen and beside the folder on wide screens)
export async function renderPaper(id, opts) {

  const p = await getPinote(id);
  const editable = p.isMine && !p.locked;

  let body;
  if (editable) {
    body =
      '<label class="visually-hidden" for="pinote-text">Pinote text</label>' +
      '<textarea id="pinote-text" rows="14" placeholder="Write something down…" data-text>' + esc(p.text) + "</textarea>";
  } else if (p.html) {
    // Sample content written by Pinote (trusted)
    body = p.html;
  } else {
    body = esc(p.text).split("\n").map(function (line) { return "<p>" + (line || "&nbsp;") + "</p>"; }).join("");
  }

  const back = opts.backHref
    ? iconBtn("close", "Close pinote", { variant: "paper", href: opts.backHref })
    : iconBtn("back", "Back", { variant: "paper", attrs: "data-paper-back" });

  const titleHTML = editable
    ? '<label class="visually-hidden" for="pinote-title">Title</label>' +
      '<input id="pinote-title" class="paper-title-input" value="' + esc(p.title) + '" placeholder="Title" maxlength="120" data-title />'
    : "<h1>" + esc(p.title || "Untitled") +
        (p.partner ? '<span class="paper-partner">Pinote X · ' + esc(p.partner.display) + "</span>" : "") +
      "</h1>";

  const html =
    '<article class="paper' + (p.paper === "white" ? " paper--white" : "") + '" data-paper-id="' + esc(p.id) + '">' +
      '<header class="paper-head">' +
        back +
        titleHTML +
        '<span class="paper-date" data-date>' + esc(formatDate(p.updated)) + "</span>" +
        (p.folder && (p.folder.memberCount || p.folder.isMember) && p.editedBy
          ? '<span class="paper-edited-by">Last edited by @' + esc(p.editedBy) + "</span>"
          : "") +
      "</header>" +
      (p.locked ? '<p class="test-mode-note" style="margin:12px">🔒 This pinote is locked because it’s over the free limit. Pinote Plus unlocks it again.</p>' : "") +
      '<div class="paper-body">' + body + "</div>" +
    "</article>" +
    (editable
      ? '<div class="paper-tools">' +
          '<span class="save-state" aria-live="polite" data-save-state>' + esc(savedLabel()) + "</span>" +
          btn(p.paper === "white" ? "Original paper" : "White paper" + (isPlus() ? "" : " (Plus)"), {
            small: true, variant: "secondary", attrs: "data-paper-style"
          }) +
        "</div>"
      : "");

  return { html: html, title: p.title || "Pinote" };
}

// Autosave for your own pinotes
export function mountPaper(paperEl, id) {

  if (!paperEl) return null;
  const container = paperEl.parentElement;

  const back = container.querySelector("[data-paper-back]");
  if (back) {
    back.addEventListener("click", function () {
      if (history.length > 1) history.back();
      else location.hash = "#/folders";
    });
  }

  const title = container.querySelector("[data-title]");
  const text = container.querySelector("[data-text]");
  const state = container.querySelector("[data-save-state]");
  const date = container.querySelector("[data-date]");
  const style = container.querySelector("[data-paper-style]");

  if (!title || !text) return null;

  // Grow the text area with its content (keeps the paper look)
  const grow = function () {
    text.style.height = "auto";
    text.style.height = Math.max(text.scrollHeight, 28 * 12) + "px";
  };
  grow();

  let timer = null;

  const save = function () {
    clearTimeout(timer);
    state.textContent = "Saving…";
    timer = setTimeout(async function () {
      try {
        const updated = await updatePinote(id, { title: title.value, text: text.value });
        state.textContent = savedLabel();
        date.textContent = formatDate(updated);
      } catch (err) {
        state.textContent = err.code === "not_allowed" || err.code === "not_found"
          ? "Couldn’t save: you no longer have access to this folder."
          : err.code === "locked"
            ? "Couldn’t save: this pinote is locked."
            : "Couldn’t save. Please try again.";
      }
    }, 450);
  };

  title.addEventListener("input", save);
  text.addEventListener("input", function () {
    grow();
    save();
  });

  if (style) {
    style.addEventListener("click", async function () {
      const toWhite = !paperEl.classList.contains("paper--white");
      if (toWhite && !isPlus()) {
        toast("White paper is a Pinote Plus perk ✦");
        return;
      }
      try {
        await updatePinote(id, { paper: toWhite ? "white" : "original" });
        paperEl.classList.toggle("paper--white", toWhite);
        style.querySelector("span:last-child").textContent = toWhite ? "Original paper" : "White paper";
      } catch (err) {
        toast("Couldn’t change the paper.");
      }
    });
  }

  if (!title.value) title.focus();
  return null;
}
