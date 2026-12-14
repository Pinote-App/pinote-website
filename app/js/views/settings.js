/* Settings (launch list, decision B5) + demo tools.
   Same layout as the original: grey section label, white rounded card. */

import { CONFIG, DEMO_MODE } from "../config.js";
import { isPlus, setDemoPlus, resetDemo, getSession } from "../store.js";
import { esc, icon, toast, btn } from "../ui.js";
import { signOut, cloudUser } from "../cloud.js";
import { openAccountPopup } from "../guest.js";
import { CURSORS, cursorImage, getCursor, setCursor } from "../cursor.js";
import { PETS, petSVG, getPet, setPet, peekNow } from "../pet.js";

export async function render() {

  const session = getSession();
  const plus = isPlus();

  const row = function (iconName, label, hint, right) {
    return "<li>" +
      '<span class="row-icon">' + icon(iconName) + "</span>" +
      '<span class="row-text">' + esc(label) + (hint ? '<span class="hint">' + esc(hint) + "</span>" : "") + "</span>" +
      (right || "") +
      "</li>";
  };

  const linkRow = function (iconName, label, href, external) {
    return "<li>" +
      '<a class="row-link" href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" +
        '<span class="row-icon">' + icon(iconName) + "</span>" +
        '<span class="row-text">' + esc(label) + "</span>" +
        '<span class="row-icon">' + icon("right") + "</span>" +
      "</a>" +
      "</li>";
  };

  const soon = "Available once sign-in is connected";

  const section = function (label, rows) {
    return "<section>" +
      '<h2 class="section-label">' + esc(label) + "</h2>" +
      '<ul class="settings-list card">' + rows + "</ul>" +
      "</section>";
  };

  // Cursor picker: Christmas, cute, or the computer's normal one
  const current = getCursor();
  const option = function (c) {
    const preview = c.id === "normal"
      ? '<span class="cursor-normal-icon" aria-hidden="true">' + icon("pointer") + "</span>"
      : '<img src="' + cursorImage(c) + '" alt="" width="32" height="32" />';
    return '<label class="cursor-option">' +
      '<input type="radio" name="cursor" value="' + esc(c.id) + '"' + (c.id === current ? " checked" : "") + " />" +
      '<span class="cursor-tile" style="' + (c.id === "normal" ? "" : "cursor:url(&quot;" + cursorImage(c) + "&quot;) " + c.x + " " + c.y + ", auto") + '">' +
        preview + '<span class="cursor-name">' + esc(c.name) + "</span>" +
      "</span>" +
    "</label>";
  };
  const group = function (label, groupId) {
    return '<fieldset class="cursor-group">' +
      "<legend>" + esc(label) + "</legend>" +
      '<div class="cursor-grid">' +
        CURSORS.filter(function (c) { return c.group === groupId; }).map(option).join("") +
      "</div>" +
    "</fieldset>";
  };
  const cursorSection =
    "<section>" +
      '<h2 class="section-label">Cursor</h2>' +
      '<div class="card cursor-card">' +
        '<p class="hint cursor-help">Pick the little pointer that follows your mouse. Hover over one to try it. (Phones and tablets don’t show a cursor.)</p>' +
        group("Christmas ✦", "christmas") +
        group("Cute", "cute") +
        group("Your computer’s own", "normal") +
      "</div>" +
    "</section>";

  // Screen pet picker
  const pet = getPet();
  const petOption = function (id, name, pic) {
    return '<label class="cursor-option">' +
      '<input type="radio" name="pet" value="' + esc(id) + '"' + (id === pet ? " checked" : "") + " />" +
      '<span class="cursor-tile">' + pic + '<span class="cursor-name">' + esc(name) + "</span></span>" +
    "</label>";
  };
  const petSection =
    "<section>" +
      '<h2 class="section-label">Screen pet</h2>' +
      '<div class="card cursor-card">' +
        '<p class="hint cursor-help">Now and then your pet peeks out from behind a folder. Click it and it leaves you a tiny doodle or note.</p>' +
        '<fieldset class="cursor-group"><legend class="visually-hidden">Choose your screen pet</legend>' +
          '<div class="cursor-grid">' +
            PETS.map(function (p) { return petOption(p.id, p.name, petSVG(p, 40)); }).join("") +
            petOption("none", "No pet", '<span class="cursor-normal-icon" aria-hidden="true" style="font-size:22px">🚫</span>') +
          "</div>" +
        "</fieldset>" +
        '<div class="pet-actions">' + btn("Say hi now", { variant: "secondary", small: true, attrs: "data-pet-hi" + (pet === "none" ? " disabled" : "") }) + "</div>" +
      "</div>" +
    "</section>";

  const html =
    '<div class="page-head"><h1 class="page-title page-title--plain">Settings</h1></div>' +

    '<div class="settings-grid">' +

      "<div>" +
        section("Account",
          (DEMO_MODE
            ? row("at", "Username", "@" + session.username + " · " + soon) +
              row("text", "Display name", soon) +
              row("block", "Blocked users", soon) +
              row("logout", "Log out", soon) +
              row("trash", "Delete my account", soon)
            : !cloudUser()
            ? "<li>" +
                '<button type="button" class="row-link" data-account-popup style="border:0;background:none;padding:0;cursor:pointer;text-align:left">' +
                  '<span class="row-icon">' + icon("at") + "</span>" +
                  '<span class="row-text">Sign in or create an account<span class="hint">You’re using Pinote as a guest. Your folders are saved on this device.</span></span>' +
                "</button>" +
              "</li>"
            : row("at", "Username", "@" + session.username + (cloudUser() && cloudUser().email ? " · " + cloudUser().email : "")) +
              row("text", "Display name", "Coming soon") +
              row("block", "Blocked users", "Coming soon") +
              "<li>" +
                '<button type="button" class="row-link" data-signout style="border:0;background:none;padding:0;cursor:pointer;text-align:left">' +
                  '<span class="row-icon">' + icon("logout") + "</span>" +
                  '<span class="row-text">Log out</span>' +
                "</button>" +
              "</li>" +
              row("trash", "Delete my account", "Coming soon"))) +

        section("Pinote Plus",
          linkRow("star", plus ? "Manage Pinote Plus" : "See Pinote Plus", "#/plus", false)) +

        cursorSection +
        petSection +
      "</div>" +

      "<div>" +
        section("Help & legal",
          linkRow("help", "Support", CONFIG.links.support, true) +
          linkRow("doc", "Terms of Use", CONFIG.links.terms, true) +
          linkRow("shield", "Privacy Policy", CONFIG.links.privacy, true)) +

        (DEMO_MODE
          ? section("Demo tools (only in this preview)",
              row("star", "Pretend I’m Pinote Plus", "To try locked folders both ways. Real Plus comes only from a confirmed payment.",
                '<label class="switch"><input type="checkbox" data-demo-plus' + (plus ? " checked" : "") + ' aria-label="Pretend I’m Pinote Plus" /><span></span></label>') +
              "<li>" +
                '<button type="button" class="row-link" data-demo-reset style="border:0;background:none;padding:0;cursor:pointer;text-align:left">' +
                  '<span class="row-icon">' + icon("trash") + "</span>" +
                  '<span class="row-text">Reset demo data<span class="hint">Deletes the folders and pinotes you made in this browser.</span></span>' +
                "</button>" +
              "</li>")
          : "") +
      "</div>" +

    "</div>";

  return {
    html: html,
    title: "Settings",
    mount: function (root) {

      root.querySelectorAll('input[name="pet"]').forEach(function (input) {
        input.addEventListener("change", function () {
          setPet(input.value);
          const hi = root.querySelector("[data-pet-hi]");
          hi.disabled = input.value === "none";
          const chosen = PETS.find(function (p) { return p.id === input.value; });
          toast(chosen ? "Your screen pet: " + chosen.name : "No screen pet");
        });
      });

      root.querySelector("[data-pet-hi]").addEventListener("click", peekNow);

      root.querySelectorAll('input[name="cursor"]').forEach(function (input) {
        input.addEventListener("change", function () {
          setCursor(input.value);
          const chosen = CURSORS.find(function (c) { return c.id === input.value; });
          toast("Cursor: " + chosen.name);
        });
      });

      const join = root.querySelector("[data-account-popup]");
      if (join) join.addEventListener("click", openAccountPopup);

      const out = root.querySelector("[data-signout]");
      if (out) {
        out.addEventListener("click", async function () {
          await signOut();
          toast("Logged out");
          location.hash = "#/signin";
        });
      }

      const toggle = root.querySelector("[data-demo-plus]");
      if (toggle) {
        toggle.addEventListener("change", function () {
          setDemoPlus(toggle.checked);
          toast(toggle.checked ? "Demo: you’re Pinote Plus ✦" : "Demo: back to Free");
          window.dispatchEvent(new Event("pinote:plus-changed"));
        });
      }

      const reset = root.querySelector("[data-demo-reset]");
      if (reset) {
        reset.addEventListener("click", function () {
          if (!window.confirm("Delete the folders and pinotes you made in this demo?")) return;
          resetDemo();
          toast("Demo data reset");
          window.dispatchEvent(new Event("pinote:plus-changed"));
        });
      }
    }
  };
}
