/* SOFT SOUNDS
   Little pops made in the browser (no sound files to load).
   They play whenever the browser allows sound; if it blocks
   sound (or the phone is on silent), nothing plays. */

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
  }
  if (ctx.state === "suspended") ctx.resume().catch(function () {});
  return ctx;
}

// Taps and clicks let the browser start sound
document.addEventListener("pointerdown", audio, { once: true });

function blip(c, start, from, to, volume) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + 0.06);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + 0.13);
}

// One soft "new message" pop
export function messagePop() {
  const c = audio();
  if (!c || c.state !== "running") return;
  const t = c.currentTime;
  blip(c, t, 620, 700, 0.12);
  blip(c, t + 0.07, 880, 990, 0.1);
}
