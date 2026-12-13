/* All the games in "Games to take a break" (Explore).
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
    id: "sticker-drawer",
    title: "Sticker Drawer",
    blurb: "Dig through a messy drawer to find three stickers in time.",
    preview: PREVIEWS.stickers,
    load: function () { return import("./sticker-drawer.js"); }
  },
  {
    id: "sandwich",
    title: "Sandwich Stack",
    blurb: "Help the folder buddy build a sandwich. Dodge the gross stuff!",
    preview: PREVIEWS.sandwich,
    load: function () { return import("./sandwich.js"); }
  },
  {
    id: "folder-shuffle",
    title: "Folder Shuffle",
    blurb: "Sort sliding pinotes into the right folders before they pile up.",
    preview: PREVIEWS.shuffle,
    load: function () { return import("./folder-shuffle.js"); }
  },
  {
    id: "desk-detective",
    title: "Desk Detective",
    blurb: "Follow handwritten clues to find a missing pinote on a tiny desk.",
    preview: PREVIEWS.detective,
    load: function () { return import("./desk-detective.js"); }
  }
];

export function findGame(id) {
  return GAMES.find(function (g) { return g.id === id; }) || null;
}
