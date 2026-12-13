/* Explore: horizontal rows (Community Folders, From People You Follow, Games to take a break).
   Pinote X collaborations are paused for now. */

import { getExplore } from "../store.js";
import { GAMES } from "../games/registry.js";
import { esc, iconBtn, folderCard, openPlusLockModal } from "../ui.js";

export async function render() {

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

    // Games: little previews you can scroll through.
    // This is the only place in Pinote that links to the games.
    row("row-games", "Games to take a break", "Games",
      GAMES.map(function (g) {
        return '<a class="game-preview" href="#/games/' + esc(g.id) + '" aria-label="' + esc(g.title + ". " + g.blurb) + '">' +
          '<span class="game-preview-pic">' + g.preview() + "</span>" +
          '<span class="game-preview-text">' +
            '<span class="game-preview-title">' + esc(g.title) + "</span>" +
            '<span class="game-preview-blurb">' + esc(g.blurb) + "</span>" +
          "</span>" +
          '<span class="game-preview-play" aria-hidden="true">Play</span>' +
        "</a>";
      }).join(""),
      "");

  return {
    html: html,
    title: "Explore",
    mount: function (root) {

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
