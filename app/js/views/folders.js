/* Folders: your home. Profile card, search, bell, your folders,
   and the create-folder flow in the approved order:
   name → color → emoji → Public or Private. */

import { CONFIG } from "../config.js";
import { getMyFolders, getSharedFolders, getInvitations, getNotifications, markNotificationsRead, acceptInvitation, declineInvitation, sharingReady, createFolder, isPlus, isGuest, folderCounts, getSession, getProfileEmoji, setProfileEmoji } from "../store.js";
import { openFolderMenu, onLongPress } from "../share.js";
import { esc, btn, iconBtn, icon, folderCard, openModal, closeModal, toast } from "../ui.js";
import { getPet, bannerPetHTML, mountBannerPet } from "../pet.js";
import { guestNoteHTML, guestPromptHTML, mountGuestPrompt, openAccountPopup } from "../guest.js";

const COLORS = ["pink", "yellow", "mint", "lavender", "sky", "peach"];
const GLITTER = ["glitter-silver", "glitter-pink", "glitter-purple", "glitter-mint", "glitter-gold", "glitter-blue"];
const EMOJIS = ["💡", "🎀", "🌷", "📚", "🎬", "☕", "✈️", "🍰", "🎧", "🌙", "🧸", "💌", "🛍️", "🌿", "🎨", "⭐", "📷", "🍓"];
const NAME_CHIPS = [
  { label: "Ideas", tone: "lavender" },
  { label: "Wishlist", tone: "pink" },
  { label: "Life Lately", tone: "mint" },
  { label: "Moodboard", tone: "yellow" }
];

// Emojis offered in the picker (any other emoji can be typed or pasted)
const PROFILE_EMOJIS = [
  { label: "Cute", list: ["🫧", "🎀", "💖", "💌", "🧸", "🌸", "🌷", "🦋", "🐰", "🐱", "🐻", "🐶", "🦢", "🍓", "🍒", "🌈"] },
  { label: "Christmas", list: ["🎄", "⛄", "❄️", "🎁", "🦌", "🍪", "☕", "🧣"] },
  { label: "Faces", list: ["😊", "🥰", "😌", "🤍", "😎", "🤓", "🥳", "😴"] },
  { label: "Things", list: ["📚", "🎧", "🎨", "📷", "🕯️", "🍰", "🌙", "⭐", "✨", "🪩", "🎬", "✈️"] }
];

// True if the text is exactly one emoji (including flags and
// combined emojis like 👩‍🎨)
function isOneEmoji(text) {
  const t = text.trim();
  if (!t) return false;
  let parts = [t];
  if (window.Intl && Intl.Segmenter) {
    parts = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(t));
  }
  return parts.length === 1 && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(t);
}

function avatarButton(emoji) {
  return '<button type="button" class="avatar-btn" data-avatar aria-label="' +
    (emoji ? "Your profile emoji " + esc(emoji) + ". Change it" : "Choose your profile emoji") + '">' +
    (emoji ? '<span class="avatar-emoji" aria-hidden="true">' + esc(emoji) + "</span>" : icon("smiley")) +
  "</button>";
}

function openEmojiPicker(onPick) {
  const current = getProfileEmoji();
  const body =
    '<p class="hint" style="margin-top:0">Pick one, or type any emoji you like.</p>' +
    '<label class="emoji-type"><span class="visually-hidden">Type or paste any emoji</span>' +
      '<input type="text" data-emoji-input placeholder="Type or paste any emoji" autocomplete="off" />' +
    "</label>" +
    '<p class="hint emoji-mac-tip">On a Mac, press Control + Command + Space to open every emoji.</p>' +
    '<p class="form-error" data-error role="alert"></p>' +
    PROFILE_EMOJIS.map(function (g) {
      return '<p class="emoji-group-label">' + esc(g.label) + "</p>" +
        '<div class="emoji-grid">' +
          g.list.map(function (e) {
            const first = g === PROFILE_EMOJIS[0] && e === g.list[0];
            return '<button type="button" data-pick="' + esc(e) + '" aria-label="' + esc(e) + '"' +
              (first ? " autofocus" : "") +
              (e === current ? ' aria-pressed="true"' : "") + ">" + esc(e) + "</button>";
          }).join("") +
        "</div>";
    }).join("") +
    '<div class="modal-actions">' +
      (current ? btn("Remove emoji", { variant: "secondary", attrs: "data-remove" }) : "") +
      btn("Use this emoji", { attrs: "data-use" }) +
    "</div>";

  openModal({
    title: "Choose your emoji",
    body: body,
    onMount: function (dialog) {
      const input = dialog.querySelector("[data-emoji-input]");
      const error = dialog.querySelector("[data-error]");
      const done = function (emoji) {
        closeModal();
        onPick(emoji);
      };
      dialog.querySelectorAll("[data-pick]").forEach(function (b) {
        b.addEventListener("click", function () { done(b.dataset.pick); });
      });
      const useTyped = function () {
        const typed = input.value.trim();
        if (!isOneEmoji(typed)) {
          error.textContent = typed ? "Please use just one emoji." : "Type an emoji, or pick one below.";
          input.focus();
          return;
        }
        done(typed);
      };
      dialog.querySelector("[data-use]").addEventListener("click", useTyped);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); useTyped(); }
      });
      input.addEventListener("input", function () { error.textContent = ""; });
      const remove = dialog.querySelector("[data-remove]");
      if (remove) remove.addEventListener("click", function () { done(""); });
    }
  });
}

