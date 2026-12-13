/* SANDWICH STACK
   Our folder buddy (with a Christmas hat) catches falling food to
   build a sandwich. Tomato, lettuce, cheese and friends add a
   layer and points. Gross things (a sock, a fish bone, old gum,
   an apple core) cost one of your three lives. Eight layers make
   a finished sandwich and a bonus. */

import { folderBuddySVG } from "./art.js";
import { shellHTML, shellController } from "./shell.js";

const GOOD = [
  { id: "tomato", name: "Tomato", points: 10, color: "#E0404F" },
  { id: "lettuce", name: "Lettuce", points: 10, color: "#7BC47F" },
  { id: "cheese", name: "Cheese", points: 15, color: "#F5D27A" },
  { id: "ham", name: "Ham", points: 10, color: "#F4A7B4" },
  { id: "cucumber", name: "Cucumber", points: 10, color: "#9CCB86" },
  { id: "egg", name: "Egg", points: 15, color: "#FFF7E6" }
];

const GROSS = [
  { id: "sock", name: "Smelly sock" },
  { id: "fishbone", name: "Fish bone" },
  { id: "gum", name: "Old gum" },
  { id: "core", name: "Apple core" }
];

const LAYERS_PER_SANDWICH = 8;

export function html() {
  return shellHTML({
    stats: [{ key: "score", label: "Score" }, { key: "sandwiches", label: "Sandwiches" }],
    lives: true,
    stageClass: "sw-stage",
    stage: '<canvas data-canvas role="img" aria-label="Sandwich Stack: move the folder buddy to catch sandwich fillings and dodge gross things"></canvas>',
    emoji: "🥪",
    startTitle: "Sandwich Stack",
    startText: "Help the folder buddy build a sandwich! Catch tomato, lettuce, cheese and more. Dodge the gross stuff: catch three and the game is over.",
    hint: "<span>Move with your mouse, <kbd>←</kbd> <kbd>→</kbd>, or drag with your finger</span><span>Eight layers = <strong>✦ sandwich bonus</strong></span>"
  });
}

