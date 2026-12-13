/* Little drawings shared by the games and their previews in Explore.
   Everything is drawn in SVG, so it stays sharp at any size. */

const INK = "#4A2C12";

/* ---------- Stickers (Sticker Drawer) ----------
   Each sticker is drawn in a 40×40 box. A thick white outline
   behind every shape gives the "sticker" edge. */

export const STICKERS = [
  // Everyday set
  { id: "cherries", name: "Cherries", set: "everyday", svg:
    '<path d="M15 22 Q18 9 27 6 M26 24 Q24 13 27 6" fill="none" stroke="#4E8A55" stroke-width="2"/>' +
    '<path d="M27 6 Q33 4 34 9 Q29 11 27 6Z" fill="#7BC47F"/>' +
    '<circle cx="14" cy="27" r="7" fill="#E0404F"/><circle cx="27" cy="29" r="7" fill="#D6334A"/>' +
    '<circle cx="11.5" cy="24.5" r="1.8" fill="#fff" opacity=".7"/><circle cx="24.5" cy="26.5" r="1.8" fill="#fff" opacity=".7"/>' },
  { id: "bow", name: "Bow", set: "everyday", svg:
    '<path d="M20 20 L5 10 Q2 20 5 30 Z M20 20 L35 10 Q38 20 35 30 Z" fill="#F7A8C0"/>' +
    '<path d="M17 22 L12 35 L16 33 L19 36 Z M23 22 L28 35 L24 33 L21 36 Z" fill="#EE8FAE"/>' +
    '<rect x="16.5" y="16.5" width="7" height="7" rx="2.5" fill="#E0789C"/>' },
  { id: "stamp", name: "Stamp", set: "everyday", svg:
    '<rect x="7" y="5" width="26" height="30" rx="1.5" fill="#FDF6E8" stroke="#C9A97C" stroke-width="1.5" stroke-dasharray="2.2 1.6"/>' +
    '<rect x="11" y="9" width="18" height="17" fill="#C5DAF0"/>' +
    '<path d="M14 23 L19 15 L22 19 L24 16 L27 23 Z" fill="#7BC47F"/><circle cx="24" cy="12.5" r="2" fill="#F5D27A"/>' +
    '<path d="M12 30 H28" stroke="#C9A97C" stroke-width="1.5"/>' },
  { id: "sleepy-cat", name: "Sleepy cat", set: "everyday", svg:
    '<path d="M8 15 L10 4 L17 11 Q20 10 23 11 L30 4 L32 15 Q35 21 32 27 Q27 34 20 34 Q13 34 8 27 Q5 21 8 15Z" fill="#F5C28E"/>' +
    '<path d="M13 21 q2.5 2 5 0 M22 21 q2.5 2 5 0" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M19 25 l1 1 1-1" fill="none" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<circle cx="12" cy="25" r="2" fill="#F7A8C0" opacity=".7"/><circle cx="28" cy="25" r="2" fill="#F7A8C0" opacity=".7"/>' +
    '<text x="31" y="9" font-size="8" font-family="Georgia" font-weight="700" fill="#8E6FC0">z</text>' },
  { id: "star", name: "Star", set: "everyday", svg:
    '<path d="M20 4 L24.7 14.6 L36 15.6 L27.4 23 L30 34.5 L20 28.5 L10 34.5 L12.6 23 L4 15.6 L15.3 14.6 Z" fill="#F5D27A" stroke="#D9AE3E" stroke-width="1.2" stroke-linejoin="round"/>' },
  { id: "heart", name: "Heart", set: "everyday", svg:
    '<path d="M20 34 C9 26 4 20 4 13.5 A7.5 7.5 0 0 1 20 10 A7.5 7.5 0 0 1 36 13.5 C36 20 31 26 20 34Z" fill="#F28CA8"/>' +
    '<path d="M10 13 a4 4 0 0 1 4-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  { id: "flower", name: "Flower", set: "everyday", svg:
    '<g fill="#D4C5E8"><circle cx="20" cy="9" r="7"/><circle cx="30.5" cy="17" r="7"/><circle cx="26.5" cy="29" r="7"/><circle cx="13.5" cy="29" r="7"/><circle cx="9.5" cy="17" r="7"/></g>' +
    '<circle cx="20" cy="20" r="5.5" fill="#F5D27A"/>' },
  { id: "moon", name: "Moon", set: "everyday", svg:
    '<path d="M25 5 A15 15 0 1 0 35 27 A12 12 0 1 1 25 5Z" fill="#F5E6A8" stroke="#D9C26A" stroke-width="1.2"/>' +
    '<circle cx="15" cy="22" r="1.5" fill="#D9C26A"/><circle cx="19" cy="30" r="1" fill="#D9C26A"/>' },
  { id: "strawberry", name: "Strawberry", set: "everyday", svg:
    '<path d="M20 36 C9 30 6 20 9 14 Q20 9 31 14 C34 20 31 30 20 36Z" fill="#EF5A6B"/>' +
    '<path d="M11 13 L15 6 L18 11 L20 4 L22 11 L25 6 L29 13 Q20 16 11 13Z" fill="#6DB475"/>' +
    '<g fill="#FDE7A6"><circle cx="15" cy="19" r="1"/><circle cx="21" cy="20" r="1"/><circle cx="26" cy="19" r="1"/><circle cx="17" cy="26" r="1"/><circle cx="23" cy="27" r="1"/><circle cx="20" cy="31" r="1"/></g>' },
  { id: "mushroom", name: "Mushroom", set: "everyday", svg:
    '<path d="M15 21 H25 L26 34 Q20 36 14 34 Z" fill="#FBF1DF" stroke="#D9C3A3" stroke-width="1.2"/>' +
    '<path d="M4 22 Q4 6 20 5 Q36 6 36 22 Z" fill="#E0404F"/>' +
    '<g fill="#fff"><circle cx="13" cy="14" r="2.6"/><circle cx="23" cy="10" r="2.2"/><circle cx="29" cy="17" r="2"/></g>' },
  { id: "cloud", name: "Cloud", set: "everyday", svg:
    '<path d="M10 30 A7 7 0 0 1 9 16 A9 9 0 0 1 26 12 A7.5 7.5 0 0 1 32 29 Z" fill="#C5DAF0"/>' +
    '<path d="M15 23 q1.5 1.5 3 0 M23 23 q1.5 1.5 3 0" stroke="' + INK + '" stroke-width="1.3" fill="none" stroke-linecap="round"/>' },

  // Christmas set
  { id: "candy-cane", name: "Candy cane", set: "christmas", svg:
    '<path d="M12 36 L12 13 A7 7 0 0 1 26 13 L26 16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M12 36 L12 13 A7 7 0 0 1 26 13 L26 16" fill="none" stroke="#E0404F" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 3"/>' },
  { id: "ornament", name: "Ornament", set: "christmas", svg:
    '<rect x="16" y="4" width="8" height="6" rx="1.5" fill="#D9AE3E"/>' +
    '<circle cx="20" cy="23" r="13" fill="#8E6FC0"/>' +
    '<path d="M8 21 Q20 27 32 21" stroke="#F5D27A" stroke-width="2.4" fill="none"/>' +
    '<circle cx="15" cy="17" r="2.6" fill="#fff" opacity=".6"/>' },
  { id: "mitten", name: "Mitten", set: "christmas", svg:
    '<path d="M12 28 L11 14 Q11 5 19 5 Q27 5 27 13 L28 17 Q33 14 35 18 Q36 22 29 27 L29 28 Z" fill="#E0404F"/>' +
    '<rect x="10" y="27" width="20" height="8" rx="2.5" fill="#fff" stroke="#E8DCD0"/>' +
    '<path d="M15 14 l2 2 2-2 2 2 2-2" stroke="#fff" stroke-width="1.4" fill="none"/>' },
  { id: "snowman", name: "Snowman", set: "christmas", svg:
    '<circle cx="20" cy="27" r="10" fill="#fff" stroke="#D5E3F1" stroke-width="1.4"/>' +
    '<circle cx="20" cy="12" r="7.5" fill="#fff" stroke="#D5E3F1" stroke-width="1.4"/>' +
    '<circle cx="17.5" cy="11" r="1" fill="' + INK + '"/><circle cx="22.5" cy="11" r="1" fill="' + INK + '"/>' +
    '<path d="M20 13 L26 14 L20 15 Z" fill="#F0913A"/>' +
    '<path d="M12 18 Q20 22 28 18 L28 21 Q20 25 12 21 Z" fill="#6DB475"/>' },
  { id: "gingerbread", name: "Gingerbread", set: "christmas", svg:
    '<path d="M20 3 a6 6 0 0 1 4 10.5 h5 a3 3 0 0 1 0 6 H25 l4 9 a3 3 0 0 1-5.5 2.6 L20 25 l-3.5 6.1 a3 3 0 0 1-5.5-2.6 l4-9 H11 a3 3 0 0 1 0-6 h5 A6 6 0 0 1 20 3z" fill="#C98A55"/>' +
    '<circle cx="18" cy="8" r="1" fill="' + INK + '"/><circle cx="22" cy="8" r="1" fill="' + INK + '"/>' +
    '<circle cx="20" cy="17" r="1.3" fill="#E0404F"/><circle cx="20" cy="21.5" r="1.3" fill="#fff"/>' },
  { id: "holly", name: "Holly", set: "christmas", svg:
    '<path d="M20 22 Q12 10 4 14 Q8 17 6 21 Q11 20 12 25 Q15 21 20 22Z" fill="#4E9A62"/>' +
    '<path d="M20 22 Q28 10 36 14 Q32 17 34 21 Q29 20 28 25 Q25 21 20 22Z" fill="#5FAE72"/>' +
    '<circle cx="17" cy="25" r="4" fill="#E0404F"/><circle cx="23.5" cy="25.5" r="4" fill="#D6334A"/><circle cx="20" cy="30" r="4" fill="#E0404F"/>' },
  { id: "present", name: "Present", set: "christmas", svg:
    '<rect x="6" y="15" width="28" height="20" rx="2" fill="#C5DAF0"/>' +
    '<rect x="4" y="11" width="32" height="7" rx="2" fill="#B0CBEA"/>' +
    '<rect x="17.5" y="11" width="5" height="24" fill="#F28CA8"/>' +
    '<path d="M20 11 Q12 2 10 8 Q10 12 20 11 Q28 12 30 8 Q28 2 20 11Z" fill="#F28CA8"/>' },
  { id: "tree", name: "Little tree", set: "christmas", svg:
    '<path d="M20 4 L33 31 H7 Z" fill="#5FA77A"/>' +
    '<rect x="17.5" y="31" width="5" height="5" rx="1" fill="#9B6A43"/>' +
    '<circle cx="16" cy="22" r="1.8" fill="#E0404F"/><circle cx="24" cy="25" r="1.8" fill="#F5D27A"/><circle cx="21" cy="16" r="1.6" fill="#F9C6CF"/>' }
];

