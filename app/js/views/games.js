/* The Games folder (#/games) and one game (#/games/<id>).
   Explore → "Games to take a break" → Games folder is the only
   place that links here. */

import { GAMES, findGame } from "../games/registry.js";
import { esc, iconBtn } from "../ui.js";

export async function render(params) {

  const game = findGame(params && params.id);
  if (!game) return folderPage();

  const mod = await game.load();

  const html =
    '<div class="title-row">' +
      iconBtn("back", "Back to the Games folder", { attrs: "data-back" }) +
      "<h1>" + esc(game.title) + "</h1>" +
    "</div>" +
    '<p class="page-sub game-blurb">' + esc(game.blurb) + "</p>" +
    '<div class="game-page" data-game="' + esc(game.id) + '">' + mod.html() + "</div>";

  return {
    html: html,
    title: game.title,
    mount: function (root) {
      root.querySelector("[data-back]").addEventListener("click", function () {
        location.hash = "#/games";
      });
      // Returns the stop function, called when you leave this page
      return mod.mount(root.querySelector("[data-game]"));
    }
  };
}

// The Games folder: one card per game
function folderPage() {
  const html =
    '<div class="title-row">' +
      iconBtn("back", "Back to Explore", { attrs: "data-back" }) +
      "<h1>🎮 Games</h1>" +
    "</div>" +
    '<div class="folder-info"><span class="pill">' + GAMES.length + " games to take a break</span></div>" +
    '<div class="games-grid">' +
      GAMES.map(function (g) {
        return '<a class="game-preview" href="#/games/' + esc(g.id) + '" aria-label="' + esc(g.title + ". " + g.blurb) + '">' +
          '<span class="game-preview-pic">' + g.preview() + "</span>" +
          '<span class="game-preview-text">' +
            '<span class="game-preview-title">' + esc(g.title) + "</span>" +
            '<span class="game-preview-blurb">' + esc(g.blurb) + "</span>" +
          "</span>" +
          '<span class="game-preview-play" aria-hidden="true">Play</span>' +
        "</a>";
      }).join("") +
    "</div>";

  return {
    html: html,
    title: "Games",
    mount: function (root) {
      root.querySelector("[data-back]").addEventListener("click", function () {
        location.hash = "#/explore";
      });
    }
  };
}
