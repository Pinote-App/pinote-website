/* =========================================================
   FOLDER SHARING (real accounts)
   - ⋯ menu / press-and-hold on a folder you own → Share
   - type a Pinote username → the matching account is shown
   - confirm "Can edit" → they get an invitation in their bell
   - they tap Accept → it's under "Shared with me" (Decline removes it)
   - "Who has access": the owner removes people or cancels invitations,
     members can leave
   The database checks every step (share_folder, RLS).
   ========================================================= */

import { findUser, shareFolder, removeMember, leaveFolder } from "./store.js";
import { esc, btn, openModal, closeModal, toast } from "./ui.js";

function personRow(person, right) {
  return '<li class="share-person">' +
    '<span class="share-avatar" aria-hidden="true">' + esc(person.emoji || "🙂") + "</span>" +
    '<span class="share-who"><strong>@' + esc(person.username) + "</strong>" +
      (person.display ? "<span>" + esc(person.display) + "</span>" : "") +
    "</span>" +
    (right || "") +
  "</li>";
}

// Small menu for a folder: Open, Share, Who has access
export function openFolderMenu(folder, opts) {
  const o = opts || {};
  const item = function (attr, emoji, title, text) {
    return '<button type="button" class="choice" ' + attr + ">" +
      "<strong>" + emoji + " " + esc(title) + "</strong><span>" + esc(text) + "</span></button>";
  };
  openModal({
    title: (folder.emoji ? folder.emoji + " " : "") + folder.title,
    body:
      '<div class="choice-list">' +
        item("data-menu-open", "📂", "Open", "See the pinotes inside.") +
        (folder.isMine && folder.isTopLevel !== false ? item("data-menu-share", "👥", "Share", "Let someone add and edit pinotes here.") : "") +
        (folder.memberCount || folder.isMember ? item("data-menu-people", "🔑", "Who has access", folder.isMine ? "See or remove people." : "See who’s in this folder.") : "") +
      "</div>",
    onMount: function (dialog) {
      dialog.querySelector("[data-menu-open]").addEventListener("click", function () {
        closeModal();
        location.hash = "#/folder/" + encodeURIComponent(folder.id);
      });
      const share = dialog.querySelector("[data-menu-share]");
      if (share) share.addEventListener("click", function () { openShareDialog(folder, o.onChange); });
      const people = dialog.querySelector("[data-menu-people]");
      if (people) people.addEventListener("click", function () {
        closeModal();
        location.hash = "#/folder/" + encodeURIComponent(folder.id) + "?people=1";
      });
    }
  });
}

// Share by username, Can edit
export function openShareDialog(folder, onChange) {
  let match = null;
  let timer = null;
  let lookup = 0;

  openModal({
    title: "Share “" + folder.title + "”",
    body:
      '<p class="hint" style="margin-top:0">Type their Pinote username. They’ll get an invitation in their notifications. Once they accept, they can add and edit pinotes here. The folder stays private to the people in it.</p>' +
      '<label class="auth-field" for="share-username"><span>Username</span>' +
        '<span class="share-input"><span aria-hidden="true">@</span>' +
          '<input class="text-input" id="share-username" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="31" data-share-username placeholder="username" />' +
        "</span>" +
      "</label>" +
      '<div data-share-match aria-live="polite"></div>' +
      '<fieldset class="share-access" data-share-access hidden>' +
        "<legend>Access</legend>" +
        '<label class="share-access-option"><input type="radio" name="share-access" value="editor" checked data-can-edit />' +
          "<span><strong>Can edit</strong> Add and edit pinotes in this folder</span></label>" +
      "</fieldset>" +
      '<p class="form-error" data-error role="alert"></p>' +
      '<div class="modal-actions">' +
        btn("Cancel", { variant: "secondary", attrs: "data-modal-close" }) +
        btn("Send invitation", { attrs: "data-share-go disabled" }) +
      "</div>" +
      '<p class="hint share-later">Invite links for Messages, WhatsApp and Copy link are coming later.</p>',
    onMount: function (dialog) {
      const input = dialog.querySelector("[data-share-username]");
      const out = dialog.querySelector("[data-share-match]");
      const access = dialog.querySelector("[data-share-access]");
      const error = dialog.querySelector("[data-error]");
      const go = dialog.querySelector("[data-share-go]");

      const show = function (state, person) {
        match = state === "found" ? person : null;
        go.disabled = !match;
        access.hidden = !match;
        if (state === "found") {
          out.innerHTML = '<ul class="share-people share-people--match">' + personRow(person, '<span class="share-badge">Pinote account ✓</span>') + "</ul>";
        } else if (state === "none") {
          out.innerHTML = '<p class="share-status">No Pinote account with that username.</p>';
        } else if (state === "me") {
          out.innerHTML = '<p class="share-status">That’s you! This is already your folder.</p>';
        } else if (state === "searching") {
          out.innerHTML = '<p class="share-status">Looking…</p>';
        } else {
          out.innerHTML = "";
        }
      };

      input.addEventListener("input", function () {
        error.textContent = "";
        clearTimeout(timer);
        // The @ is already shown in front of the box
        if (/^@/.test(input.value)) input.value = input.value.replace(/^@+/, "");
        const name = input.value.trim().toLowerCase();
        if (name.length < 3) { show("empty"); return; }
        show("searching");
        const mine = ++lookup;
        timer = setTimeout(async function () {
          try {
            const person = await findUser(name);
            if (mine !== lookup) return;
            if (!person) show("none");
            else if (person.isMe) show("me");
            else show("found", person);
          } catch (err) {
            if (mine === lookup) { show("empty"); error.textContent = "Couldn’t look that up. Please try again."; }
          }
        }, 350);
      });

      go.addEventListener("click", async function () {
        if (!match) return;
        if (!dialog.querySelector("[data-can-edit]").checked) {
          error.textContent = "Please choose Can edit.";
          return;
        }
        go.disabled = true;
        try {
          await shareFolder(folder.id, match.username);
          closeModal();
          toast("Invitation sent to @" + match.username + " ✦ They’ll find it in their notifications.");
          if (onChange) onChange();
        } catch (err) {
          go.disabled = false;
          error.textContent = err.message || "Couldn’t share the folder. Please try again.";
        }
      });
    }
  });
}