export function stickerSVG(sticker, size) {
  return '<svg class="sticker-art" viewBox="0 0 40 40" width="' + (size || 40) + '" height="' + (size || 40) + '" aria-hidden="true" focusable="false">' +
    '<g stroke="#fff" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke">' + sticker.svg + "</g></svg>";
}


/* ---------- The folder buddy (Sandwich Stack) ----------
   Our lavender folder with eyes, rosy cheeks and a Christmas hat.
   Drawn in a 100×100 box. */

export function folderBuddySVG(opts) {
  const o = opts || {};
  const mouth = o.sad
    ? '<path d="M44 70 q6 -5 12 0" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : '<path d="M43 66 q7 7 14 0" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + (o.size || 100) + '" height="' + (o.size || 100) + '">' +
    // little arms (the game draws its own, reaching up to the sandwich)
    (o.arms === false ? "" :
      '<path d="M12 62 Q2 50 8 38" stroke="#8E6FC0" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M88 62 Q98 50 92 38" stroke="#8E6FC0" stroke-width="5" fill="none" stroke-linecap="round"/>') +
    // folder tab + body
    '<path d="M14 38 Q14 32 20 32 H40 Q44 32 46 36 L48 40 H14 Z" fill="#C9B3E6" stroke="#8E6FC0" stroke-width="2.5"/>' +
    '<rect x="12" y="38" width="76" height="52" rx="10" fill="#DCCDF0" stroke="#8E6FC0" stroke-width="2.5"/>' +
    // face
    '<circle cx="38" cy="58" r="4.2" fill="' + INK + '"/><circle cx="62" cy="58" r="4.2" fill="' + INK + '"/>' +
    '<circle cx="39.5" cy="56.5" r="1.4" fill="#fff"/><circle cx="63.5" cy="56.5" r="1.4" fill="#fff"/>' +
    '<ellipse cx="29" cy="67" rx="5" ry="3" fill="#F7A8C0" opacity=".8"/><ellipse cx="71" cy="67" rx="5" ry="3" fill="#F7A8C0" opacity=".8"/>' +
    mouth +
    // little feet
    '<ellipse cx="32" cy="92" rx="8" ry="4" fill="#8E6FC0"/><ellipse cx="68" cy="92" rx="8" ry="4" fill="#8E6FC0"/>' +
    // Christmas hat, tilted on the tab corner
    (o.hat === false ? "" :
      '<g transform="rotate(-14 30 30)">' +
        '<path d="M14 34 Q24 6 44 10 Q40 22 44 34 Z" fill="#E0404F"/>' +
        '<rect x="11" y="30" width="36" height="8" rx="4" fill="#fff" stroke="#E8DCD0"/>' +
        '<circle cx="45" cy="10" r="5" fill="#fff" stroke="#E8DCD0"/>' +
      "</g>") +
    "</svg>";
}


