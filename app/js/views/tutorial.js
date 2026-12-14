/* HOW PINOTE WORKS: the Hawaii intro game (#/tutorial)

   Mom and Dad are planning a family trip to Hawaii:
   1. Mom: make a Hawaii folder (the real 4 folder steps).
      A real folder card appears; tap it to open it.
   2. Dad: a Packing list pinote.  3. Mom: Places to visit.
      Tap the ready-made choices, no typing needed.
   4. Dad: share the folder. Press and hold the card (phones)
      or use ⋯ → Share → pick @hawaii.mom and @hawaii.dad → Can edit.
      Then Mom adds a "Breakfast spot" pinote herself.

   Messages arrive one at a time, each with one soft pop (when
   the browser allows sound). Everything stays in this practice space with
   pretend accounts: nothing is saved or really shared. */

import { esc, btn, iconBtn, icon, folderCard, openModal, closeModal } from "../ui.js";
import { createFolderFlow } from "./folders.js";
import { messagePop } from "../sound.js";

const FAMILY = {
  mom: { name: "Mom", face: "👩", user: "hawaii.mom" },
  dad: { name: "Dad", face: "👨", user: "hawaii.dad" }
};

const REQUESTS = [
  {
    who: "dad",
    ask: "Can you add a Packing list pinote to our folder? Tap my ideas, or add your own.",
    title: "Packing list",
    items: ["Sunscreen", "Sunglasses", "Swimsuit"],
    placeholder: "Tap Dad’s ideas, or write your own…",
    need: "Tap one of Dad’s ideas (or write your own) first."
  },
  {
    who: "mom",
    ask: "What places do we want to visit? Tap a few, or add your own.",
    title: "Places to visit",
    items: ["A café for breakfast", "A beach at sunset", "A botanical garden"],
    placeholder: "Tap Mom’s ideas, or write your own…",
    need: "Tap one of Mom’s ideas (or write your own) first."
  }
];

const TYPING_MS = 800;   // "…" bubble before each message
const GAP_MS = 450;      // pause between two messages in a row

export async function render() {

  const html =
    '<div class="title-row">' +
      iconBtn("back", "Back to Explore", { attrs: "data-back" }) +
      "<h1>How Pinote works</h1>" +
    "</div>" +
    '<p class="page-sub tut-sub">A tiny practice trip to Hawaii. Nothing here is saved or really shared.</p>' +
    '<div class="tut">' +
      '<section class="tut-chat-box" aria-label="Family chat">' +
        '<p class="tut-chat-head">Family chat</p>' +
        '<ol class="tut-chat" data-chat aria-live="polite"></ol>' +
      "</section>" +
      '<section class="tut-desk" aria-labelledby="tut-desk-label">' +
        '<p class="tut-desk-label" id="tut-desk-label">Practice space · not saved</p>' +
        '<div data-desk></div>' +
      "</section>" +
    "</div>";

  return { html: html, title: "How Pinote works", mount: mount };
}

