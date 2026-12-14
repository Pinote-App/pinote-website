/* The games in the Games folder (Explore → Games to take a break).
   To add a game: make a file in js/games/ with html() and
   mount(root) → stop function, then add it to this list. */

import { PREVIEWS } from "./art.js";

export const GAMES = [
  {
    id: "catch",
    title: "Catch the Notes",
    blurb: "Catch falling pinotes in your glitter folder.",
    preview: PREVIEWS.catch,
    // The original game (assets/catch-game.js)
    load: function () {
      return Promise.resolve({
        html: function () { return '<div id="catch-notes">' + window.PinoteCatchGame.markup() + "</div>"; },
        mount: function (root) { return window.PinoteCatchGame.mount(root.querySelector("#catch-notes")); }
      });
    }
  },
  {
    id: "sandwich",
    title: "Sandwich Stack",
    blurb: "Help the folder buddy build a sandwich. Dodge the gross stuff!",
    preview: PREVIEWS.sandwich,
    load: function () { return import("./sandwich.js"); }
  }
];

export function findGame(id) {
  return GAMES.find(function (g) { return g.id === id; }) || null;
}