export function mount(root) {

  const ui = shellController(root, "sandwich");
  const stage = ui.stage;
  const canvas = root.querySelector("[data-canvas]");
  const ctx = canvas.getContext("2d");

  const ac = new AbortController();
  const on = function (t, type, fn, opts) {
    t.addEventListener(type, fn, Object.assign({ signal: ac.signal }, opts || {}));
  };

  // The folder buddy picture (happy and "oops" faces)
  const buddy = new Image();
  buddy.src = "data:image/svg+xml," + encodeURIComponent(folderBuddySVG({ arms: false }));
  const buddySad = new Image();
  buddySad.src = "data:image/svg+xml," + encodeURIComponent(folderBuddySVG({ sad: true, arms: false }));

  let W = 0, H = 0, dpr = 1;
  let raf = null;
  let state = "ready";       // ready | playing | paused | over
  let last = 0;
  let px = 0;                // buddy center x
  let target = null;         // where the pointer wants the buddy
  let keys = { left: false, right: false };
  let items = [];
  let stack = [];
  let score = 0, lives = 3, sandwiches = 0;
  let spawnIn = 0, elapsed = 0, sadFor = 0, cheer = 0;

  const BUDDY = 108;         // buddy drawing size in px
  const SW = 84;             // sandwich width in px

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = stage.clientWidth;
    H = stage.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if (!px) px = W / 2;
    px = Math.max(BUDDY / 2, Math.min(W - BUDDY / 2, px));
    draw();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  /* ---------- Drawing ---------- */

  function drawFood(kind, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 2;
    switch (kind) {
      case "tomato":
        ctx.fillStyle = "#E0404F"; circle(0, 0, r); ctx.fill();
        ctx.fillStyle = "#F27A86"; circle(0, 0, r * 0.7); ctx.fill();
        ctx.fillStyle = "#FBE3A5";
        for (let i = 0; i < 5; i++) { const a = i * 1.256; circle(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38, r * 0.1); ctx.fill(); }
        break;
      case "lettuce":
        ctx.fillStyle = "#7BC47F"; ctx.strokeStyle = "#4E9A62";
        ctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const rr = r * (i % 2 ? 0.8 : 1.05);
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.7);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(r * 0.7, 0); ctx.stroke();
        break;
      case "cheese":
        ctx.fillStyle = "#F5D27A"; ctx.strokeStyle = "#D9AE3E";
        ctx.beginPath(); ctx.moveTo(-r, r * 0.6); ctx.lineTo(r, r * 0.6); ctx.lineTo(r * 0.6, -r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E2BE5A"; circle(r * 0.1, r * 0.2, r * 0.15); ctx.fill(); circle(r * 0.55, r * 0.05, r * 0.1); ctx.fill();
        break;
      case "ham":
        ctx.fillStyle = "#F4A7B4"; ctx.strokeStyle = "#E07F92";
        ellipse(0, 0, r, r * 0.75); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FCD9DF"; ellipse(r * 0.2, -r * 0.1, r * 0.35, r * 0.22); ctx.fill();
        break;
      case "cucumber":
        ctx.fillStyle = "#4E9A62"; circle(0, 0, r); ctx.fill();
        ctx.fillStyle = "#CFEAB8"; circle(0, 0, r * 0.82); ctx.fill();
        ctx.fillStyle = "#9CCB86"; circle(0, 0, r * 0.35); ctx.fill();
        break;
      case "egg":
        ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#EADFCB";
        ellipse(0, 0, r, r * 0.8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#F5B942"; circle(r * 0.1, 0, r * 0.4); ctx.fill();
        break;
      case "sock":
        ctx.fillStyle = "#B8B3AA"; ctx.strokeStyle = "#8C877E";
        ctx.beginPath();
        ctx.moveTo(-r * 0.4, -r); ctx.lineTo(r * 0.3, -r); ctx.lineTo(r * 0.3, r * 0.2);
        ctx.quadraticCurveTo(r * 1.1, r * 0.2, r * 1.0, r * 0.75);
        ctx.quadraticCurveTo(r * 0.9, r, r * 0.3, r);
        ctx.lineTo(-r * 0.4, r); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#8C877E"; ctx.fillRect(-r * 0.4, -r, r * 0.7, r * 0.25);
        stink(r);
        break;
      case "fishbone":
        ctx.strokeStyle = "#9AA0A6"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.6, 0); ctx.stroke();
        for (let i = -2; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * r * 0.3, -r * 0.45); ctx.lineTo(i * r * 0.3 + r * 0.1, r * 0.45); ctx.stroke(); }
        ctx.fillStyle = "#C9CED3"; circle(r * 0.75, 0, r * 0.3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r * 1.25, -r * 0.4); ctx.moveTo(-r, 0); ctx.lineTo(-r * 1.25, r * 0.4); ctx.stroke();
        break;
      case "gum":
        ctx.fillStyle = "#E88FB4"; ctx.strokeStyle = "#C2638D";
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI * 2; const rr = r * (0.75 + (i % 3) * 0.12); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#C2638D"; ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.1); ctx.lineTo(r * 0.2, r * 0.2); ctx.stroke();
        stink(r);
        break;
      case "core":
        ctx.fillStyle = "#F6EBD0"; ctx.strokeStyle = "#B98B5A";
        ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.8); ctx.quadraticCurveTo(-r * 0.1, 0, -r * 0.55, r * 0.8);
        ctx.lineTo(r * 0.55, r * 0.8); ctx.quadraticCurveTo(r * 0.1, 0, r * 0.55, -r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#9C6B3F"; ellipse(0, -r * 0.85, r * 0.6, r * 0.18); ctx.fill(); ellipse(0, r * 0.85, r * 0.6, r * 0.18); ctx.fill();
        ctx.fillStyle = "#5B3A1E"; circle(0, -r * 0.1, r * 0.08); ctx.fill(); circle(0, r * 0.15, r * 0.08); ctx.fill();
        stink(r);
        break;
    }
    ctx.restore();
  }

  function stink(r) {
    ctx.strokeStyle = "rgba(120, 140, 90, 0.75)"; ctx.lineWidth = 1.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.5, -r * 1.15);
      ctx.quadraticCurveTo(i * r * 0.5 + 4, -r * 1.4, i * r * 0.5, -r * 1.65);
      ctx.stroke();
    }
  }

  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }

  // A flat sandwich layer, as it looks stacked
  function drawLayer(kind, x, y, w) {
    const h = 9;
    ctx.save();
    ctx.translate(x, y);
    const colors = {
      bread: ["#E7B877", "#C98A55"], tomato: ["#E0404F", "#B92E3D"], lettuce: ["#7BC47F", "#4E9A62"],
      cheese: ["#F5D27A", "#D9AE3E"], ham: ["#F4A7B4", "#E07F92"], cucumber: ["#9CCB86", "#4E9A62"], egg: ["#FFF7E6", "#F5B942"]
    };
    const c = colors[kind] || colors.bread;
    ctx.fillStyle = c[0]; ctx.strokeStyle = c[1]; ctx.lineWidth = 1.5;
    if (kind === "lettuce") {
      ctx.beginPath(); ctx.moveTo(-w / 2 - 4, 0);
      for (let i = 0; i <= 10; i++) ctx.lineTo(-w / 2 - 4 + ((w + 8) * i) / 10, i % 2 ? -h / 2 - 2 : h / 2);
      ctx.lineTo(w / 2 + 4, h / 2); ctx.lineTo(-w / 2 - 4, h / 2); ctx.closePath();
    } else if (kind === "cheese") {
      ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2 - 4, h / 2 + 5); ctx.lineTo(w / 2 - 12, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath();
    } else {
      roundRect(-w / 2, -h / 2, w, h, h / 2);
    }
    ctx.fill(); ctx.stroke();
    if (kind === "tomato" || kind === "cucumber") {
      ctx.fillStyle = kind === "tomato" ? "#FBE3A5" : "#CFEAB8";
      for (let i = -2; i <= 2; i++) { circle(i * w / 6, 0, 1.6); ctx.fill(); }
    }
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function buddyTop() { return H - BUDDY - 4; }

  // The bottom bread is held up above the buddy's hat
  function breadY() { return buddyTop() - 4; }

  // Top of the sandwich (where food lands)
  function stackTop() { return breadY() - 9 - stack.length * 8; }

  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // falling things
    items.forEach(function (it) { drawFood(it.kind, it.x, it.y, it.r); });

    // the buddy and its sandwich
    const bx = px - BUDDY / 2;
    const hop = cheer > 0 ? -Math.sin(cheer * 12) * 4 : 0;
    const by = buddyTop() + hop;
    const img = sadFor > 0 ? buddySad : buddy;
    const s = BUDDY / 100;
    const top = breadY() + hop;

    // arms reaching up to hold the bread
    ctx.strokeStyle = "#8E6FC0"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(bx + 13 * s, by + 62 * s); ctx.quadraticCurveTo(bx - 4, by + 30 * s, px - SW / 2 + 6, top + 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + 87 * s, by + 62 * s); ctx.quadraticCurveTo(bx + BUDDY + 4, by + 30 * s, px + SW / 2 - 6, top + 3); ctx.stroke();

    if (img.complete) ctx.drawImage(img, bx, by, BUDDY, BUDDY);

    drawLayer("bread", px, top, SW);
    stack.forEach(function (kind, i) { drawLayer(kind, px, top - 9 - i * 8, SW - 4); });
  }

  /* ---------- Game loop ---------- */

  function spawn() {
    const grossChance = Math.min(0.42, 0.22 + elapsed / 300);
    const gross = Math.random() < grossChance;
    const pool = gross ? GROSS : GOOD;
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const r = 15 + Math.random() * 4;
    items.push({
      kind: kind.id, gross: gross, good: gross ? null : kind,
      x: r + Math.random() * (W - r * 2),
      y: -r,
      r: r,
      vy: 95 + Math.min(170, elapsed * 3.2) + Math.random() * 40
    });
  }

  function loseLife(name) {
    lives -= 1;
    ui.lives(lives);
    ui.shake();
    sadFor = 0.8;
    ui.toast("Eww, " + name.toLowerCase() + "!");
    ui.say("Oops, a " + name.toLowerCase() + ". " + lives + " lives left.");
    if (lives <= 0) end();
  }

  function step(dt) {
    elapsed += dt;
    sadFor = Math.max(0, sadFor - dt);
    cheer = Math.max(0, cheer - dt);

    // movement: pointer target or arrow keys
    const speed = 520;
    if (keys.left) px -= speed * dt;
    if (keys.right) px += speed * dt;
    if (target !== null) px += (target - px) * Math.min(1, dt * 14);
    px = Math.max(BUDDY / 2, Math.min(W - BUDDY / 2, px));

    spawnIn -= dt;
    if (spawnIn <= 0) {
      spawn();
      spawnIn = Math.max(0.45, 1.15 - elapsed / 90) * (0.7 + Math.random() * 0.6);
    }

    const catchY = stackTop();
    const halfW = SW / 2;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      if (it.y + it.r >= catchY && it.y - it.r <= catchY + 14 && Math.abs(it.x - px) < halfW + it.r * 0.4) {
        items.splice(i, 1);
        if (it.gross) {
          loseLife(GROSS.find(function (g) { return g.id === it.kind; }).name);
          if (state !== "playing") return;
        } else {
          stack.push(it.kind);
          score += it.good.points;
          ui.set("score", score, true);
          if (stack.length >= LAYERS_PER_SANDWICH) {
            sandwiches += 1;
            score += 50;
            ui.set("score", score, true);
            ui.set("sandwiches", sandwiches, true);
            ui.toast("Sandwich complete! +50 ✦");
            ui.say("Sandwich complete!");
            cheer = 0.6;
            stack = [];
          }
        }
      } else if (it.y - it.r > H) {
        items.splice(i, 1);
      }
    }
  }

  function loop(now) {
    if (state !== "playing") return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
    if (state === "playing") raf = requestAnimationFrame(loop);
  }

  function start() {
    items = []; stack = [];
    score = 0; lives = 3; sandwiches = 0; elapsed = 0; spawnIn = 0.6; sadFor = 0; cheer = 0;
    target = null; px = W / 2;
    ui.set("score", 0); ui.set("sandwiches", 0); ui.lives(3);
    ui.hideOverlays();
    state = "playing";
    stage.classList.add("is-playing");
    stage.focus({ preventScroll: true });
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function end() {
    state = "over";
    stage.classList.remove("is-playing");
    cancelAnimationFrame(raf);
    draw();
    ui.over(score, {
      title: "Game over",
      text: sandwiches ? "You made " + sandwiches + (sandwiches === 1 ? " sandwich" : " sandwiches") + "! Your score" : "Your score",
      emoji: "🥪"
    });
  }

  function pause() {
    if (state !== "playing") return;
    state = "paused";
    stage.classList.remove("is-playing");
    cancelAnimationFrame(raf);
    ui.toast("Paused: tap or press a key to keep playing");
  }

  function resume() {
    if (state !== "paused") return;
    state = "playing";
    stage.classList.add("is-playing");
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  /* ---------- Controls ---------- */

  stage.tabIndex = 0;

  function pointerX(e) {
    const r = stage.getBoundingClientRect();
    return e.clientX - r.left;
  }

  on(stage, "pointermove", function (e) {
    if (state === "playing") target = pointerX(e);
  });
  on(stage, "pointerdown", function (e) {
    if (state === "paused") resume();
    if (state === "playing") target = pointerX(e);
  });

  on(window, "keydown", function (e) {
    if (!stage.isConnected) return;
    const k = e.key;
    if (k === "Escape" && state === "playing") { pause(); return; }
    if (state === "paused" && k !== "Tab") { resume(); return; }
    if (state !== "playing") return;
    if (k === "ArrowLeft" || k === "a" || k === "A") { keys.left = true; target = null; e.preventDefault(); }
    if (k === "ArrowRight" || k === "d" || k === "D") { keys.right = true; target = null; e.preventDefault(); }
  });
  on(window, "keyup", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });
  on(window, "blur", pause);
  on(document, "visibilitychange", function () { if (document.hidden) pause(); });

  buddy.onload = draw;
  ui.onStart(start);
  resize();

  return function destroy() {
    state = "over";
    cancelAnimationFrame(raf);
    ro.disconnect();
    ac.abort();
    ui.destroy();
  };
}
