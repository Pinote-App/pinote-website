/* Sign in, create an account, and choose your username.
   #/signin   email + password
   #/signup   email + password + username + Terms
   #/welcome  username + Terms (after the email link, or for older accounts) */

import { CONFIG, DEMO_MODE } from "../config.js";
import { signIn, signUp, signOut, signedIn, onboarded, finishOnboarding, wantedUsername, cloudProfile, holdAuthRouting } from "../cloud.js";
import { esc, btn } from "../ui.js";

function nextFrom(query) {
  const next = query.get("next") || "";
  // Only go to pages inside this app
  return /^\/[a-z]/.test(next) ? "#" + next : "#/folders";
}

function field(id, label, type, attrs) {
  return '<label class="auth-field" for="' + id + '">' +
    "<span>" + esc(label) + "</span>" +
    '<input class="text-input" id="' + id + '" type="' + type + '" ' + (attrs || "") + " />" +
  "</label>";
}

function termsBox() {
  return '<label class="auth-terms">' +
    '<input type="checkbox" data-terms required />' +
    "<span>I agree to the " +
      '<a href="' + esc(CONFIG.links.terms) + '" target="_blank" rel="noopener">Terms of Use</a> and the ' +
      '<a href="' + esc(CONFIG.links.privacy) + '" target="_blank" rel="noopener">Privacy Policy</a>.' +
    "</span>" +
  "</label>";
}

const USERNAME_HINT = "3–30 characters: lowercase letters, numbers, dots and underscores. Your friends share folders with you by this name.";

export async function render(params, query) {

  if (DEMO_MODE) {
    return {
      title: "Accounts",
      html: '<div class="empty" style="margin-top:20px">Accounts aren’t switched on in this preview yet.</div>'
    };
  }

  const mode = params.mode;
  const next = nextFrom(query);

  // Already signed in? Go on (or finish the username step)
  if (mode !== "welcome" && signedIn()) {
    location.replace(onboarded() ? next : "#/welcome?next=" + encodeURIComponent(next.slice(1)));
    return { html: "", title: "" };
  }
  if (mode === "welcome" && !signedIn()) {
    location.replace("#/signin");
    return { html: "", title: "" };
  }
  if (mode === "welcome" && onboarded()) {
    location.replace(next);
    return { html: "", title: "" };
  }

  let title, body;

  if (mode === "signin") {
    title = "Sign in";
    body =
      (query.get("confirmed") ? '<p class="auth-note">Email confirmed ✦ Sign in to continue.</p>' : "") +
      '<form class="auth-form" data-form novalidate>' +
        field("auth-email", "Email", "email", 'autocomplete="email" required data-email') +
        field("auth-password", "Password", "password", 'autocomplete="current-password" required data-password') +
        '<p class="form-error" data-error role="alert"></p>' +
        btn("Sign in", { type: "submit", attrs: "data-submit" }) +
      "</form>" +
      '<p class="auth-switch">New to Pinote? <a href="#/signup' + (query.get("next") ? "?next=" + encodeURIComponent(query.get("next")) : "") + '">Create a free account</a></p>';
  } else if (mode === "signup") {
    title = "Create your account";
    body =
      '<form class="auth-form" data-form novalidate>' +
        field("auth-email", "Email", "email", 'autocomplete="email" required data-email') +
        field("auth-password", "Password", "password", 'autocomplete="new-password" minlength="8" required data-password') +
        '<p class="hint">At least 8 characters.</p>' +
        field("auth-username", "Username", "text", 'autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" required data-username') +
        '<p class="hint">' + esc(USERNAME_HINT) + "</p>" +
        termsBox() +
        '<p class="form-error" data-error role="alert"></p>' +
        btn("Create account", { type: "submit", attrs: "data-submit" }) +
      "</form>" +
      '<p class="auth-switch">Already have an account? <a href="#/signin">Sign in</a></p>';
  } else {
    const profile = cloudProfile() || {};
    title = "Choose your username";
    body =
      '<form class="auth-form" data-form novalidate>' +
        field("auth-username", "Username", "text",
          'autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" required data-username value="' +
          esc(profile.username || wantedUsername()) + '"') +
        '<p class="hint">' + esc(USERNAME_HINT) + "</p>" +
        (profile.terms_accepted_at ? "" : termsBox()) +
        '<p class="form-error" data-error role="alert">' + esc(query.get("error") || "") + "</p>" +
        btn("Continue", { type: "submit", attrs: "data-submit" }) +
      "</form>" +
      '<p class="auth-switch"><button type="button" class="link-btn" data-signout>Sign out</button></p>';
  }

  const html =
    '<section class="auth card">' +
      "<h1>" + esc(title) + "</h1>" +
      body +
    "</section>";

  return {
    html: html,
    title: title,
    mount: function (root) {

      const form = root.querySelector("[data-form]");
      const error = root.querySelector("[data-error]");
      const submit = root.querySelector("[data-submit]");
      const email = root.querySelector("[data-email]");
      const password = root.querySelector("[data-password]");
      const username = root.querySelector("[data-username]");
      const terms = root.querySelector("[data-terms]");

      const signout = root.querySelector("[data-signout]");
      if (signout) {
        signout.addEventListener("click", async function () {
          await signOut();
          location.hash = "#/signin";
        });
      }

      const fail = function (message, focusEl) {
        error.textContent = message;
        submit.disabled = false;
        if (focusEl) focusEl.focus();
      };

      const checkUsername = function () {
        username.value = username.value.trim().replace(/^@/, "").toLowerCase();
        if (!/^[a-z0-9._]{3,30}$/.test(username.value)) {
          fail(USERNAME_HINT, username);
          return false;
        }
        return true;
      };

      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        error.textContent = "";

        if (email && !/^\S+@\S+\.\S+$/.test(email.value.trim())) return fail("Please enter your email address.", email);
        if (password && password.value.length < (mode === "signup" ? 8 : 1)) {
          return fail(mode === "signup" ? "Please use at least 8 characters." : "Please enter your password.", password);
        }
        if (username && !checkUsername()) return;
        if (terms && !terms.checked) return fail("Please agree to the Terms of Use and Privacy Policy.", terms);

        submit.disabled = true;
        holdAuthRouting(true);

        try {
          if (mode === "signin") {
            await signIn(email.value.trim(), password.value);
            location.replace(onboarded() ? next : "#/welcome?next=" + encodeURIComponent(next.slice(1)));
          } else if (mode === "signup") {
            const result = await signUp(email.value.trim(), password.value, username.value);
            if (result.needsEmailConfirm) {
              root.querySelector(".auth").innerHTML =
                "<h1>Check your email ✉️</h1>" +
                "<p>We sent a link to <strong>" + esc(email.value.trim()) + "</strong>. Open it to confirm your account, then sign in.</p>" +
                '<p class="auth-switch"><a href="#/signin">Go to sign in</a></p>';
              return;
            }
            try {
              await finishOnboarding(username.value);
            } catch (err) {
              // The account exists now; pick another username on the next step
              location.replace("#/welcome?next=" + encodeURIComponent(next.slice(1)) + "&error=" + encodeURIComponent(err.message || ""));
              return;
            }
            location.replace(next);
          } else {
            await finishOnboarding(username.value);
            location.replace(next);
          }
        } catch (err) {
          fail(err.message || "Something went wrong. Please try again.");
        } finally {
          holdAuthRouting(false);
        }
      });

      (email || username).focus();
    }
  };
}
