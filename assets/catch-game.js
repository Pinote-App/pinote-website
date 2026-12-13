/* =========================================================
   PINOTE MINI-GAME: CATCH THE FALLING PINOTES
   Used by the Games folder in the web app (Explore → Games).

   How to use:
     PinoteCatchGame.markup()      -> the game's HTML
     PinoteCatchGame.mount(rootEl) -> starts it inside rootEl,
                                      returns a function that stops it
   ========================================================= */

(function () {

  function markup() {
    return `
        <div class="game-card">

          <div class="game-hud">

            <div class="hud-pill">
              <span class="hud-label">Score</span>
              <span id="game-score" class="hud-value">0</span>
            </div>

            <div
              id="game-lives"
              class="hud-lives"
              role="img"
              aria-label="3 lives left"
            >
              <span>♥</span><span>♥</span><span>♥</span>
            </div>

            <div class="hud-pill">
              <span class="hud-label">Best</span>
              <span id="game-best" class="hud-value">0</span>
            </div>

          </div>


          <div
            id="game-stage"
            class="game-stage"
          >

            <canvas
              id="game-canvas"
              role="img"
              aria-label="Catch the falling Pinotes game: move the glitter folder to catch notes"
            ></canvas>

            <div id="game-toast" class="game-toast" aria-hidden="true"></div>


            <!-- Start screen -->
            <div id="game-start" class="game-overlay is-visible">
              <div class="overlay-panel">
                <span class="overlay-emoji" aria-hidden="true">✦</span>
                <h3>Ready to catch?</h3>
                <p>
                  Catch every note you can. Golden notes
                  are worth 3 points. Miss three and the
                  game is over.
                </p>
                <button
                  type="button"
                  class="button primary"
                  data-game-action="start"
                >
                  Start game
                </button>
              </div>
            </div>


            <!-- Pause screen -->
            <div id="game-pause" class="game-overlay">
              <div class="overlay-panel">
                <span class="overlay-emoji" aria-hidden="true">☾</span>
                <h3>Paused</h3>
                <p>Take a breath, your folder will wait.</p>
                <button
                  type="button"
                  class="button primary"
                  data-game-action="resume"
                >
                  Keep playing
                </button>
              </div>
            </div>


            <!-- Game over screen -->
            <div
              id="game-over"
              class="game-overlay"
              aria-live="polite"
            >
              <div class="overlay-panel">
                <h3>Game over</h3>
                <p>Your score</p>
                <span id="game-final-score" class="final-score">0</span>
                <span id="game-new-best" class="new-best">✦ New best score ✦</span>
                <button
                  type="button"
                  class="button primary"
                  data-game-action="start"
                >
                  Play again
                </button>
              </div>
            </div>

          </div>


          <div class="game-hint">
            <span>Move with your mouse, <kbd>←</kbd> <kbd>→</kbd>, or drag with your finger</span>
            <span><strong>✦ Golden notes</strong> = 3 points</span>
          </div>

        </div>
`;
  }

  function mount(root) {

    // Every listener is registered with this, so destroy() can remove them all
    const listeners = new AbortController();
    const observers = [];

    function on(target, type, handler) {
      target.addEventListener(type, handler, { signal: listeners.signal });
    }


    const stage = root.querySelector("#game-stage");
    const canvas = root.querySelector("#game-canvas");

    if (!stage || !canvas || !canvas.getContext) return function () {};

    const ctx = canvas.getContext("2d");

    const scoreEl = root.querySelector("#game-score");
    const bestEl = root.querySelector("#game-best");
    const livesEl = root.querySelector("#game-lives");
    const toastEl = root.querySelector("#game-toast");
    const startScreen = root.querySelector("#game-start");
    const pauseScreen = root.querySelector("#game-pause");
    const overScreen = root.querySelector("#game-over");
    const finalScoreEl = root.querySelector("#game-final-score");
    const newBestEl = root.querySelector("#game-new-best");


    /* ---------- Settings you can tweak ---------- */

    const MAX_LIVES = 3;
    const START_SPEED = 150;        // how fast notes fall at the start (pixels per second)
    const MAX_SPEED = 560;          // fastest they can ever fall
    const START_SPAWN_GAP = 1.1;    // seconds between new notes at the start
    const MIN_SPAWN_GAP = 0.36;     // shortest gap between notes
    const GOLD_CHANCE = 0.1;        // 10% of notes are golden (worth 3)
    const KEYBOARD_SPEED = 640;     // how fast arrow keys move the folder
    const KEY_TAP_STEP = 28;        // how far one quick arrow tap moves it
    const POINTS_PER_LEVEL = 10;    // "Faster!" message every 10 points

    // Pinote brand colors
    const PAPERS = [
      { paper: "#F5EDD6", header: "#EFE0BE", border: "#C4A882" },  // Original
      { paper: "#FFFFFF", header: "#F7E8EC", border: "#EAD0D8" }   // White
    ];

    const TAPES = ["#F9C6CF", "#F5E6A8", "#C5E8D4", "#D4C5E8", "#C5DAF0", "#F5D4B8"];

    const SPARKLE_COLORS = ["#ecd39f", "#f6c3d2", "#bea3df", "#ffffff", "#e59ab4"];

    // The same glitter texture as the folders on the page
    const glitterImage = new Image();
    glitterImage.src =
      "https://media.base44.com/images/public/69b3fa90f586ce5150620167/e6eba321b_generated_image.png";
    glitterImage.onload = function () {
      if (state !== "playing") draw(0);
    };


    /* ---------- Game state ---------- */

    let W = 0;
    let H = 0;
    let state = "ready";   // ready | playing | paused | over
    let notes = [];
    let sparkles = [];
    let score = 0;
    let lives = MAX_LIVES;
    let level = 1;
    let elapsed = 0;
    let spawnTimer = 0;
    let lastTime = 0;
    let rafId = null;
    let best = loadBest();

    const keys = { left: false, right: false };

    const folder = {
      x: 0,
      y: 0,
      w: 116,
      h: 74,
      targetX: 0,
      bounce: 0
    };

    let noteW = 48;
    let noteH = 58;


    /* ---------- Helpers ---------- */

    function clamp(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function loadBest() {
      try {
        return parseInt(localStorage.getItem("pinoteCatchBest"), 10) || 0;
      } catch (e) {
        return 0;
      }
    }

    function saveBest(value) {
      try {
        localStorage.setItem("pinoteCatchBest", String(value));
      } catch (e) {}
    }

    function roundedRect(x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }

    function starPath(x, y, r) {
      const inner = r * 0.38;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const radius = i % 2 === 0 ? r : inner;
        const angle = (Math.PI / 4) * i - Math.PI / 2;
        const px = x + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    function currentSpeed() {
      return Math.min(MAX_SPEED, START_SPEED + elapsed * 5 + score * 3.2);
    }

    function spawnGap() {
      return Math.max(MIN_SPAWN_GAP, START_SPAWN_GAP - elapsed * 0.012 - score * 0.01);
    }

    function noteX(n) {
      return clamp(n.baseX + Math.sin(n.t * 1.6 + n.phase) * n.sway, 4, W - n.w - 4);
    }


    /* ---------- Sizing (sharp on Retina screens) ---------- */

    function resize() {

      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      W = rect.width;
      H = rect.height;

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const small = W < 480;

      folder.w = small ? 94 : 116;
      folder.h = small ? 60 : 74;
      folder.y = H - folder.h - 20;

      noteW = small ? 40 : 48;
      noteH = Math.round(noteW * 1.2);

      if (state === "ready") {
        folder.x = folder.targetX = (W - folder.w) / 2;
      }

      folder.x = clamp(folder.x, 0, W - folder.w);
      folder.targetX = clamp(folder.targetX, 0, W - folder.w);

      if (state !== "playing") draw(0);
    }


    /* ---------- Screens ---------- */

    function showScreen(screen) {
      [startScreen, pauseScreen, overScreen].forEach(function (s) {
        s.classList.toggle("is-visible", s === screen);
      });
    }

    function showToast(text) {
      toastEl.textContent = text;
      toastEl.classList.remove("show");
      void toastEl.offsetWidth;   // restart the animation
      toastEl.classList.add("show");
    }

    function updateHud() {

      scoreEl.textContent = score;
      bestEl.textContent = best;

      const hearts = livesEl.querySelectorAll("span");
      hearts.forEach(function (heart, i) {
        heart.classList.toggle("lost", i >= lives);
      });

      livesEl.setAttribute(
        "aria-label",
        lives + (lives === 1 ? " life left" : " lives left")
      );
    }

    function bumpScore() {
      scoreEl.classList.remove("bump");
      void scoreEl.offsetWidth;
      scoreEl.classList.add("bump");
    }


    /* ---------- Game flow ---------- */

    function startGame() {

      notes = [];
      sparkles = [];
      score = 0;
      lives = MAX_LIVES;
      level = 1;
      elapsed = 0;
      spawnTimer = 0.5;
      keys.left = keys.right = false;

      folder.x = folder.targetX = (W - folder.w) / 2;
      folder.bounce = 0;

      updateHud();
      showScreen(null);

      stage.classList.add("is-playing");
      state = "playing";

      // Let arrow keys work right away
      stage.focus({ preventScroll: true });

      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function pauseGame() {

      if (state !== "playing") return;

      state = "paused";
      keys.left = keys.right = false;
      stage.classList.remove("is-playing");
      showScreen(pauseScreen);
    }

    function resumeGame() {

      if (state !== "paused") return;

      showScreen(null);
      stage.classList.add("is-playing");
      state = "playing";
      stage.focus({ preventScroll: true });

      lastTime = performance.now();
      if (!rafId) rafId = requestAnimationFrame(frame);
    }

    function endGame() {

      state = "over";
      keys.left = keys.right = false;
      stage.classList.remove("is-playing");

      const isNewBest = score > best;

      if (isNewBest) {
        best = score;
        saveBest(best);
      }

      finalScoreEl.textContent = score;
      newBestEl.classList.toggle("show", isNewBest && score > 0);

      updateHud();
      draw(performance.now() / 1000);
      showScreen(overScreen);

      const replayButton = overScreen.querySelector("button");
      setTimeout(function () {
        if (state === "over") replayButton.focus({ preventScroll: true });
      }, 350);
    }


    /* ---------- Notes and sparkles ---------- */

    function spawnNote() {

      const gold = score >= 5 && Math.random() < GOLD_CHANCE;

      notes.push({
        baseX: rand(6, Math.max(6, W - noteW - 6)),
        y: -noteH - 10,
        w: noteW,
        h: noteH,
        vy: currentSpeed() * rand(0.85, 1.15),
        rot: rand(-0.25, 0.25),
        spin: rand(-0.8, 0.8),
        sway: rand(0, 16),
        phase: rand(0, Math.PI * 2),
        t: 0,
        gold: gold,
        paper: PAPERS[Math.floor(Math.random() * PAPERS.length)],
        tape: TAPES[Math.floor(Math.random() * TAPES.length)],
        caught: false
      });
    }

    function burst(x, y, amount, gold) {

      for (let i = 0; i < amount; i++) {

        const angle = rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const speed = rand(90, 260);

        sparkles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: rand(3, gold ? 8 : 6),
          life: 0,
          maxLife: rand(0.5, 0.9),
          spin: rand(-4, 4),
          rot: 0,
          color: gold
            ? (Math.random() < 0.6 ? "#e2bf6b" : "#fff3c9")
            : SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)]
        });
      }
    }

    function catchNote(n) {

      n.caught = true;
      n.vy = Math.max(n.vy, 260);

      score += n.gold ? 3 : 1;
      folder.bounce = 1;

      burst(noteX(n) + n.w / 2, folder.y + 4, n.gold ? 20 : 11, n.gold);

      bumpScore();
      updateHud();

      if (n.gold) showToast("✦ Golden note +3");

      const newLevel = 1 + Math.floor(score / POINTS_PER_LEVEL);

      if (newLevel > level) {
        level = newLevel;
        if (!n.gold) showToast("Faster! ✦");
      }
    }

    function missNote() {

      lives -= 1;
      updateHud();

      stage.classList.remove("is-hit");
      void stage.offsetWidth;
      stage.classList.add("is-hit");

      if (lives <= 0) endGame();
    }


    /* ---------- Update (game logic, every frame) ---------- */

    function update(dt) {

      elapsed += dt;

      // Keyboard movement
      const direction = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (direction !== 0) {
        folder.targetX += direction * KEYBOARD_SPEED * dt;
      }

      folder.targetX = clamp(folder.targetX, 0, W - folder.w);
      folder.x += (folder.targetX - folder.x) * Math.min(1, dt * 16);
      folder.bounce = Math.max(0, folder.bounce - dt * 4);

      // New notes
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnNote();
        spawnTimer = spawnGap();
      }

      // Move notes
      const mouthY = folder.y + 8;

      for (let i = notes.length - 1; i >= 0; i--) {

        const n = notes[i];

        n.t += dt;
        n.y += n.vy * dt;
        n.rot += n.spin * dt;

        if (n.caught) {
          // Slide into the folder, then disappear
          if (n.y > folder.y + folder.h * 0.4) notes.splice(i, 1);
          continue;
        }

        const centerX = noteX(n) + n.w / 2;
        const bottom = n.y + n.h;

        const overMouth = bottom >= mouthY && n.y < mouthY;
        const insideFolder =
          centerX >= folder.x - 6 && centerX <= folder.x + folder.w + 6;

        if (overMouth && insideFolder) {
          catchNote(n);
          continue;
        }

        if (n.y > H + 10) {
          notes.splice(i, 1);
          if (!n.gold) {
            missNote();
            if (state !== "playing") return;
          }
        }
      }

      // Sparkle particles
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.life += dt;
        s.vy += 520 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.spin * dt;
        if (s.life >= s.maxLife) sparkles.splice(i, 1);
      }
    }


    /* ---------- Drawing ---------- */

    function drawGlitterBody(x, y, w, h, r) {

      ctx.save();
      roundedRect(x, y, w, h, r);
      ctx.clip();

      if (glitterImage.complete && glitterImage.naturalWidth > 0) {

        // Cover the folder with the glitter photo
        const scale = Math.max(w / glitterImage.naturalWidth, h / glitterImage.naturalHeight);
        const iw = glitterImage.naturalWidth * scale;
        const ih = glitterImage.naturalHeight * scale;
        ctx.drawImage(glitterImage, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);

      } else {

        // Fallback while the photo loads
        const g = ctx.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, "#d9c6ef");
        g.addColorStop(1, "#b99bdc");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
      }

      // Soft shine on top
      const shine = ctx.createLinearGradient(x, y, x, y + h);
      shine.addColorStop(0, "rgba(255,255,255,0.28)");
      shine.addColorStop(0.45, "rgba(255,255,255,0)");
      ctx.fillStyle = shine;
      ctx.fillRect(x, y, w, h);

      ctx.restore();

      roundedRect(x, y, w, h, r);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#DDD0F0";
      ctx.stroke();
    }

    function drawFolderBack(offsetY) {

      const x = folder.x;
      const y = folder.y + offsetY;
      const w = folder.w;
      const h = folder.h;

      // Shadow on the "table"
      ctx.save();
      ctx.fillStyle = "rgba(112, 83, 141, 0.16)";
      ctx.beginPath();
      ctx.ellipse(x + w / 2, folder.y + h + 10, w * 0.46, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tab
      roundedRect(x + 2, y - 13, w * 0.42, 20, 7);
      ctx.fillStyle = "#DDD0F0";
      ctx.fill();

      // Back panel
      roundedRect(x, y, w, h, 11);
      ctx.fillStyle = "#cdb9e6";
      ctx.fill();
    }

    function drawFolderFront(offsetY) {

      const inset = folder.h * 0.18;

      ctx.save();
      ctx.shadowColor = "rgba(108, 77, 138, 0.25)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      roundedRect(folder.x, folder.y + offsetY + inset, folder.w, folder.h - inset, 11);
      ctx.fillStyle = "#cdb9e6";
      ctx.fill();
      ctx.restore();

      drawGlitterBody(folder.x, folder.y + offsetY + inset, folder.w, folder.h - inset, 11);
    }

    function drawNote(n, time) {

      const x = noteX(n);
      const cx = x + n.w / 2;
      const cy = n.y + n.h / 2;
      const w = n.w;
      const h = n.h;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(n.rot);

      // Paper with a soft shadow
      ctx.shadowColor = "rgba(82, 62, 45, 0.18)";
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 4;

      roundedRect(-w / 2, -h / 2, w, h, 4);

      if (n.gold) {
        const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
        g.addColorStop(0, "#fff1c7");
        g.addColorStop(0.5, "#ecd39f");
        g.addColorStop(1, "#d7b36a");
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = n.paper.paper;
      }

      ctx.fill();
      ctx.shadowColor = "transparent";

      if (!n.gold) {

        // Header band
        ctx.save();
        roundedRect(-w / 2, -h / 2, w, h, 4);
        ctx.clip();
        ctx.fillStyle = n.paper.header;
        ctx.fillRect(-w / 2, -h / 2, w, h * 0.2);
        ctx.restore();

        // Ruled lines
        ctx.strokeStyle = "rgba(196, 168, 130, 0.38)";
        ctx.lineWidth = 1;
        const lineGap = h / 7;
        for (let ly = -h / 2 + h * 0.2 + lineGap; ly < h / 2 - 3; ly += lineGap) {
          ctx.beginPath();
          ctx.moveTo(-w / 2 + 3, ly);
          ctx.lineTo(w / 2 - 3, ly);
          ctx.stroke();
        }

        // Red margin line
        ctx.strokeStyle = "rgba(220, 110, 110, 0.45)";
        ctx.beginPath();
        ctx.moveTo(-w / 2 + w * 0.24, -h / 2 + h * 0.2);
        ctx.lineTo(-w / 2 + w * 0.24, h / 2);
        ctx.stroke();

      } else {

        // Twinkling glitter on golden notes
        for (let i = 0; i < 5; i++) {
          const px = Math.sin(i * 2.3 + n.phase) * w * 0.32;
          const py = Math.cos(i * 1.7 + n.phase) * h * 0.32;
          const twinkle = 0.5 + 0.5 * Math.sin(time * 6 + i * 1.3);
          ctx.fillStyle = "rgba(255, 255, 255, " + (0.4 + twinkle * 0.6) + ")";
          starPath(px, py, 2 + twinkle * 3);
          ctx.fill();
        }
      }

      // Paper edge
      roundedRect(-w / 2, -h / 2, w, h, 4);
      ctx.lineWidth = 1;
      ctx.strokeStyle = n.gold ? "#c9a45c" : n.paper.border;
      ctx.stroke();

      // Washi tape
      ctx.rotate(-0.08);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = n.gold ? "#fff6dc" : n.tape;
      ctx.fillRect(-w * 0.28, -h / 2 - 5, w * 0.56, 10);
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    function drawSparkle(s) {

      const fade = 1 - s.life / s.maxLife;

      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 6;
      starPath(0, 0, s.size * (0.6 + fade * 0.4));
      ctx.fill();
      ctx.restore();
    }

    function drawIdlePreview() {

      // A few resting notes behind the start screen
      const demo = [
        { x: 0.22, y: 0.20, r: -0.2, p: 0, t: 0 },
        { x: 0.68, y: 0.14, r: 0.18, p: 1, t: 3 },
        { x: 0.48, y: 0.42, r: -0.05, p: 0, t: 1 }
      ];

      demo.forEach(function (d, i) {
        drawNote({
          baseX: W * d.x - noteW / 2,
          y: H * d.y,
          w: noteW,
          h: noteH,
          rot: d.r,
          sway: 0,
          phase: i,
          t: 0,
          gold: false,
          paper: PAPERS[d.p],
          tape: TAPES[d.t]
        }, 0);
      });
    }

    function draw(time) {

      ctx.clearRect(0, 0, W, H);

      const offsetY = -Math.sin(folder.bounce * Math.PI) * 7;

      drawFolderBack(offsetY);

      // Caught notes slide in behind the front of the folder
      notes.forEach(function (n) {
        if (n.caught) drawNote(n, time);
      });

      drawFolderFront(offsetY);

      notes.forEach(function (n) {
        if (!n.caught) drawNote(n, time);
      });

      if (state === "ready") drawIdlePreview();

      sparkles.forEach(drawSparkle);
    }


    /* ---------- Main loop ---------- */

    function frame(now) {

      if (state !== "playing") {
        rafId = null;
        return;
      }

      // Cap the step so a slow frame can't teleport notes
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      update(dt);

      if (state === "playing") draw(now / 1000);

      rafId = state === "playing" ? requestAnimationFrame(frame) : null;
    }


    /* ---------- Controls ---------- */

    // Mouse and touch (pointer events cover both)
    function moveToPointer(e) {
      const rect = canvas.getBoundingClientRect();
      folder.targetX = clamp(e.clientX - rect.left - folder.w / 2, 0, W - folder.w);
    }

    on(stage, "pointermove", function (e) {
      if (state === "playing") moveToPointer(e);
    });

    on(stage, "pointerdown", function (e) {
      if (state !== "playing") return;
      moveToPointer(e);
      if (e.pointerType !== "mouse" && stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });

    // Keyboard arrows (and A / D)
    on(window, "keydown", function (e) {

      if (state !== "playing") return;

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        // A quick tap still moves the folder a little
        if (!keys.left) folder.targetX -= KEY_TAP_STEP;
        keys.left = true;
        e.preventDefault();
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        if (!keys.right) folder.targetX += KEY_TAP_STEP;
        keys.right = true;
        e.preventDefault();
      } else if (e.key === "Escape" || e.key === "p" || e.key === "P") {
        pauseGame();
      }
    });

    on(window, "keyup", function (e) {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    });

    // Buttons on the start / pause / game-over screens
    on(stage, "click", function (e) {

      const button = e.target.closest("[data-game-action]");
      if (!button) return;

      const action = button.getAttribute("data-game-action");

      if (action === "start") startGame();
      if (action === "resume") resumeGame();
    });

    // Pause when the tab is hidden or the game scrolls out of view
    on(document, "visibilitychange", function () {
      if (document.hidden) pauseGame();
    });

    on(window, "blur", pauseGame);

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio < 0.35) pauseGame();
        });
      }, { threshold: [0, 0.35] });
      io.observe(stage);
      observers.push(io);
    }

    // Keep the canvas the right size
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
      observers.push(ro);
    } else {
      on(window, "resize", resize);
    }

    // The stage can take keyboard focus so arrows work
    stage.setAttribute("tabindex", "-1");

    resize();
    updateHud();

    // Stop the game and remove all its listeners (used when leaving the page)
    return function destroy() {
      state = "over";
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      listeners.abort();
      observers.forEach(function (o) { o.disconnect(); });
    };

  }

  window.PinoteCatchGame = { markup: markup, mount: mount };

})();