/* ---------- Mini previews for Explore ---------- */

const GLITTER = "https://media.base44.com/images/public/69b3fa90f586ce5150620167/e6eba321b_generated_image.png";

let frameCount = 0;

function frame(inner, bg) {
  const dots = "pv-dots-" + (++frameCount);
  return '<svg class="game-preview-art" viewBox="0 0 240 140" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">' +
    '<defs><pattern id="' + dots + '" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#cdbfae"/></pattern></defs>' +
    '<rect width="240" height="140" fill="' + (bg || "#FBF6EE") + '"/>' +
    '<rect width="240" height="140" fill="url(#' + dots + ')" opacity=".7"/>' +
    inner + "</svg>";
}

function paperNote(x, y, r, tape) {
  return '<g transform="translate(' + x + " " + y + ") rotate(" + r + ')">' +
    '<rect x="-14" y="-11" width="28" height="22" rx="3" fill="#F5EDD6" stroke="#C4A882"/>' +
    '<path d="M-8 -3 H8 M-8 3 H5" stroke="#C4A882" stroke-width="1.3"/>' +
    '<rect x="-7" y="-14" width="14" height="5" fill="' + (tape || "#D4C5E8") + '" opacity=".9"/></g>';
}

function stickerAt(id, x, y, size, r) {
  const s = STICKERS.find(function (k) { return k.id === id; });
  return '<g transform="translate(' + x + " " + y + ") rotate(" + (r || 0) + ") scale(" + size / 40 + ') translate(-20 -20)">' +
    '<g stroke="#fff" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke">' + s.svg + "</g></g>";
}

