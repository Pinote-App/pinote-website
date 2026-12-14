/* =========================================================
   PINOTE WEB APP — SETTINGS

   Everything here is PUBLIC (anyone can see it in the browser).
   Only put publishable values here:
     - the Supabase URL and the Supabase PUBLISHABLE (anon) key
     - the Paddle CLIENT-SIDE token (starts with "test_" or "live_")
     - Paddle PRICE ids (start with "pri_")

   NEVER put here: the Supabase secret / service role key,
   a Paddle API key, or a Paddle webhook secret. Those live
   only in Supabase Edge Function secrets.
   ========================================================= */

export const CONFIG = {

  supabase: {
    url: "",
    publishableKey: ""
  },

  paddle: {
    // "sandbox" = test mode (no real money). Only switch to
    // "production" after Barbara and her mom approve live payments.
    environment: "sandbox",
    clientToken: "",
    plusPriceId: ""
  },

  // Pinote Plus offer: NOT decided yet. Leave null until approved.
  // These are only for display; the real price comes from Paddle.
  plus: {
    priceLabel: null,     // e.g. "€3.99"
    interval: null,       // "month" or "year"
    trialDays: null       // e.g. 7
  },

  // Saved with each account when the Terms are accepted at sign-up.
  // Which Terms/Privacy version counts as "v1" is still open (N2):
  // change this label when the final Terms are published.
  termsVersion: "2026-12-draft",

  limits: {
    freeFolders: 3,
    freePinotesPerFolder: 3
  },

  links: {
    terms: "https://pinoteapp.com/#terms",
    privacy: "https://pinoteapp.com/#privacy",
    support: "https://pinoteapp.com/#support"
  }
};

// Demo mode runs on sample data saved in this browser only.
// It switches off automatically once Supabase is filled in above.
export const DEMO_MODE = !CONFIG.supabase.url || !CONFIG.supabase.publishableKey;

export const PADDLE_READY = Boolean(CONFIG.paddle.clientToken && CONFIG.paddle.plusPriceId);
