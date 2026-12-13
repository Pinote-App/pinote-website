/* Pinote Plus: glitter card, benefits, upgrade button */

import { CONFIG, DEMO_MODE } from "../config.js";
import { getSession, isPlus } from "../store.js";
import { checkoutReady, openPlusCheckout } from "../checkout.js";
import { esc, btn, openModal, closeModal, toast } from "../ui.js";

// Only benefits that exist at launch (decision B6)
const BENEFITS = [
  "Unlimited folders",
  "Unlimited pinotes",
  "Every Pinote Plus curated folder",
  "Glitter folder finishes",
  "White note paper",
  "Photo thumbnails on your folders",
  "Barbara’s illustrated avatars"
];

export async function render() {

  const plus = isPlus();
  const offer = CONFIG.plus;
  const testMode = CONFIG.paddle.environment === "sandbox";

  const priceLine = offer.priceLabel
    ? esc(offer.priceLabel) + (offer.interval ? " / " + esc(offer.interval) : "")
    : "Price coming soon";

  const trialLine = offer.trialDays
    ? esc(offer.trialDays) + "-day free trial, cancel anytime"
    : "Cancel anytime";

  const html =
    '<section class="plus-hero" aria-labelledby="plus-title">' +
      '<span class="sparkle" aria-hidden="true">✦</span>' +
      '<h1 id="plus-title">Pinote Plus</h1>' +
      "<p>More room for the things you keep, plus the sparkly extras.</p>" +
      '<span class="plus-status">' + (plus ? "Your Pinote+ is active" : "You’re on Pinote Free") + "</span>" +
    "</section>" +

    '<div class="plus-layout">' +
      '<ul class="benefits" aria-label="What you get with Pinote Plus">' +
        BENEFITS.map(function (b) {
          return '<li><span class="star" aria-hidden="true">★</span>' + esc(b) + "</li>";
        }).join("") +
      "</ul>" +

      '<div class="card price-box">' +
        (plus
          ? '<p class="price">You’re a Plus member ✦</p>' +
            '<p class="price-note">Thank you for supporting Pinote.</p>' +
            btn("Manage subscription", { variant: "secondary", block: true, attrs: "data-manage" })
          : '<p class="price">' + priceLine + "</p>" +
            '<p class="price-note">' + trialLine + "</p>" +
            btn("Upgrade to Pinote Plus", { variant: "glitter", icon: "✦", block: true, attrs: "data-upgrade" })) +
        (testMode
          ? '<div class="test-mode-note"><strong>Test mode.</strong> Payments use Paddle’s sandbox, so no real money moves. ' +
            "Price, trial and billing period are placeholders until they’re approved.</div>"
          : "") +
      "</div>" +
    "</div>";

  return {
    html: html,
    title: "Pinote Plus",
    mount: function (root) {

      const upgrade = root.querySelector("[data-upgrade]");
      if (upgrade) upgrade.addEventListener("click", startUpgrade);

      const manage = root.querySelector("[data-manage]");
      if (manage) manage.addEventListener("click", manageSubscription);

      // Paddle can send people back here after paying
      const params = new URLSearchParams(location.hash.split("?")[1] || "");
      if (params.get("checkout") === "success") showConfirming();
    }
  };
}

function okButton() {
  return '<div class="modal-actions">' + btn("Okay", { attrs: "data-modal-close" }) + "</div>";
}

async function startUpgrade() {

  if (!checkoutReady()) {
    openModal({
      title: "Test checkout isn’t connected yet",
      body:
        "<p>Everything on this page is ready. To open a test checkout, Pinote needs a free Paddle <strong>sandbox</strong> account " +
        "with a “Pinote Plus” price, and its client-side token added to the app’s settings.</p>" +
        "<p>No real money is involved in sandbox mode.</p>" +
        okButton()
    });
    return;
  }

  let completed = false;
  const session = getSession();

  try {
    await openPlusCheckout({
      userId: session.userId,
      email: session.email,
      onEvent: function (event) {
        if (event.name === "checkout.completed") {
          completed = true;
          showConfirming();
        }
        if (event.name === "checkout.closed" && !completed) {
          toast("Checkout closed. You weren’t charged.");
        }
        if (event.name === "checkout.payment.failed") {
          toast("That payment didn’t go through. Try another card, nothing was charged.");
        }
        if (event.name === "checkout.error") {
          toast("Checkout hit a problem. Please try again in a moment.");
        }
      }
    });
  } catch (err) {
    toast("Couldn’t open checkout. Check your connection and try again.");
  }
}

// Plus turns on only after the server hears from Paddle
function showConfirming() {
  openModal({
    title: "Thank you! Confirming your membership…",
    body: DEMO_MODE
      ? "<p>Paddle accepted the test payment. In this demo there’s no server yet, so Plus doesn’t switch on by itself. " +
        "Once Supabase is connected, the server turns Plus on as soon as Paddle confirms the payment.</p>" + okButton()
      : "<p>This usually takes a few seconds. You can keep using Pinote, and Plus will switch on by itself.</p>" + okButton()
  });
}

function manageSubscription() {
  openModal({
    title: "Manage your subscription",
    body: DEMO_MODE
      ? "<p>When payments are connected, this button opens Paddle’s secure page where you can change your card, see invoices or cancel.</p>" + okButton()
      : "<p>Opening your subscription page…</p>",
    onMount: function () {
      if (!DEMO_MODE) {
        // TODO when Supabase is connected: call the paddle-portal Edge Function
        closeModal();
      }
    }
  });
}