function mount(root) {

  try { localStorage.setItem("pinoteTutorial", "played"); } catch (e) {}

  const chat = root.querySelector("[data-chat]");
  const desk = root.querySelector("[data-desk]");

  // stage: "folder" → "note" (state.req = 0, 1) → "share" → "shared" → "done"
  // view:  "grid" (folder card) | "folder" (open) | "editor" (paper)
  const state = {
    stage: "folder", view: "grid", req: 0,
    folder: null, notes: [], draft: null, editing: null, shared: false
  };

  let alive = true;
  let queue = Promise.resolve();

  root.querySelector("[data-back]").addEventListener("click", function () {
    location.hash = "#/explore";
  });


  /* ---------- Chat: one message at a time ---------- */

  const wait = function (ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  };

  // messages: [[who, text, requestIndex?], …]
  function talk(messages) {
    queue = queue.then(async function () {
      for (const m of messages) {
        if (!alive) return;
        const typing = document.createElement("li");
        typing.className = "tut-msg tut-msg--" + m[0] + " is-typing";
        typing.setAttribute("aria-hidden", "true");
        typing.innerHTML = '<span class="tut-face">' + FAMILY[m[0]].face + '</span><div class="tut-bubble"><span class="tut-dots"><i></i><i></i><i></i></span></div>';
        chat.appendChild(typing);
        chat.scrollTop = chat.scrollHeight;
        await wait(TYPING_MS);
        typing.remove();
        if (!alive) return;
        addBubble(m[0], m[1], m[2]);
        await wait(GAP_MS);
      }
    });
    return queue;
  }

  function addBubble(who, text, reqIndex) {
    const person = FAMILY[who];
    const li = document.createElement("li");
    li.className = "tut-msg tut-msg--" + who;
    li.innerHTML =
      '<span class="tut-face" aria-hidden="true">' + person.face + "</span>" +
      '<div class="tut-bubble"><strong>' + esc(person.name) + "</strong>" + esc(text) +
        (reqIndex != null ? chipsHTML(reqIndex) : "") +
      "</div>";
    chat.appendChild(li);
    chat.scrollTop = chat.scrollHeight;
    syncChips();
    messagePop();   // only new bubbles pop; old ones stay quiet
  }


  /* ---------- Ready-made choices ---------- */

  function chipsHTML(i) {
    return '<div class="tut-chips" data-req="' + i + '">' +
      REQUESTS[i].items.map(function (item) {
        return '<button type="button" class="tut-chip" data-item="' + esc(item) + '" aria-pressed="false">+ ' + esc(item) + "</button>";
      }).join("") +
      '<button type="button" class="tut-chip tut-chip--own" data-own>Add your own</button>' +
    "</div>";
  }

  function chosen() {
    if (!state.draft) return [];
    const lines = state.draft.text.split("\n").map(function (l) { return l.trim(); });
    return REQUESTS[state.req].items.filter(function (item) { return lines.indexOf(item) !== -1; });
  }

  // Only the current request's choices work; earlier ones are greyed out
  function syncChips() {
    const picked = chosen();
    root.querySelectorAll(".tut-chips").forEach(function (group) {
      const active = state.stage === "note" && Number(group.dataset.req) === state.req;
      group.classList.toggle("is-done", !active);
      group.querySelectorAll("button").forEach(function (b) {
        b.disabled = !active;
        if (b.dataset.item) b.setAttribute("aria-pressed", String(active && picked.indexOf(b.dataset.item) !== -1));
      });
    });
  }

  function newDraft() {
    state.draft = { title: REQUESTS[state.req].title, text: "" };
  }

  // Tapping a choice adds it to the pinote (or takes it out again)
  function toggleItem(item) {
    if (state.view !== "editor" || state.editing !== null) openDraft();
    let lines = state.draft.text.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    lines = lines.indexOf(item) === -1 ? lines.concat(item) : lines.filter(function (l) { return l !== item; });
    state.draft.text = lines.join("\n");
    const text = desk.querySelector("[data-text]");
    if (text) text.value = state.draft.text;
    const error = desk.querySelector("[data-error]");
    if (error) error.textContent = "";
    syncChips();
  }

  root.addEventListener("click", function (e) {
    const chip = e.target.closest("[data-item]");
    if (chip && !chip.disabled) { toggleItem(chip.dataset.item); return; }
    const own = e.target.closest("[data-own]");
    if (own && !own.disabled) {
      openDraft();
      const text = desk.querySelector("[data-text]");
      text.focus();
      text.setSelectionRange(text.value.length, text.value.length);
    }
  });


  /* ---------- The practice space ---------- */

  function sharedPeople() {
    if (!state.shared) return "";
    return '<ul class="tut-people" aria-label="Shared with">' +
      ["mom", "dad"].map(function (k) {
        return '<li><span aria-hidden="true">' + FAMILY[k].face + "</span>@" + FAMILY[k].user + ' <span class="tut-access">Can edit</span></li>';
      }).join("") +
    "</ul>";
  }

  // Compact colored header: shows which folder you're in
  function folderBand(withBack) {
    const f = state.folder;
    return '<div class="tut-band c-' + esc(f.color) + '">' +
      (f.color.indexOf("glitter") === 0 ? '<span class="tut-band-glitter fcard-layer--glitter" aria-hidden="true"></span>' : "") +
      (withBack ? iconBtn("back", "Back to the folder card", { attrs: "data-close" }) : "") +
      '<h2 class="tut-band-title">' + (f.emoji ? '<span aria-hidden="true">' + esc(f.emoji) + "</span> " : "") + esc(f.title) + "</h2>" +
      (withBack && state.stage === "note" ? iconBtn("plus", "New pinote", { variant: "add", attrs: "data-add" }) : "") +
    "</div>";
  }

  function countText() {
    return state.notes.length + (state.notes.length === 1 ? " pinote" : " pinotes");
  }

  function finishBox() {
    return '<div class="tut-finish" data-finish>' +
      "<h2>You did it! 🌺</h2>" +
      "<p>You made a folder, wrote two pinotes and shared it with your family, and Mom added one too. That’s Pinote.</p>" +
      '<div class="modal-actions">' +
        btn("Back to Explore", { variant: "secondary", href: "#/explore" }) +
        btn("Make my own folder", { href: "#/folders?new=1" }) +
      "</div>" +
    "</div>";
  }

  const canShare = function () { return state.stage !== "folder" && state.stage !== "note"; };

  function render() {

    // 1. Before the folder exists: the + tile
    if (!state.folder) {
      desk.innerHTML =
        '<div class="folder-grid">' +
          '<button type="button" class="fcard fcard--add" data-new-folder aria-label="New folder (practice)">' +
            '<span class="plus-circle">' + icon("plus") + "</span>" +
          "</button>" +
        "</div>";
      desk.querySelector("[data-new-folder]").addEventListener("click", makeFolder);
      return;
    }

    const f = state.folder;

    // 2. The folder card (same design as the Folders page)
    if (state.view === "grid") {
      const card = folderCard(
        { title: f.title, color: f.color, emoji: f.emoji, isMine: true, count: state.notes.length, visibility: "private" },
        { static: true, foot: state.shared ? "Shared · " + countText() : null }
      );
      desk.innerHTML =
        '<div class="tut-folder-wrap">' +
          '<button type="button" class="tut-folder-btn" data-open aria-label="Open the ' + esc(f.title) + " folder, " + esc(countText()) + '"' +
            (canShare() ? ' aria-haspopup="dialog" aria-describedby="tut-hold-hint"' : "") + ">" + card + "</button>" +
          (canShare() ? iconBtn("more", "Folder menu: open or share", { variant: "grey", attrs: "data-more" }) : "") +
        "</div>" +
        sharedPeople() +
        (state.stage === "note" ? '<p class="tut-hint">👆 Tap the folder to open it.</p>' : "") +
        (state.stage === "share"
          ? '<p class="tut-hint" id="tut-hold-hint">📱 On a phone, <strong>press and hold</strong> the folder to open its menu. Or use the <strong>⋯</strong> button.</p>'
          : canShare() ? '<p class="visually-hidden" id="tut-hold-hint">Press and hold, or use the menu button, to share.</p>' : "") +
        (state.stage === "done" ? finishBox() : "");
      mountCard();
      return;
    }

    // 3. The open folder
    if (state.view === "folder") {
      desk.innerHTML =
        folderBand(true) +
        '<div class="folder-info"><span class="pill">' + (state.shared ? "Shared" : "Private") + " · " + esc(countText()) + "</span></div>" +
        sharedPeople() +
        (state.notes.length
          ? '<div class="pinote-grid">' +
              state.notes.map(function (n, i) {
                return '<button type="button" class="pcard tut-pcard" data-note="' + i + '">' +
                  '<h3 class="pcard-title">' + esc(n.title) + "</h3>" +
                  (n.by ? '<div class="pcard-meta">Added by @' + esc(FAMILY[n.by].user) + "</div>" : "") +
                  '<p class="pcard-text">' + esc(n.text.split("\n").join(" · ")) + "</p>" +
                "</button>";
              }).join("") +
            "</div>"
          : '<div class="empty tut-empty">This folder is empty. Tap + to write your first pinote ✦</div>') +
        (state.stage === "share" ? '<p class="tut-hint">Go back to the folder card to share it.</p>' : "") +
        (state.stage === "done" ? finishBox() : "");
      desk.querySelector("[data-close]").addEventListener("click", function () { show("grid"); });
      const add = desk.querySelector("[data-add]");
      if (add) add.addEventListener("click", function () { openDraft(); });
      desk.querySelectorAll("[data-note]").forEach(function (b) {
        b.addEventListener("click", function () { openNote(Number(b.dataset.note)); });
      });
      return;
    }

    // 4. The paper (a new requested pinote, or one you open again)
    const editingOld = state.editing !== null;
    const note = editingOld ? state.notes[state.editing] : state.draft;
    const r = REQUESTS[state.req];
    desk.innerHTML =
      '<p class="tut-going">Writing in</p>' +
      folderBand(false) +
      '<article class="paper tut-paper">' +
        '<header class="paper-head">' +
          iconBtn("back", "Back to the folder", { variant: "paper", attrs: "data-cancel" }) +
          '<label class="visually-hidden" for="tut-title">Title</label>' +
          '<input id="tut-title" class="paper-title-input" value="' + esc(note.title) + '" maxlength="80" data-title />' +
        "</header>" +
        '<div class="paper-body">' +
          '<label class="visually-hidden" for="tut-text">Pinote text</label>' +
          '<textarea id="tut-text" rows="6" placeholder="' + esc(editingOld ? "" : r.placeholder) + '" data-text>' + esc(note.text) + "</textarea>" +
        "</div>" +
      "</article>" +
      (editingOld ? "" : '<p class="tut-chips-label">' + esc(FAMILY[r.who].name) + "’s ideas: tap to add</p>" + chipsHTML(state.req)) +
      '<p class="form-error" data-error role="alert"></p>' +
      '<div class="modal-actions">' +
        btn("Back to the folder", { variant: "secondary", attrs: "data-cancel" }) +
        btn(editingOld ? "Save changes" : "Save pinote", { attrs: "data-save" }) +
      "</div>";

    const title = desk.querySelector("[data-title]");
    const text = desk.querySelector("[data-text]");
    if (!editingOld) {
      title.addEventListener("input", function () { state.draft.title = title.value; });
      text.addEventListener("input", function () {
        state.draft.text = text.value;
        desk.querySelector("[data-error]").textContent = "";
        syncChips();
      });
    }
    desk.querySelectorAll("[data-cancel]").forEach(function (b) {
      b.addEventListener("click", function () { show("folder"); });
    });
    desk.querySelector("[data-save]").addEventListener("click", function () {
      const value = text.value.trim();
      if (editingOld) {
        state.notes[state.editing].title = title.value.trim() || state.notes[state.editing].title;
        state.notes[state.editing].text = value || state.notes[state.editing].text;
        show("folder");
        return;
      }
      if (!value) {
        desk.querySelector("[data-error]").textContent = r.need;
        return;
      }
      saveDraft(title.value.trim() || r.title, value);
    });
    syncChips();
  }

  // On phones the practice space sits below the chat: scroll just enough
  // that the folder card (or the open folder's colored header) is fully
  // visible above the tab bar, keeping the chat in view where possible.
  function reveal() {
    const target = desk.querySelector(state.view === "grid" ? "[data-open]" : ".tut-band");
    if (!target) return;
    target.scrollIntoView({ block: "nearest" });
  }

  function show(view) {
    state.view = view;
    if (view !== "editor") state.editing = null;
    render();
    reveal();
    const focusEl =
      view === "grid" ? desk.querySelector("[data-open]") :
      view === "folder" ? desk.querySelector("[data-add], [data-close]") : null;
    if (focusEl) focusEl.focus({ preventScroll: true });
  }

  function openDraft() {
    if (state.stage !== "note") return;
    if (!state.draft) newDraft();
    state.editing = null;
    state.view = "editor";
    render();
    reveal();
  }

  function openNote(i) {
    state.editing = i;
    state.view = "editor";
    render();
    reveal();
  }

  function saveDraft(title, text) {
    state.notes.push({ title: title, text: text, by: null });
    state.draft = null;
    show("folder");

    if (state.req === 0) {
      state.req = 1;
      newDraft();
      syncChips();
      talk([
        ["dad", "That’s everything! Well… I might pack two hats 😄"],
        ["mom", REQUESTS[1].ask, 1]
      ]);
    } else {
      state.stage = "share";
      syncChips();
      talk([
        ["dad", "Can you share the Hawaii folder with us?"],
        ["mom", "I’ll add a breakfast spot!"]
      ]).then(function () {
        // Back to the folder card for the sharing step
        if (alive && state.stage === "share" && state.view !== "editor") show("grid");
      });
    }
  }


  /* ---------- Folder card: open, press and hold, ⋯ menu ---------- */

  function mountCard() {
    const card = desk.querySelector("[data-open]");
    let timer = null;
    let held = false;

    card.addEventListener("pointerdown", function () {
      held = false;
      if (!canShare()) return;
      timer = setTimeout(function () { held = true; openMenu(); }, 550);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      card.addEventListener(ev, function () { clearTimeout(timer); });
    });
    // Long press on phones and right-click / menu key on computers
    card.addEventListener("contextmenu", function (e) {
      if (!canShare()) return;
      e.preventDefault();
      clearTimeout(timer);
      if (!held) { held = true; openMenu(); }
    });
    card.addEventListener("click", function () {
      if (held) { held = false; return; }
      show("folder");
    });

    const more = desk.querySelector("[data-more]");
    if (more) more.addEventListener("click", openMenu);
  }

  function openMenu() {
    if (document.querySelector("#modal-root .modal")) return;
    openModal({
      title: (state.folder.emoji ? state.folder.emoji + " " : "") + state.folder.title,
      body:
        '<div class="tut-menu">' +
          '<button type="button" class="choice" data-menu-open><span><strong>📂 Open</strong><span>See the pinotes inside.</span></span></button>' +
          '<button type="button" class="choice" data-menu-share><span><strong>👥 Share</strong><span>Invite people to this folder.</span></span></button>' +
        "</div>",
      onMount: function (dialog) {
        dialog.querySelector("[data-menu-open]").addEventListener("click", function () {
          closeModal();
          show("folder");
        });
        dialog.querySelector("[data-menu-share]").addEventListener("click", openShare);
      }
    });
  }

  function openShare() {
    const picked = { mom: false, dad: false };
    let access = "edit";

    const person = function (k) {
      return '<button type="button" class="tut-person" data-person="' + k + '" aria-pressed="false">' +
        '<span class="tut-person-face" aria-hidden="true">' + FAMILY[k].face + "</span>" +
        '<span class="tut-person-name">@' + FAMILY[k].user + "<small>" + FAMILY[k].name + " · pretend account</small></span>" +
        '<span class="tut-person-check" aria-hidden="true">✓</span>' +
      "</button>";
    };
    const accessChoice = function (value, label, hint) {
      return '<button type="button" role="radio" class="choice" data-access="' + value + '" aria-checked="' + (access === value) + '">' +
        "<span><strong>" + label + "</strong><span>" + hint + "</span></span></button>";
    };

    openModal({
      title: "Share “" + state.folder.title + "”",
      body:
        '<p class="emoji-group-label">Invite Pinote users by username</p>' +
        '<div class="tut-people-pick">' + person("mom") + person("dad") + "</div>" +
        '<p class="emoji-group-label">What can they do?</p>' +
        '<div class="choice-list" role="radiogroup" aria-label="Access">' +
          accessChoice("edit", "✏️ Can edit", "Add and edit pinotes in this folder.") +
          accessChoice("view", "👀 Can view", "Only read the pinotes.") +
        "</div>" +
        '<p class="emoji-group-label">Or send an invite link</p>' +
        '<div class="tut-links">' +
          '<button type="button" class="tut-link" disabled>💬 Messages</button>' +
          '<button type="button" class="tut-link" disabled>🟢 WhatsApp</button>' +
          '<button type="button" class="tut-link" disabled>🔗 Copy link</button>' +
        "</div>" +
        '<p class="hint">Invite links work in the real app: people accept with their Pinote account before they can open the folder.</p>' +
        '<p class="form-error" data-error role="alert"></p>' +
        '<div class="modal-actions">' +
          btn("Cancel", { variant: "secondary", attrs: "data-modal-close" }) +
          btn("Share · Can edit", { attrs: "data-confirm" }) +
        "</div>",
      onMount: function (dialog) {
        const error = dialog.querySelector("[data-error]");
        const confirm = dialog.querySelector("[data-confirm]");
        dialog.querySelectorAll("[data-person]").forEach(function (b) {
          b.addEventListener("click", function () {
            picked[b.dataset.person] = !picked[b.dataset.person];
            b.setAttribute("aria-pressed", String(picked[b.dataset.person]));
            error.textContent = "";
          });
        });
        dialog.querySelectorAll("[data-access]").forEach(function (b) {
          b.addEventListener("click", function () {
            access = b.dataset.access;
            dialog.querySelectorAll("[data-access]").forEach(function (x) {
              x.setAttribute("aria-checked", String(x === b));
            });
            confirm.querySelector("span:last-child").textContent = access === "edit" ? "Share · Can edit" : "Share · Can view";
            error.textContent = "";
          });
        });
        confirm.addEventListener("click", function () {
          if (!picked.mom || !picked.dad) {
            error.textContent = "Pick both Mom and Dad.";
            return;
          }
          if (access !== "edit") {
            error.textContent = "Mom wants to add a breakfast spot, so choose Can edit.";
            return;
          }
          closeModal();
          shared();
        });
      }
    });
  }

  function shared() {
    state.shared = true;
    state.stage = "shared";
    show("grid");
    talk([["mom", "Yay, I can edit it now! ✏️"]]).then(async function () {
      await wait(900);
      if (!alive) return;
      state.notes.push({ title: "Breakfast spot", text: "Beach café\nBanana pancakes 🥞\nOpens at 7am", by: "mom" });
      if (state.view !== "editor") render();
      await talk([
        ["mom", "Done! I added a “Breakfast spot” pinote. Open the folder to see it 🥞"],
        ["dad", "Our Hawaii trip is all planned. Mahalo! 🌺"]
      ]);
      if (!alive) return;
      state.stage = "done";
      if (state.view !== "editor") render();
    });
  }


  /* ---------- Step 1: make the folder ---------- */

  function makeFolder() {
    createFolderFlow({
      practice: true,
      chips: [
        { label: "Hawaii", tone: "mint" },
        { label: "Hawaii Trip", tone: "pink" },
        { label: "Aloha!", tone: "yellow" }
      ],
      onCreate: function (draft) {
        state.folder = draft;
        state.stage = "note";
        state.req = 0;
        newDraft();
        show("grid");
        talk([
          ["mom", /hawai/i.test(draft.title)
            ? "Perfect, our Hawaii folder! 🌺 Tap it to open it."
            : "“" + draft.title + "”, I like it! 🌺 Tap it to open it."],
          ["dad", REQUESTS[0].ask, 0]
        ]);
      }
    });
  }

  talk([["mom", "Aloha! 🌺 We’re going to Hawaii! Can you make a folder for our trip? Tap the + and call it Hawaii."]]);
  render();

  return function () { alive = false; };
}