// Who has access (owner: remove people, cancel invitations; member: leave)
export function openPeopleDialog(folder, members, onChange, invited) {
  const pending = invited || [];
  const isOwner = folder.isMine;
  const ownerRow = personRow(
    { username: folder.owner.username, display: isOwner ? "You" : folder.owner.display, emoji: folder.owner.emoji || "👑" },
    '<span class="share-badge">Owner</span>'
  );
  const rows = members.map(function (m) {
    const right = isOwner
      ? '<button type="button" class="btn btn--secondary btn--small" data-remove="' + esc(m.id) + '" data-name="' + esc(m.person.username) + '"><span>Remove</span></button>'
      : '<span class="share-badge">Can edit</span>';
    return personRow(m.person, right);
  }).join("") +
  pending.map(function (m) {
    return personRow(m.person,
      '<span class="share-badge share-badge--waiting">Invited</span>' +
      '<button type="button" class="btn btn--secondary btn--small" data-remove="' + esc(m.id) + '" data-name="' + esc(m.person.username) + '" data-invite><span>Cancel</span></button>');
  }).join("");

  openModal({
    title: "Who has access",
    body:
      '<ul class="share-people">' + ownerRow + rows + "</ul>" +
      (members.length || pending.length ? "" : '<p class="hint">Only you, for now.</p>') +
      (pending.length ? '<p class="hint">Invited people get access once they accept from their notifications.</p>' : "") +
      '<p class="form-error" data-error role="alert"></p>' +
      '<div class="modal-actions">' +
        (isOwner && folder.isTopLevel !== false ? btn("Share with someone", { variant: "secondary", attrs: "data-share-more" }) : "") +
        (!isOwner ? btn("Leave this folder", { variant: "secondary", attrs: "data-leave" }) : "") +
        btn("Done", { attrs: "data-modal-close" }) +
      "</div>",
    onMount: function (dialog) {
      const error = dialog.querySelector("[data-error]");
      dialog.querySelectorAll("[data-remove]").forEach(function (b) {
        b.addEventListener("click", async function () {
          b.disabled = true;
          try {
            await removeMember(folder.id, b.dataset.remove);
            b.closest("li").remove();
            toast(b.hasAttribute("data-invite")
              ? "Invitation to @" + b.dataset.name + " cancelled."
              : "@" + b.dataset.name + " no longer has access.");
            if (onChange) onChange();
          } catch (err) {
            b.disabled = false;
            error.textContent = "Couldn’t remove them. Please try again.";
          }
        });
      });
      const more = dialog.querySelector("[data-share-more]");
      if (more) more.addEventListener("click", function () { openShareDialog(folder, onChange); });
      const leave = dialog.querySelector("[data-leave]");
      if (leave) leave.addEventListener("click", async function () {
        leave.disabled = true;
        try {
          await leaveFolder(folder.id);
          closeModal();
          toast("You left “" + folder.title + "”.");
          location.hash = "#/folders";
        } catch (err) {
          leave.disabled = false;
          error.textContent = "Couldn’t leave the folder. Please try again.";
        }
      });
    }
  });
}

// Press and hold (about half a second) on a card opens its menu
export function onLongPress(el, handler) {
  let timer = null;
  let held = false;
  let startX = 0;
  let startY = 0;
  const cancel = function () { clearTimeout(timer); timer = null; };
  el.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    held = false;
    startX = e.clientX;
    startY = e.clientY;
    cancel();
    timer = setTimeout(function () { held = true; handler(); }, 550);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (type) {
    el.addEventListener(type, cancel);
  });
  // Scrolling (moving more than a few pixels) is not a hold
  el.addEventListener("pointermove", function (e) {
    if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) cancel();
  });
  // Right-click / long-press menu on phones
  el.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    cancel();
    held = true;
    handler();
  });
  // Don't also open the folder after a hold
  el.addEventListener("click", function (e) {
    if (held) { e.preventDefault(); e.stopPropagation(); held = false; }
  }, true);
}
