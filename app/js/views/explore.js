/* Explore: horizontal rows (Community Folders, From People You Follow,
   Games to take a break → the Games folder). Pinote X collaborations
   are paused for now.
   Arriving through the homepage door (#/explore?welcome=1) offers the
   Hawaii intro game once. It's always available from the ? button. */

import { getExplore } from "../store.js";
import { GAMES } from "../games/registry.js";
import { esc, btn, iconBtn, folderCard, openModal, closeModal, openPlusLockModal } from "../ui.js";

const TUTORIAL_KEY = "pinoteTutorial";   // "asked", "later" or "played"

export async function render(params, query) {

  const data = await getExplore();

  const row = function (id, titleHTML, plainTitle, itemsHTML, emptyText, extra) {
    return (
      '<section class="row" aria-labelledby="' + id + '">' +
        '<div class="section-title">' +
          '<span id="' + id + '">' + titleHTML + "</span>" +
          (extra || "") +
          '<span class="row-arrows">' +
            iconBtn("left", "Scroll " + plainTitle + " left", { attrs: 'data-scroll="-1"' }) +
            iconBtn("right", "Scroll " + plainTitle + " right", { attrs: 'data-scroll="1"' }) +
          "</span>" +
        "</div>" +
        (itemsHTML
          ? '<div class="row-track">' + itemsHTML + "</div>"
          : '<div class="empty">' + esc(emptyText) + "</div>") +
      "</section>"
    );
  };

  const html =
    '<div class="page-head">' +
      "<div>" +
        '<h1 class="page-title">Explore</h1>' +
        '<p class="page-sub">Discover people and public Folders</p>' +
      "</div>" +
    "</div>" +

    row("row-community", "Community Folders", "Community Folders",
      data.community.map(function (f) { return folderCard(f); }).join(""),
      "No public Folders yet.") +

    row("row-following", "From People You Follow", "From People You Follow",
      data.following.map(function (f) { return folderCard(f); }).join(""),
      "Follow people to see their public Folders here.") +

    // Games: one Games folder with the two games inside.
    // This is the only place in Pinote that links to the games.
    row("row-games", "Games to take a break", "Games",
      folderCard(
        { id: "games", title: "Games", color: "lavender", emoji: "🎮" },
        { href: "#/games", foot: GAMES.length + " games" }
      ),
      "");

  return {
    html: html,
    title: "Explore",
    mount: function (root) {

      if (query && query.get("welcome")) {
        history.replaceState(null, "", "#/explore");
        offerTutorial();
      }

      root.addEventListener("click", function (e) {

        // Locked Plus folders show the pop-up instead of opening
        const locked = e.target.closest("[data-locked-folder]");
        if (locked) {
          e.preventDefault();
          openPlusLockModal();
          return;
        }

        const arrow = e.target.closest("[data-scroll]");
        if (arrow) {
          const track = arrow.closest(".row").querySelector(".row-track");
          if (track) {
            track.scrollBy({ left: Number(arrow.dataset.scroll) * track.clientWidth * 0.8, behavior: "smooth" });
          }
        }
      });
    }
  };
}


/* "Want to see how Pinote works?" (once, after the homepage door) */
function offerTutorial() {
  let seen = null;
  try { seen = localStorage.getItem(TUTORIAL_KEY); } catch (e) {}
  if (seen) return;
  try { localStorage.setItem(TUTORIAL_KEY, "asked"); } catch (e) {}

  openModal({
    title: "Want to see how Pinote works?",
    body:
      '<p class="tut-offer-pic" aria-hidden="true">🌺 ✈️ 🏝️</p>' +
      "<p>Help a family plan a trip to Hawaii in a quick practice game. It takes about a minute.</p>" +
      '<p class="hint">You can play it any time from the <strong>?</strong> button at the top.</p>' +
      '<div class="modal-actions">' +
        btn("Not now", { variant: "secondary", attrs: "data-not-now" }) +
        btn("Play intro game", { attrs: "data-play autofocus" }) +
      "</div>",
    onMount: function (dialog) {
      dialog.querySelector("[data-not-now]").addEventListener("click", function () {
        try { localStorage.setItem(TUTORIAL_KEY, "later"); } catch (e) {}
        closeModal();
      });
      dialog.querySelector("[data-play]").addEventListener("click", function () {
        closeModal();
        location.hash = "#/tutorial";
      });
    }
  });
}
