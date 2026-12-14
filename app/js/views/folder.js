/* One folder: back arrow, title, + button, taped pinote cards.
   Wide screens: the chosen pinote opens beside the cards. */

import { getFolder, createPinote, isGuest, sharingReady, AccessError } from "../store.js";
import { openShareDialog, openPeopleDialog } from "../share.js";
import { guestNoteHTML, guestPromptHTML, mountGuestPrompt } from "../guest.js";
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
  const members = data.members || [];
  const invited = data.invited || [];
  const sharing = sharingReady() && (f.isMine || f.isMember);
  const canAdd = f.isMine || f.canEdit;
  const names = function (list) {
    return list.map(function (m) { return "@" + m.person.username; }).join(", ");
  };

  const pill = f.isMine
    ? '<span class="pill">' + (isGuest() ? "Private draft" : f.visibility === "public" ? "Public" : "Private") + " · " + esc(count) + "</span>"
    : f.isMember
      ? '<span class="pill">Shared · ' + esc(count) + "</span>"
      : f.requiresPlus
      ? '<span class="pill pill--plus">✦ Pinote Plus · ' + esc(count) + "</span>"
      : f.curated
        ? '<span class="pill pill--free">Free · Curated by Pinote · ' + esc(count) + "</span>"
        : '<span class="pill"><a class="pill-link" href="#/u/' + encodeURIComponent(f.owner.id) + '">@' + esc(f.owner.username) + "</a> · " + esc(count) + "</span>";

  const html =
    '<div class="split' + (side ? " has-side" : "") + '">' +
      "<div>" +
        '<div class="title-row">' +
          iconBtn("back", "Back", { attrs: "data-back" }) +
          "<h1>" + (f.emoji ? esc(f.emoji) + " " : "") + esc(f.title) + "</h1>" +
          (canAdd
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
        (sharing
          ? '<div class="share-row">' +
              '<p class="share-row-text">' +
                (f.isMine
                  ? (members.length ? "👥 Shared with " + esc(names(members)) + " · they can edit" : "🔒 Only you can see this folder") +
                    (invited.length ? '<span class="share-row-waiting">✉️ Invited: ' + esc(names(invited)) + " · waiting for them to accept</span>" : "")
                  : "👥 Shared by @" + esc(f.owner.username) + " · you can edit") +
              "</p>" +
              '<div class="share-row-actions">' +
                (f.isMine && f.isTopLevel ? btn("Share", { small: true, attrs: "data-share" }) : "") +
                (members.length || invited.length ? btn("Who has access", { small: true, variant: "secondary", attrs: "data-people" }) : "") +
              "</div>" +
            "</div>"
          : "") +
        (f.isMine ? guestNoteHTML() + guestPromptHTML() : "") +

        (data.pinotes.length
          ? '<div class="pinote-grid">' +
              data.pinotes.map(function (p) {
                const meta = members.length && p.editedBy ? "Edited by @" + p.editedBy : "";
                return pinoteCard(p, { dataId: true, current: p.id === selected, meta: meta });
              }).join("") +
            "</div>"
          : '<div class="empty">This folder is empty.' + (canAdd ? " Tap + to write the first pinote ✦" : "") + "</div>") +
      "</div>" +

      '<aside class="split-side" aria-label="Open pinote">' + side + "</aside>" +
    "</div>";

  return {
    html: html,
    title: f.title,
    mount: function (root) {

      root.querySelector("[data-back]").addEventListener("click", goBack);
      mountGuestPrompt(root);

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

      if (!sharing) return null;

      const refresh = function () { window.dispatchEvent(new HashChangeEvent("hashchange")); };
      const shareBtn = root.querySelector("[data-share]");
      if (shareBtn) shareBtn.addEventListener("click", function () { openShareDialog(f, refresh); });
      const peopleBtn = root.querySelector("[data-people]");
      if (peopleBtn) peopleBtn.addEventListener("click", function () { openPeopleDialog(f, members, refresh, invited); });
      if (query.get("people")) {
        history.replaceState(null, "", "#/folder/" + encodeURIComponent(f.id));
        openPeopleDialog(f, members, refresh, invited);
      }

      // Shared folders: check for the other person's changes every
      // 10 seconds and when you come back to this tab. Only redraws
      // when something changed and you aren't typing or in a pop-up.
      const fingerprint = function (d) {
        return JSON.stringify([
          d.pinotes.map(function (p) { return [p.id, p.updated]; }),
          (d.members || []).map(function (m) { return m.id; }),
          (d.invited || []).map(function (m) { return m.id; })
        ]);
      };
      const before = fingerprint(data);
      let busy = false;
      const check = async function () {
        if (busy || document.hidden || document.querySelector(".modal")) return;
        const active = document.activeElement;
        if (active && /INPUT|TEXTAREA/.test(active.tagName)) return;
        busy = true;
        try {
          const now = await getFolder(f.id);
          if (fingerprint(now) !== before) {
            const y = window.scrollY;
            refresh();
            setTimeout(function () { window.scrollTo(0, y); }, 300);
          }
        } catch (err) {
          // Lost access (removed from the folder) or offline
          if (err instanceof AccessError && err.code === "not_found") {
            toast("This folder isn’t shared with you anymore.");
            location.hash = "#/folders";
          }
        } finally {
          busy = false;
        }
      };
      const interval = setInterval(check, 10000);
      const onVisible = function () { if (!document.hidden) check(); };
      document.addEventListener("visibilitychange", onVisible);
      return function () {
        clearInterval(interval);
        document.removeEventListener("visibilitychange", onVisible);
      };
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