export const PREVIEWS = {
  catch: function () {
    return frame(
      paperNote(60, 30, -10) + paperNote(150, 52, 8, "#F9C6CF") + paperNote(200, 22, -4, "#F5E6A8") +
      '<path d="M100 40 l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#F5D27A"/>' +
      '<rect x="88" y="98" width="64" height="34" rx="9" fill="#CDB8E6"/>' +
      '<image href="' + GLITTER + '" x="88" y="98" width="64" height="34" preserveAspectRatio="xMidYMid slice" clip-path="inset(0 round 9px)"/>' +
      '<path d="M88 104 Q88 92 96 92 H112 L116 98 H88 Z" fill="#DDD0F0"/>'
    );
  },
  stickers: function () {
    return frame(
      '<rect x="14" y="14" width="212" height="118" rx="12" fill="#E9D8BE" stroke="#C4A882" stroke-width="2"/>' +
      '<rect x="22" y="22" width="196" height="102" rx="8" fill="#F8EEDD"/>' +
      stickerAt("cloud", 60, 50, 34, -10) + stickerAt("star", 98, 92, 30, 12) + stickerAt("cherries", 140, 48, 36, -6) +
      stickerAt("bow", 182, 90, 34, 10) + stickerAt("moon", 44, 96, 28, 18) + stickerAt("stamp", 120, 104, 30, -14) +
      stickerAt("sleepy-cat", 190, 44, 32, 8) + stickerAt("flower", 82, 40, 26, 20) +
      '<circle cx="148" cy="56" r="21" fill="none" stroke="#8E6FC0" stroke-width="3"/><path d="M163 71 l14 14" stroke="#8E6FC0" stroke-width="5" stroke-linecap="round"/>',
      "#F3E7D3"
    );
  },
  sandwich: function () {
    return frame(
      '<g transform="translate(84 58) scale(.72)">' + folderBuddyInner() + "</g>" +
      // sandwich layers on its head
      '<rect x="92" y="50" width="56" height="9" rx="4.5" fill="#E7B877"/>' +
      '<path d="M90 48 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0" stroke="#7BC47F" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<rect x="94" y="40" width="52" height="6" rx="3" fill="#E0404F"/>' +
      // falling things
      '<circle cx="50" cy="38" r="11" fill="#E0404F"/><circle cx="50" cy="38" r="7" fill="#F27A86"/>' +
      '<path d="M178 20 L198 34 L176 40 Z" fill="#F5D27A" stroke="#D9AE3E"/><circle cx="185" cy="32" r="2" fill="#E2BE5A"/>' +
      '<path d="M200 78 h14 v12 q0 6 -6 6 h-10 q-4 0 -4 -4 v-2 h6 z" fill="#B8B3AA" stroke="#8C877E"/>' +
      '<text x="200" y="74" font-size="10" fill="#8C877E">~</text>',
      "#FDF3EE"
    );
  },
  shuffle: function () {
    return frame(
      '<rect x="0" y="0" width="240" height="140" fill="#EED9BC" opacity=".55"/>' +
      paperNote(46, 46, -8, "#F9C6CF") + paperNote(100, 40, 6, "#F5E6A8") + paperNote(150, 48, -3, "#C5DAF0") +
      '<path d="M176 46 h22" stroke="#B49A79" stroke-width="2" stroke-dasharray="3 4"/>' +
      miniFolder(22, 94, "#F3C1D0", "#FDECF0", "🎬") + miniFolder(92, 94, "#ECD78C", "#FBF4DA", "🧁") + miniFolder(162, 94, "#B0CBEA", "#E9F0F9", "✈️")
    );
  },
  detective: function () {
    return frame(
      '<rect x="0" y="0" width="240" height="82" fill="#F4E9F2"/>' +
      '<rect x="0" y="82" width="240" height="58" fill="#D8B48A"/><rect x="0" y="82" width="240" height="6" fill="#C49A6C"/>' +
      '<rect x="22" y="20" width="44" height="40" rx="3" fill="#fff" stroke="#C4A882" stroke-width="3" transform="rotate(-6 44 40)"/>' +
      '<path d="M30 52 L40 38 L48 48 L54 42 L60 52 Z" fill="#9BCFA9" transform="rotate(-6 44 40)"/>' +
      '<path d="M168 82 L176 44 H204 L212 82 Z" fill="#F5E6A8"/><rect x="186" y="82" width="8" height="2" fill="#000" opacity=".1"/>' +
      '<rect x="96" y="60" width="26" height="24" rx="4" fill="#F9C6CF"/><path d="M122 66 q9 0 9 8 q0 8 -9 8" stroke="#F9C6CF" stroke-width="4" fill="none"/>' +
      '<rect x="60" y="100" width="120" height="30" rx="4" fill="#C49A6C" stroke="#A47E54"/><circle cx="120" cy="115" r="3.5" fill="#F5D27A"/>' +
      paperNote(150, 100, 14, "#D4C5E8") +
      '<circle cx="196" cy="110" r="14" fill="rgba(255,255,255,.4)" stroke="#8E6FC0" stroke-width="3"/><path d="M206 120 l12 12" stroke="#8E6FC0" stroke-width="5" stroke-linecap="round"/>',
      "#F4E9F2"
    );
  }
};

function miniFolder(x, y, tab, fill, emoji) {
  return '<g transform="translate(' + x + " " + y + ')">' +
    '<path d="M0 6 Q0 0 6 0 H22 L26 5 H0 Z" fill="' + tab + '"/>' +
    '<rect x="0" y="4" width="56" height="34" rx="7" fill="' + fill + '" stroke="' + tab + '" stroke-width="2"/>' +
    '<text x="28" y="27" font-size="14" text-anchor="middle">' + emoji + "</text></g>";
}

// The buddy's drawing without the outer <svg>, for use inside other SVGs
function folderBuddyInner() {
  return folderBuddySVG().replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
}
