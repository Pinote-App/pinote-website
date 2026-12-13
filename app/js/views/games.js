/* One game page (#/games/<id>), opened from the
   "Games to take a break" row in Explore. */

import { GAMES, findGame } from "../games/registry.js";
import { esc, iconBtn } from "../ui.js";

export async function render(params) {

  // Old links (#/games) open the first game
  const game = findGame(params && params.id) || GAMES[0];
  const mod = await game.load();

  const html =
    '<div class="title-row">' +
      iconBtn("back", "Back to Explore", { attrs: "data-back" }) +
      "<h1>" + esc(game.title) + "</h1>" +
    "</div>" +
    '<p class="page-sub game-blurb">' + esc(game.blurb) + "</p>" +
    '<div class="game-page" data-game="' + esc(game.id) + '">' + mod.html() + "</div>";

  return {
    html: html,
    title: game.title,
    mount: function (root) {
      root.querySelector("[data-back]").addEventListener("click", function () {
        location.hash = "#/explore";
      });
      // Returns the stop function, called when you leave this page
      return mod.mount(root.querySelector("[data-game]"));
    }
  };
}
