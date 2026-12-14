/* Little drawings shared by the games and their previews in Explore.
   Everything is drawn in SVG, so it stays sharp at any size. */

const INK = "#4A2C12";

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
  }
};

// The buddy's drawing without the outer <svg>, for use inside other SVGs
function folderBuddyInner() {
  return folderBuddySVG().replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
}
