/* =========================================================
   PINOTE PLUS CHECKOUT (Paddle)

   The browser only OPENS Paddle's checkout. It never decides
   who is Plus: membership turns on only after Paddle tells our
   server (a Supabase Edge Function webhook) that the payment
   went through. Paddle secrets stay on the server.
   ========================================================= */

import { CONFIG, PADDLE_READY } from "./config.js";

let loading = null;
let initialized = false;
let currentListener = null;

function loadPaddle() {
  if (window.Paddle) return Promise.resolve(window.Paddle);
  if (loading) return loading;

  loading = new Promise(function (resolve, reject) {
    const script = document.createElement("script");
    script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    script.async = true;
    script.onload = function () { resolve(window.Paddle); };
    script.onerror = function () {
      loading = null;
      reject(new Error("Paddle could not load"));
    };
    document.head.appendChild(script);
  });

  return loading;
}

export function checkoutReady() {
  return PADDLE_READY;
}

/* Opens the checkout overlay.
   onEvent gets Paddle's events, e.g. "checkout.completed",
   "checkout.closed", "checkout.payment.failed", "checkout.error". */
export async function openPlusCheckout(opts) {

  if (!PADDLE_READY) return { status: "not_configured" };

  const Paddle = await loadPaddle();
  currentListener = opts.onEvent || null;

  if (!initialized) {
    if (CONFIG.paddle.environment === "sandbox") Paddle.Environment.set("sandbox");
    Paddle.Initialize({
      token: CONFIG.paddle.clientToken,
      eventCallback: function (event) {
        if (currentListener) currentListener(event);
      }
    });
    initialized = true;
  }

  Paddle.Checkout.open({
    items: [{ priceId: CONFIG.paddle.plusPriceId, quantity: 1 }],
    // Ties the payment to the Pinote account. The webhook reads this.
    customData: { pinote_user_id: opts.userId },
    customer: opts.email ? { email: opts.email } : undefined,
    settings: {
      displayMode: "overlay",
      theme: "light",
      allowLogout: false
    }
  });

  return { status: "opened" };
}