export async function render(params, query) {

  const folders = await getMyFolders();
  const sharing = sharingReady();
  const shared = sharing ? await getSharedFolders() : [];
  let invitations = sharing ? await getInvitations() : [];
  let replies = sharing ? await getNotifications() : [];
  const unreadReplies = replies.filter(function (r) { return !r.read; }).length;
  const bellCount = invitations.length + unreadReplies;
  const counts = folderCounts();
  const session = getSession();
  const pinoteCount = folders.reduce(function (sum, f) { return sum + f.count; }, 0);

  const html =
    '<section class="profile-card" aria-label="Your profile">' +
      "<div>" +
        '<span class="stat"><strong>0</strong>followers</span>' +
        '<span class="stat"><strong>0</strong>following</span>' +
      "</div>" +
      '<div class="who">' +
        avatarButton(getProfileEmoji()) +
        '<div class="who-row">' +
          (isGuest()
            ? '<button type="button" class="handle handle--guest" data-guest-handle aria-haspopup="dialog">Guest<span class="handle-hint">Sign in</span></button>'
            : '<span class="handle">@' + esc(session.username) + "</span>") +
          '<span class="banner-pet-strip">' + bannerPetHTML(getPet(), "Your") + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="stats-right">' +
        '<span class="stat"><strong>' + esc(counts.folders) + "</strong>folders</span>" +
        '<span class="stat"><strong>' + esc(pinoteCount) + "</strong>pinotes</span>" +
      "</div>" +
    "</section>" +
    guestNoteHTML() +
    guestPromptHTML() +

    '<div class="search-row">' +
      '<label class="search">' +
        icon("search") +
        '<span class="visually-hidden">Search your folders</span>' +
        '<input type="search" placeholder="Search" data-search autocomplete="off" />' +
      "</label>" +
      '<span class="bell-wrap">' +
        iconBtn("bell", bellCount ? "Notifications: " + bellCount + " new" : "Notifications", { variant: "grey", attrs: "data-bell" }) +
        (bellCount ? '<span class="bell-badge" aria-hidden="true">' + esc(bellCount) + "</span>" : "") +
      "</span>" +
    "</div>" +

    (!isPlus() && counts.folders > counts.limit
      ? '<p class="page-sub" style="margin:-6px 4px 14px">' + esc(counts.limit) + " folders are open on Pinote Free. The rest are locked, but safe.</p>"
      : "") +

    '<div class="folder-grid" data-grid>' +
      '<button type="button" class="fcard fcard--add" data-new-folder aria-label="New folder">' +
        '<span class="plus-circle">' + icon("plus") + "</span>" +
      "</button>" +
      folders.map(function (f) {
        if (!sharing) return '<div data-folder-name="' + esc(f.title.toLowerCase()) + '">' + folderCard(f) + "</div>";
        const n = f.count + (f.count === 1 ? " pinote" : " pinotes");
        return '<div class="fcard-wrap" data-folder-name="' + esc(f.title.toLowerCase()) + '" data-folder-id="' + esc(f.id) + '">' +
          folderCard(f, f.memberCount ? { foot: "👥 Shared · " + n } : {}) +
          '<button type="button" class="fcard-more" data-folder-more aria-label="More options for ' + esc(f.title) + '">' + icon("more") + "</button>" +
        "</div>";
      }).join("") +
    "</div>" +

    (sharing
      ? '<section class="shared-with-me" aria-labelledby="shared-title">' +
          '<h2 class="section-title" id="shared-title">Shared with me</h2>' +
          (shared.length
            ? '<div class="folder-grid">' +
                shared.map(function (f) {
                  return '<div class="fcard-wrap" data-folder-name="' + esc(f.title.toLowerCase()) + '" data-shared-id="' + esc(f.id) + '">' +
                    folderCard(f, { foot: "by @" + f.owner.username }) +
                  "</div>";
                }).join("") +
              "</div>"
            : '<p class="empty shared-empty">When someone shares a folder with you, it shows up here.</p>') +
        "</section>"
      : "") +
    '<p class="empty" data-no-results hidden style="margin-top:16px">No folders match your search.</p>';

  return {
    html: html,
    title: "Folders",
    mount: function (root) {

      // Search your own folders by name
      const search = root.querySelector("[data-search]");
      const noResults = root.querySelector("[data-no-results]");
      search.addEventListener("input", function () {
        const q = search.value.trim().toLowerCase();
        let shown = 0;
        root.querySelectorAll("[data-folder-name]").forEach(function (el) {
          const match = !q || el.dataset.folderName.indexOf(q) !== -1;
          el.hidden = !match;
          if (match) shown += 1;
        });
        root.querySelector("[data-new-folder]").hidden = Boolean(q);
        noResults.hidden = !q || shown > 0;
      });

      // Profile emoji: tap it to choose any emoji
      root.querySelector(".who").addEventListener("click", function (e) {
        if (!e.target.closest("[data-avatar]")) return;
        openEmojiPicker(function (emoji) {
          setProfileEmoji(emoji);
          root.querySelector("[data-avatar]").outerHTML = avatarButton(emoji);
          root.querySelector("[data-avatar]").focus();
          toast(emoji ? "Profile emoji updated " + emoji : "Profile emoji removed");
        });
      });

      // Notifications: folder invitations to accept or decline
      const refresh = function () { window.dispatchEvent(new HashChangeEvent("hashchange")); };
      const inviteHTML = function (inv) {
        return '<li class="invite" data-invite="' + esc(inv.folderId) + '">' +
          '<span class="invite-folder c-' + esc(inv.color || "lavender") + '" aria-hidden="true">' + esc(inv.emoji || "📁") + "</span>" +
          '<div class="invite-text">' +
            "<p><strong>@" + esc(inv.from) + "</strong> invited you to edit <strong>" + esc(inv.title) + "</strong></p>" +
            '<div class="invite-actions">' +
              btn("Decline", { small: true, variant: "secondary", attrs: "data-decline" }) +
              btn("Accept", { small: true, attrs: "data-accept" }) +
            "</div>" +
          "</div>" +
        "</li>";
      };
      // Replies to invitations you sent
      const replyHTML = function (r) {
        const accepted = r.kind === "invite_accepted";
        return '<li class="invite invite--reply' + (r.read ? "" : " is-new") + '">' +
          '<span class="invite-folder c-' + esc(r.color || "lavender") + '" aria-hidden="true">' + esc(r.emoji || "📁") + "</span>" +
          '<div class="invite-text">' +
            "<p><strong>@" + esc(r.from) + "</strong> " + (accepted ? "accepted" : "declined") +
              " your invitation to <strong>" + esc(r.title) + "</strong>" +
              (accepted ? " ✦ They can edit it now." : ".") + "</p>" +
            (r.read ? "" : '<span class="invite-new">New</span>') +
          "</div>" +
        "</li>";
      };
      const bellBody = function () {
        if (!invitations.length && !replies.length) return "<p>No notifications yet.</p>";
        return (invitations.length
            ? '<ul class="invite-list" data-invites>' + invitations.map(inviteHTML).join("") + "</ul>" +
              '<p class="form-error" data-error role="alert"></p>'
            : "") +
          (replies.length
            ? (invitations.length ? '<h3 class="invite-heading">Earlier</h3>' : "") +
              '<ul class="invite-list">' + replies.map(replyHTML).join("") + "</ul>"
            : "");
      };
      const openBell = function () {
        if (replies.some(function (r) { return !r.read; })) {
          markNotificationsRead().catch(function () {});
        }
        openModal({
          title: "Notifications",
          body: bellBody(),
          onMount: function (dialog) {
            const error = dialog.querySelector("[data-error]");
            dialog.querySelectorAll("[data-invite]").forEach(function (li) {
              const inv = invitations.find(function (i) { return i.folderId === li.dataset.invite; });
              const done = function (message) {
                invitations = invitations.filter(function (i) { return i !== inv; });
                li.remove();
                toast(message);
                if (!invitations.length) {
                  const list = dialog.querySelector("[data-invites]");
                  if (replies.length) list.remove();
                  else list.outerHTML = "<p>No notifications yet.</p>";
                  const heading = dialog.querySelector(".invite-heading");
                  if (heading) heading.remove();
                }
              };
              li.querySelector("[data-accept]").addEventListener("click", async function (e) {
                e.currentTarget.disabled = true;
                try {
                  await acceptInvitation(inv.folderId);
                  done("You joined “" + inv.title + "” ✦ It’s under Shared with me.");
                } catch (err) {
                  error.textContent = err.message || "Couldn’t accept. Please try again.";
                  e.currentTarget.disabled = false;
                }
              });
              li.querySelector("[data-decline]").addEventListener("click", async function (e) {
                e.currentTarget.disabled = true;
                try {
                  await declineInvitation(inv.folderId);
                  done("Invitation declined.");
                } catch (err) {
                  error.textContent = "Couldn’t decline. Please try again.";
                  e.currentTarget.disabled = false;
                }
              });
            });
          }
        });
        // Show the new state (Shared with me, badge) once the pop-up closes
        if (sharing) {
          const root2 = document.getElementById("modal-root");
          const watcher = new MutationObserver(function () {
            if (!root2.firstChild) { watcher.disconnect(); refresh(); }
          });
          watcher.observe(root2, { childList: true });
        }
      };
      root.querySelector("[data-bell]").addEventListener("click", openBell);
      if (query && query.get("notifications")) {
        history.replaceState(null, "", "#/folders");
        openBell();
      }

      mountGuestPrompt(root);
      const guestHandle = root.querySelector("[data-guest-handle]");
      if (guestHandle) guestHandle.addEventListener("click", openAccountPopup);

      const newFolder = function () {
        if (!isPlus() && folderCounts().folders >= CONFIG.limits.freeFolders) {
          openModal({
            title: "You’ve used your 3 free folders",
            body:
              "<p>Pinote Plus gives you unlimited folders, and everything you’ve made stays right where it is.</p>" +
              '<div class="modal-actions">' +
                btn("Maybe later", { variant: "secondary", attrs: "data-modal-close" }) +
                btn("See Pinote Plus", { href: "#/plus", attrs: "data-modal-close" }) +
              "</div>"
          });
          return;
        }
        createFolderFlow();
      };

      root.querySelector("[data-new-folder]").addEventListener("click", newFolder);

      // Your folders: ⋯ button or press and hold → Open / Share / Who has access
      if (sharing) {
        const refresh = function () { window.dispatchEvent(new HashChangeEvent("hashchange")); };
        root.querySelectorAll("[data-folder-id]").forEach(function (wrap) {
          const folder = folders.find(function (f) { return f.id === wrap.dataset.folderId; });
          const open = function () { openFolderMenu(folder, { onChange: refresh }); };
          wrap.querySelector("[data-folder-more]").addEventListener("click", open);
          onLongPress(wrap.querySelector(".fcard"), open);
        });
        root.querySelectorAll("[data-shared-id]").forEach(function (wrap) {
          const folder = shared.find(function (f) { return f.id === wrap.dataset.sharedId; });
          onLongPress(wrap.querySelector(".fcard"), function () { openFolderMenu(folder, { onChange: refresh }); });
        });
      }

      // "Make my own folder" from the intro game opens the steps right away
      if (query && query.get("new")) {
        history.replaceState(null, "", "#/folders");
        newFolder();
      }

      // New invitations and replies show up without reloading (every 15 s)
      let poll = null;
      if (sharing) {
        poll = setInterval(async function () {
          if (document.hidden || document.querySelector(".modal")) return;
          try {
            const now = await getInvitations();
            const nowReplies = await getNotifications();
            const key = function (list) { return list.map(function (i) { return i.folderId; }).join(","); };
            const unread = function (list) { return list.filter(function (r) { return !r.read; }).map(function (r) { return r.id; }).join(","); };
            if (key(now) !== key(invitations) || unread(nowReplies) !== unread(replies)) refresh();
          } catch (err) {}
        }, 15000);
      }

      // The pet waves (and sometimes walks) next to your name
      const stopPet = mountBannerPet(root);
      return function () {
        if (poll) clearInterval(poll);
        if (typeof stopPet === "function") stopPet();
      };
    }
  };
}


