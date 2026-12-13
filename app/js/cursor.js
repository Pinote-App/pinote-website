/* Cute cursors (chosen in Settings → Cursor).
   Each cursor is a tiny drawing (SVG). New visitors start with
   the candy cane. "Normal" uses the computer's own cursor.
   The choice is saved in this browser. Phones and tablets have
   no mouse cursor, so this only shows on computers. */

const STORAGE_KEY = "pinoteCursor";
export const DEFAULT_CURSOR = "candy-cane";

// x, y = the exact point of the cursor that "clicks"
export const CURSORS = [
  {
    id: "candy-cane", name: "Candy cane", group: "christmas", x: 4, y: 4,
    svg:
      '<path d="M5 5 L19 19 A4.6 4.6 0 1 0 25.5 12.5" fill="none" stroke="#7A2330" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M5 5 L19 19 A4.6 4.6 0 1 0 25.5 12.5" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M5 5 L19 19 A4.6 4.6 0 1 0 25.5 12.5" fill="none" stroke="#E0404F" stroke-width="4.6" stroke-dasharray="2.6 2.8"/>'
  },
  {
    id: "snowflake", name: "Snowflake", group: "christmas", x: 16, y: 16,
    svg:
      '<g stroke="#5E8FC4" stroke-width="4.6" stroke-linecap="round" fill="none">' +
        '<path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13"/></g>' +
      '<g stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" fill="none">' +
        '<path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13"/>' +
        '<path d="M13 5.5l3 2.5 3-2.5M13 26.5l3-2.5 3 2.5"/></g>'
  },
  {
    id: "tree", name: "Christmas tree", group: "christmas", x: 16, y: 2,
    svg:
      '<path d="M16 4 L26 25 H6 Z" fill="#5FA77A" stroke="#2F6B47" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="13.5" y="25" width="5" height="4.5" rx="1" fill="#9B6A43" stroke="#5E3E24" stroke-width="1.5"/>' +
      '<circle cx="13" cy="17" r="1.6" fill="#E0404F"/><circle cx="19" cy="20" r="1.6" fill="#F5D27A"/><circle cx="17" cy="13" r="1.4" fill="#F9C6CF"/>' +
      '<path d="M16 0.8l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" fill="#F5C842" stroke="#B88A1E" stroke-width="0.8"/>'
  },
  {
    id: "gingerbread", name: "Gingerbread", group: "christmas", x: 16, y: 3,
    svg:
      '<path d="M16 2.5a5 5 0 0 1 3.4 8.7h3.6a2.6 2.6 0 0 1 0 5.2H20l3.4 7.5a2.6 2.6 0 0 1-4.7 2.2L16 21.4l-2.7 4.7a2.6 2.6 0 0 1-4.7-2.2L12 16.4H9a2.6 2.6 0 0 1 0-5.2h3.6A5 5 0 0 1 16 2.5z" fill="#C98A55" stroke="#7A4B26" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="14.3" cy="7" r="0.9" fill="#3B2412"/><circle cx="17.7" cy="7" r="0.9" fill="#3B2412"/>' +
      '<circle cx="16" cy="14" r="1.1" fill="#E0404F"/><circle cx="16" cy="18" r="1.1" fill="#FFFFFF"/>'
  },
  {
    id: "lavender-arrow", name: "Lavender arrow", group: "cute", x: 3, y: 2,
    svg:
      '<path d="M4 3 L4 25 L10 19.5 L14 28 L18 26.2 L14.2 18 L22.5 18 Z" fill="#C9B3E6" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M4 3 L4 25 L10 19.5 L14 28 L18 26.2 L14.2 18 L22.5 18 Z" fill="none" stroke="#7E5FAE" stroke-width="1.2" stroke-linejoin="round"/>'
  },
  {
    id: "heart", name: "Pink heart", group: "cute", x: 16, y: 16,
    svg:
      '<path d="M16 27.5C8 21.5 3.5 17 3.5 11.5A6.5 6.5 0 0 1 16 8.4a6.5 6.5 0 0 1 12.5 3.1C28.5 17 24 21.5 16 27.5z" fill="#F7A8C0" stroke="#C25A80" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M8.5 11a3 3 0 0 1 3-3" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>'
  },
  {
    id: "sparkle", name: "Gold sparkle", group: "cute", x: 16, y: 16,
    svg:
      '<path d="M16 2.5 C17.2 11 21 14.8 29.5 16 C21 17.2 17.2 21 16 29.5 C14.8 21 11 17.2 2.5 16 C11 14.8 14.8 11 16 2.5 Z" fill="#F5D27A" stroke="#B88A1E" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="26" cy="6" r="1.8" fill="#D4C5E8"/>'
  },
  {
    id: "pencil", name: "Little pencil", group: "cute", x: 2, y: 30,
    svg:
      '<path d="M3 29 L5 21 L22 4 A2.8 2.8 0 0 1 26 4 L28 6 A2.8 2.8 0 0 1 28 10 L11 27 Z" fill="#F5E6A8" stroke="#6B5634" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M22 4 A2.8 2.8 0 0 1 26 4 L28 6 A2.8 2.8 0 0 1 28 10 L25.5 12.5 L19.5 6.5 Z" fill="#F9C6CF" stroke="#6B5634" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M3 29 L5 21 L11 27 Z" fill="#F5D4B8" stroke="#6B5634" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M3 29 L3.9 25.6 L6.4 28.1 Z" fill="#2C1A0E"/>'
  },
  {
    id: "normal", name: "Normal", group: "normal", x: 0, y: 0, svg: ""
  }
];

export function cursorImage(c) {
  return "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' + c.svg + "</svg>"
  );
}

export function getCursor() {
  let id = null;
  try {
    id = localStorage.getItem(STORAGE_KEY);
  } catch (e) {}
  return CURSORS.some(function (c) { return c.id === id; }) ? id : DEFAULT_CURSOR;
}

export function applyCursor(id) {
  const c = CURSORS.find(function (x) { return x.id === id; });
  const root = document.documentElement;
  if (!c || c.id === "normal") {
    root.removeAttribute("data-cursor");
    root.style.removeProperty("--pinote-cursor");
    return;
  }
  root.setAttribute("data-cursor", c.id);
  root.style.setProperty("--pinote-cursor", 'url("' + cursorImage(c) + '") ' + c.x + " " + c.y);
}

export function setCursor(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch (e) {}
  applyCursor(id);
}
