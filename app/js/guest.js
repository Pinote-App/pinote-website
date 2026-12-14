/* GUEST WORKSPACE
   Until sign-up is connected, visitors are guests. Their folders
   are private drafts kept in this browser. After a guest makes
   something, one small card invites them to create a free account.
   It only shows buttons that work today: while sign-up isn't
   ready it just says accounts are coming, with a "Got it" button.
   Dismissing it never deletes anything. */

import { isGuest, savedOnDevice, hasGuestDrafts, guestPromptDismissed, dismissGuestPrompt, signupReady } from "./store.js";
import { esc, btn, openModal, closeModal } from "./ui.js";

// Tapping "Guest" on the banner: sign up or sign in
export function openAccountPopup() {
  const ready = signupReady();
  const here = (location.hash.replace(/^#/, "").split("?")[0]) || "/folders";
  const next = "?next=" + encodeURIComponent(here);
  const keep = hasGuestDrafts();

  openModal({
    title: ready ? "Make Pinote yours" : "Accounts are coming soon",
    body:
      '<div class="account-pop">' +
        '<div class="account-pop-art" aria-hidden="true">' +
          '<span class="ap-folder c-pink">💌</span>' +
          '<span class="ap-folder c-yellow">✨</span>' +
          '<span class="ap-folder c-mint">📝</span>' +
        "</div>" +
        (ready
          ? "<p>With a free account your folders are safe on every device, and you can share them with friends by username.</p>" +
            (keep ? '<p class="account-pop-keep">✦ The folders you made as a guest come with you.</p>' : "") +
            '<div class="account-pop-actions">' +
              btn("Create a free account", { href: "#/signup" + next, attrs: "data-account-go" }) +
              btn("Sign in", { variant: "secondary", href: "#/signin" + next, attrs: "data-account-go" }) +
            "</div>" +
            '<button type="button" class="link-btn account-pop-later" data-modal-close>Keep exploring as a guest</button>'
          : "<p>Soon you’ll be able to sign in and keep your folders on every device. Until then, everything you make stays here on this device.</p>" +
            '<div class="account-pop-actions">' + btn("Got it", { attrs: "data-modal-close" }) + "</div>") +
      "</div>",
    onMount: function (dialog) {
      dialog.querySelectorAll("[data-account-go]").forEach(function (a) {
        a.addEventListener("click", function () { closeModal(); });
      });
    }
  });
}

// "Guest workspace · Saved on this device" (only if it really survives a reload)
export function guestLabel() {
  if (!isGuest()) return "";
  return savedOnDevice()
    ? "Guest workspace · Saved on this device"
    : "Guest workspace · Not saved: this browser can’t keep it after you close or reload the page";
}

export function guestNoteHTML() {
  const label = guestLabel();
  if (!label) return "";
  return '<p class="guest-note' + (savedOnDevice() ? "" : " guest-note--warn") + '">' + esc(label) + "</p>";
}

export function guestPromptHTML() {
  if (!isGuest() || !hasGuestDrafts() || guestPromptDismissed()) return "";

  const ready = signupReady();
  const text = ready
    ? "It’s saved on this device for now. With an account it’s safe everywhere, and we’ll bring this folder with you."
    : savedOnDevice()
      ? "Free accounts are coming soon. Until then, your folder stays here in your guest workspace on this device."
      : "Free accounts are coming soon. This browser can’t save your folder, so keep this page open while you write.";

  return '<aside class="guest-prompt" data-guest-prompt aria-label="Keep your folder">' +
    '<p class="guest-prompt-title">Create a free account to keep your folder.</p>' +
    '<p class="guest-prompt-text">' + esc(text) + "</p>" +
    '<div class="guest-prompt-actions">' +
      (ready
        ? btn("Not now", { variant: "secondary", small: true, attrs: "data-guest-dismiss" }) +
          btn("Create free account", { small: true, href: "#/signup?keep=1" })
        : btn("Got it", { variant: "secondary", small: true, attrs: "data-guest-dismiss" })) +
    "</div>" +
  "</aside>";
}

export function mountGuestPrompt(root) {
  const card = root.querySelector("[data-guest-prompt]");
  if (!card) return;
  card.querySelector("[data-guest-dismiss]").addEventListener("click", function () {
    dismissGuestPrompt();
    card.remove();
  });
}