/* ---------- Create folder (4 steps) ----------
   Also used by the intro game (practice mode):
   opts.chips: name suggestions, opts.onCreate(draft): what to do
   instead of saving a real folder. */

export function createFolderFlow(opts) {

  const o = opts || {};
  const chips = o.chips || NAME_CHIPS;
  // Guests (no account yet) can only make private folders
  const canPublic = !isGuest() && !o.practice;
  const draft = { title: "", color: "lavender", emoji: "", visibility: "private" };
  let step = 1;

  const preview = function () {
    return '<div class="preview-folder" data-preview>' +
      folderCard({
        title: draft.title, color: draft.color, emoji: draft.emoji,
        isMine: true, count: 0, visibility: draft.visibility
      }, { static: true }) +
      "</div>";
  };

  const show = function () {

    let title;
    let body;

    if (step === 1) {
      title = "Name your folder";
      body =
        '<label class="visually-hidden" for="folder-name">Folder name</label>' +
        '<input id="folder-name" class="text-input" placeholder="Type here..." maxlength="60" value="' + esc(draft.title) + '" autofocus />' +
        '<div class="chips">' +
          chips.map(function (c) {
            return '<button type="button" class="chip chip--' + c.tone + '" data-chip="' + esc(c.label) + '">' + esc(c.label) + "</button>";
          }).join("") +
        "</div>" +
        '<p class="form-error" data-error role="alert"></p>' +
        '<div class="modal-actions">' + btn("Next: Pick a Color", { block: true, attrs: "data-next" }) + "</div>";
    }

    if (step === 2) {
      title = "Pick a color";
      body =
        '<div class="swatches" role="radiogroup" aria-label="Folder colors">' +
          COLORS.map(function (c) { return swatch(c, false); }).join("") +
        "</div>" +
        '<div class="swatches" role="radiogroup" aria-label="Glitter finishes, Pinote Plus">' +
          GLITTER.map(function (c) { return swatch(c, true); }).join("") +
        "</div>" +
        preview() +
        '<div class="modal-actions">' +
          btn("Back", { variant: "secondary", attrs: "data-back" }) +
          btn("Next", { attrs: "data-next" }) +
        "</div>";
    }

    if (step === 3) {
      title = "Pick an emoji";
      body =
        '<div class="emoji-grid" role="radiogroup" aria-label="Folder emoji">' +
          EMOJIS.map(function (e) {
            return '<button type="button" role="radio" aria-checked="' + (draft.emoji === e) + '" data-emoji="' + esc(e) + '" aria-label="' + esc(e) + '">' + esc(e) + "</button>";
          }).join("") +
        "</div>" +
        preview() +
        '<div class="modal-actions">' +
          btn("Back", { variant: "secondary", attrs: "data-back" }) +
          btn(o.practice ? "Create folder" : draft.emoji ? "Next" : "Skip", { attrs: "data-next" }) +
        "</div>";
    }

    if (step === 4) {
      title = "Public or Private?";
      body =
        '<div class="choice-list" role="radiogroup" aria-label="Who can see this folder">' +
          choice("private", "🔒 Private", "Only you can see this folder.") +
          (canPublic
            ? choice("public", "🌍 Public", "People can find it on your profile.")
            : choice("public", "🌍 Public", o.practice ? "Not in practice mode." : "Needs a free account. Coming soon.", true)) +
        "</div>" +
        '<p class="form-error" data-error role="alert"></p>' +
        '<div class="modal-actions">' +
          btn("Back", { variant: "secondary", attrs: "data-back" }) +
          btn("Create", { attrs: "data-next" }) +
        "</div>";
    }

    openModal({
      title: title,
      body: '<p class="visually-hidden">Step ' + step + " of 4</p>" + body,
      onMount: mountStep
    });
  };

  const swatch = function (c, glitter) {
    const locked = glitter && !isPlus();
    return '<span class="swatch-wrap">' +
      '<button type="button" role="radio" class="swatch c-' + c + (glitter ? " swatch--glitter" : "") + '"' +
        ' aria-checked="' + (draft.color === c) + '" data-color="' + c + '"' +
        (locked ? ' data-locked="true"' : "") +
        ' aria-label="' + esc(c.replace("glitter-", "glitter ")) + (glitter ? ", Pinote Plus" : "") + '"></button>' +
      (glitter ? '<span class="crown" aria-hidden="true">♛</span>' : "") +
      "</span>";
  };

  const choice = function (value, label, hint, disabled) {
    return '<button type="button" role="radio" class="choice" aria-checked="' + (draft.visibility === value) + '" data-visibility="' + value + '"' + (disabled ? " disabled" : "") + ">" +
      "<span><strong>" + esc(label) + "</strong><span>" + esc(hint) + "</span></span></button>";
  };

  const refreshPreview = function (dialog) {
    const box = dialog.querySelector("[data-preview]");
    if (box) box.outerHTML = preview();
  };

  const mountStep = function (dialog) {

    const next = dialog.querySelector("[data-next]");
    const back = dialog.querySelector("[data-back]");
    const error = dialog.querySelector("[data-error]");

    if (back) back.addEventListener("click", function () { step -= 1; show(); });

    if (step === 1) {
      const input = dialog.querySelector("#folder-name");
      dialog.querySelectorAll("[data-chip]").forEach(function (chip) {
        chip.addEventListener("click", function () {
          input.value = chip.dataset.chip;
          input.focus();
        });
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") next.click();
      });
      next.addEventListener("click", function () {
        const value = input.value.trim();
        if (!value) {
          error.textContent = "Give your folder a name first.";
          input.focus();
          return;
        }
        draft.title = value;
        step = 2;
        show();
      });
    }

    if (step === 2) {
      dialog.querySelectorAll("[data-color]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (b.dataset.locked) {
            toast("Glitter finishes are a Pinote Plus perk ✦");
            return;
          }
          draft.color = b.dataset.color;
          dialog.querySelectorAll("[data-color]").forEach(function (x) {
            x.setAttribute("aria-checked", String(x === b));
          });
          refreshPreview(dialog);
        });
      });
      next.addEventListener("click", function () { step = 3; show(); });
    }

    if (step === 3) {
      dialog.querySelectorAll("[data-emoji]").forEach(function (b) {
        b.addEventListener("click", function () {
          draft.emoji = draft.emoji === b.dataset.emoji ? "" : b.dataset.emoji;
          dialog.querySelectorAll("[data-emoji]").forEach(function (x) {
            x.setAttribute("aria-checked", String(x.dataset.emoji === draft.emoji));
          });
          if (!o.practice) next.querySelector("span:last-child").textContent = draft.emoji ? "Next" : "Skip";
          refreshPreview(dialog);
        });
      });
      next.addEventListener("click", function () {
        // Practice (Hawaii game): the folder appears right after the emoji
        if (o.practice && o.onCreate) {
          closeModal();
          o.onCreate(Object.assign({}, draft));
          return;
        }
        step = 4;
        show();
      });
    }

    if (step === 4) {
      dialog.querySelectorAll("[data-visibility]").forEach(function (b) {
        b.addEventListener("click", function () {
          draft.visibility = b.dataset.visibility;
          dialog.querySelectorAll("[data-visibility]").forEach(function (x) {
            x.setAttribute("aria-checked", String(x === b));
          });
        });
      });
      next.addEventListener("click", async function () {
        if (o.onCreate) {
          closeModal();
          o.onCreate(Object.assign({}, draft));
          return;
        }
        try {
          const id = await createFolder(draft);
          closeModal();
          toast("Folder created ✦");
          location.hash = "#/folder/" + encodeURIComponent(id);
        } catch (err) {
          error.textContent = err.code === "limit"
            ? "You’ve used your 3 free folders."
            : err.code === "plus_required"
              ? "Glitter finishes need Pinote Plus."
              : "Couldn’t create the folder. Please try again.";
        }
      });
    }
  };

  show();
}
