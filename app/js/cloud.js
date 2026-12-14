/* =========================================================
   SUPABASE CONNECTION (sign-in + database)

   Used only when config.js has the Supabase URL and the
   PUBLISHABLE key (never the secret key). Every rule — who can
   see a folder, who can edit it, free limits — is enforced by
   the database (pinote-app/supabase/migrations). This file only
   asks; the database decides.
   ========================================================= */

import { CONFIG, DEMO_MODE } from "./config.js";

// The official Supabase library, loaded from a CDN (no build step).
// Pinned to major version 2.
export const SUPABASE_LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

let client = null;

// While a sign-in form is busy it decides where to go next itself
let holdRouting = false;
export function holdAuthRouting(value) {
  holdRouting = Boolean(value);
}

const state = {
  ready: false,
  user: null,        // Supabase auth user (id, email)
  profile: null,     // row from public.profiles
  plus: false
};

export async function supabase() {
  if (DEMO_MODE) throw new Error("Supabase is not set up (demo mode).");
  if (!client) {
    const lib = await import(SUPABASE_LIB);
    client = lib.createClient(CONFIG.supabase.url, CONFIG.supabase.publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    });
  }
  return client;
}

// Called once before the first page is shown
export async function initCloud(onChange) {
  const sb = await supabase();
  const { data } = await sb.auth.getSession();
  await loadUser(data.session ? data.session.user : null);
  state.ready = true;

  sb.auth.onAuthStateChange(function (event, session) {
    const before = state.user ? state.user.id : null;
    const after = session ? session.user.id : null;
    if (before === after && event !== "USER_UPDATED") return;
    // Supabase asks not to call it again inside this callback
    setTimeout(async function () {
      await loadUser(session ? session.user : null);
      if (onChange && !holdRouting) onChange();
    }, 0);
  });
}

async function loadUser(user) {
  state.user = user || null;
  state.profile = null;
  state.plus = false;
  if (!user) return;
  await refreshProfile();
}

export async function refreshProfile() {
  if (!state.user) return null;
  const sb = await supabase();
  const [{ data: profile }, { data: plus }] = await Promise.all([
    sb.from("profiles").select("*").eq("id", state.user.id).maybeSingle(),
    sb.rpc("is_plus", { uid: state.user.id })
  ]);
  state.profile = profile || null;
  state.plus = Boolean(plus);
  return state.profile;
}

export function cloudUser() { return state.user; }
export function cloudProfile() { return state.profile; }
export function cloudPlus() { return state.plus; }
export function signedIn() { return Boolean(state.user); }
export function onboarded() { return Boolean(state.profile && state.profile.onboarding_completed_at); }


/* ---------- Sign-up, sign-in, onboarding ---------- */

// Where the confirmation email sends people back to
function backToApp() {
  return location.origin + location.pathname + "#/signin?confirmed=1";
}

export async function signUp(email, password, username) {
  const sb = await supabase();
  const { data, error } = await sb.auth.signUp({
    email: email,
    password: password,
    options: {
      emailRedirectTo: backToApp(),
      data: { wanted_username: username }   // only a suggestion for the next step
    }
  });
  if (error) throw friendly(error);
  // With "Confirm email" on, there's no session until the email link is used
  if (data.session) await loadUser(data.session.user);
  return { needsEmailConfirm: !data.session };
}

export async function signIn(email, password) {
  const sb = await supabase();
  const { data, error } = await sb.auth.signInWithPassword({ email: email, password: password });
  if (error) throw friendly(error);
  await loadUser(data.user);
}

export async function signOut() {
  const sb = await supabase();
  await sb.auth.signOut();
  await loadUser(null);
}

// Username + Terms, then onboarding is complete
export async function finishOnboarding(username) {
  const sb = await supabase();
  const profile = state.profile || {};
  if (!profile.username || profile.username !== username.trim().toLowerCase()) {
    const { error } = await sb.rpc("set_username", { new_username: username });
    if (error) throw friendly(error);
  }
  if (!profile.terms_accepted_at) {
    const { error } = await sb.rpc("accept_terms", { version: CONFIG.termsVersion });
    if (error) throw friendly(error);
  }
  const { error } = await sb.rpc("complete_onboarding");
  if (error) throw friendly(error);
  await refreshProfile();
}

export function wantedUsername() {
  const meta = state.user && state.user.user_metadata;
  return (meta && meta.wanted_username) || "";
}


/* ---------- Errors in plain words ---------- */

export function friendly(error) {
  const msg = String((error && error.message) || error || "");
  let text = msg;
  if (/Invalid login credentials/i.test(msg)) text = "That email and password don’t match.";
  else if (/Email not confirmed/i.test(msg)) text = "Please confirm your email first: open the link we sent you.";
  else if (/User already registered/i.test(msg)) text = "There’s already an account with that email. Try signing in.";
  else if (/Password should be/i.test(msg)) text = "Please use a longer password (at least 8 characters).";
  else if (/rate limit/i.test(msg)) text = "Too many tries. Please wait a minute and try again.";
  else if (/Failed to fetch|NetworkError/i.test(msg)) text = "Can’t reach Pinote. Check your internet connection.";
  const e = new Error(text);
  e.raw = msg;
  e.code = error && error.code;
  return e;
}
