/* Someone else's profile (#/u/<id>): the same banner as your own
   Folders page, with their emoji, their pet next to their name,
   and their public folders. Opened from "@name" on a folder. */

import { getProfile, AccessError } from "../store.js";
import { esc, btn, iconBtn, folderCard, openPlusLockModal } from "../ui.js";
import { bannerPetHTML, mountBannerPet } from "../pet.js";

export async function render(params) {

  let data;
  try {
    data = await getProfile(params.id);
  } catch (err) {
    if (!(err instanceof AccessError)) throw err;
    return {
      title: "Not found",
      html:
        '<div class="empty" style="margin-top:20px">This profile doesn’t exist.</div>' +
        '<div style="text-align:center;margin-top:16px">' + btn("Go to Explore", { href: "#/explore" }) + "</div>"
    };
  }

  const p = data.profile;
  const pinoteCount = data.folders.reduce(function (sum, f) { return sum + f.count; }, 0);

  const html =
    '<div class="title-row">' +
      iconBtn("back", "Back", { attrs: "data-back" }) +
      "<h1>" + esc(p.display) + "</h1>" +
    "</div>" +

    '<section class="profile-card" aria-label="' + esc(p.display) + '’s profile">' +
      "<div>" +
        '<span class="stat"><strong>' + esc(p.followers) + "</strong>followers</span>" +
        '<span class="stat"><strong>' + esc(p.following) + "</strong>following</span>" +
      "</div>" +
      '<div class="who">' +
        '<span class="avatar-btn avatar-btn--static" aria-hidden="true">' +
          '<span class="avatar-emoji">' + esc(p.emoji) + "</span>" +
        "</span>" +
        '<div class="who-row">' +
          '<span class="handle">@' + esc(p.username) + "</span>" +
          '<span class="banner-pet-strip">' + bannerPetHTML(p.pet, "@" + p.username + "’s") + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="stats-right">' +
        '<span class="stat"><strong>' + esc(data.folders.length) + "</strong>folders</span>" +
        '<span class="stat"><strong>' + esc(pinoteCount) + "</strong>pinotes</span>" +
      "</div>" +
    "</section>" +

    '<h2 class="section-title profile-folders-title">Public folders</h2>' +
    (data.folders.length
      ? '<div class="folder-grid">' + data.folders.map(function (f) { return folderCard(f); }).join("") + "</div>"
      : '<div class="empty">No public folders yet.</div>');

  return {
    html: html,
    title: "@" + p.username,
    mount: function (root) {
      root.querySelector("[data-back]").addEventListener("click", function () {
        if (history.length > 1) history.back();
        else location.hash = "#/explore";
      });
      root.addEventListener("click", function (e) {
        if (e.target.closest("[data-locked-folder]")) {
          e.preventDefault();
          openPlusLockModal();
        }
      });
      return mountBannerPet(root);
    }
  };
}
