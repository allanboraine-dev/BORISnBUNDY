// Boris & Bundy — Ironpipe Sewers (60 FPS HTML5 Canvas Arcade Engine)
(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const W = 960;
  const H = 540;
  const FLOOR_Y = 486;
  const GRAVITY = 1520;
  const JUMP_VEL = -635;
  const MAX_STAGES = 5;

  const btnCoop = document.getElementById("btn-coop");
  const btnTouch = document.getElementById("btn-touch");
  const btnSound = document.getElementById("btn-sound");
  const btnMusic = document.getElementById("btn-music");
  const btnPause = document.getElementById("btn-pause");
  const btnHome = document.getElementById("btn-home");
  const btnHelp = document.getElementById("btn-help");
  const btnHelpClose = document.getElementById("btn-help-close");
  const btnFs = document.getElementById("btn-fs");
  const btnRestart = document.getElementById("btn-restart");
  const helpModal = document.getElementById("help-modal");
  const landingEl = document.getElementById("landing");
  const landingPlay1p = document.getElementById("landing-play-1p");
  const landingPlay2p = document.getElementById("landing-play-2p");
  const landingHowto = document.getElementById("landing-howto");
  const landingBest = document.getElementById("landing-best");
  const touchControls = document.getElementById("touch-controls");
  const firePadBtn = document.querySelector('.pad-btn[data-key="fire"]');
  const dashPadBtn = document.querySelector('.pad-btn[data-key="dash"]');
  const powPadBtn = document.querySelector('.pad-btn[data-key="pow"]');
  const dpadZone = document.getElementById("dpad-zone");
  const leftPadBtn = document.querySelector('.pad-btn[data-key="left"]');
  const rightPadBtn = document.querySelector('.pad-btn[data-key="right"]');

  function buzz(ms = 10) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  let paused = false;
  let autoPausedByHelp = false;
  let storyTimer = 0;
  let overlayCooldown = 0;
  let highScore = 0;
  try {
    highScore = parseInt(localStorage.getItem("boris_bundy_highscore") || "0", 10) || 0;
  } catch (_) {}

  if (landingBest) landingBest.textContent = String(highScore);

  function updateHighScore() {
    const total = (boris ? boris.score : 0) + (bundy && bundy.active ? bundy.score : 0);
    if (total > highScore) {
      highScore = total;
      if (landingBest) landingBest.textContent = String(highScore);
      try {
        localStorage.setItem("boris_bundy_highscore", String(highScore));
      } catch (_) {}
    }
    return total;
  }

  function closeLandingAndPlay(isCoop) {
    window.RetroAudio.unlock();
    window.RetroAudio.click();
    if (window.tryAutoLandscape) window.tryAutoLandscape();
    coop = !!isCoop;
    btnCoop.textContent = coop ? "2P CO-OP" : "1P SOLO";
    btnCoop.classList.toggle("active", coop);
    if (landingEl) landingEl.classList.add("hidden");
    document.body.classList.remove("landing-open");
    paused = false;
    btnPause.textContent = "PAUSE";
    btnPause.classList.remove("active");
    startNewGame();
  }

  function openLanding() {
    paused = false;
    btnPause.textContent = "PAUSE";
    btnPause.classList.remove("active");
    mode = "title";
    window.RetroAudio.setTrack("none");
    if (landingBest) landingBest.textContent = String(highScore);
    if (landingEl) landingEl.classList.remove("hidden");
    document.body.classList.add("landing-open");
    document.body.classList.remove("in-game");
  }

  // Paint crisp preview sprites onto the landing page hero cards
  function drawLandingPreviews() {
    const pairs = [
      ["preview-boris", window.SPRITES.boris.idle],
      ["preview-bundy", window.SPRITES.bundy.jump],
      ["preview-krag", window.SPRITES.krag.idle],
    ];
    for (const [id, img] of pairs) {
      const cv = document.getElementById(id);
      if (!cv || !img) continue;
      const c = cv.getContext("2d");
      c.clearRect(0, 0, cv.width, cv.height);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(img, 0, 0, cv.width, cv.height);
    }
  }

  // Stage metadata & ICT data-center themes
  const STAGES = [
    null,
    {
      name: "Stage 1: Patch Panel Alley",
      story: "Evil AI Aliens invaded the LAN! Jump UNDER Drone Aliens to flip them offline, then clear them!",
      bgTop: "#0a1628",
      bgBot: "#050b14",
      platMain: "#1e3a5f",
      platTop: "#38bdf8",
      brick: "#11223a",
      led: "#38e07b",
      slippery: false,
      clearGoal: 5,
      spawns: 3,
      startEnemies: [
        { kind: "shell", x: 140, y: 120, vx: 95 },
        { kind: "shell", x: 820, y: 120, vx: -95 },
      ],
    },
    {
      name: "Stage 2: Firewall Junction",
      story: "Alien Claw-Bots breached the DMZ! One bump enrages them — bump TWICE to flip them!",
      bgTop: "#1c1230",
      bgBot: "#0b0614",
      platMain: "#4c2a6b",
      platTop: "#c084fc",
      brick: "#281845",
      led: "#ff595e",
      slippery: false,
      clearGoal: 6,
      spawns: 4,
      startEnemies: [
        { kind: "crab", x: 140, y: 120, vx: 105 },
        { kind: "shell", x: 820, y: 120, vx: -105 },
      ],
    },
    {
      name: "Stage 3: Cryo-Cooled Rack",
      story: "Alien coolant froze the raised floor! Slippery cold tiles & fast Neural Aliens!",
      bgTop: "#082036",
      bgBot: "#04101c",
      platMain: "#1d4ed8",
      platTop: "#7dd3fc",
      brick: "#103252",
      led: "#7dd3fc",
      slippery: true,
      clearGoal: 7,
      spawns: 4,
      startEnemies: [
        { kind: "slime", x: 130, y: 120, vx: 140 },
        { kind: "crab", x: 830, y: 120, vx: -110 },
        { kind: "shell", x: 480, y: 240, vx: 100 },
      ],
    },
    {
      name: "Stage 4: Power Grid Gauntlet",
      story: "Evil AI plasma orbs patrol the UPS racks! Dodge Voltage Surges while clearing them!",
      bgTop: "#24150a",
      bgBot: "#0e0803",
      platMain: "#5b3714",
      platTop: "#fbbf24",
      brick: "#38210c",
      led: "#fbbf24",
      slippery: false,
      clearGoal: 8,
      spawns: 5,
      startEnemies: [
        { kind: "crab", x: 130, y: 120, vx: 115 },
        { kind: "slime", x: 830, y: 120, vx: -155 },
        { kind: "fire", x: 260, y: 365, vx: 135 },
      ],
    },
    {
      name: "Stage 5: Core Mainframe (BOSS)",
      story: "FINAL BOSS: Overlord Krag-AI! Bump under him or smash [UPS] to stun, then hit him (5 HP)!",
      bgTop: "#1f0a1d",
      bgBot: "#09030a",
      platMain: "#3b235a",
      platTop: "#ffd166",
      brick: "#2d102a",
      led: "#ff2e63",
      slippery: false,
      clearGoal: 1,
      spawns: 0,
      startEnemies: [
        { kind: "krag", x: 480, y: 215, vx: 115 },
        { kind: "shell", x: 150, y: 120, vx: 95 },
      ],
    },
  ];

  // Input state
  const keys = {};
  const touchState = { left: false, right: false, jump: false, pow: false, fire: false, dash: false };
  let prevJumpP1 = false;
  let prevJumpP2 = false;
  let prevFireP1 = false;
  let prevFireP2 = false;
  let prevDashP1 = false;
  let prevDashP2 = false;
  let prevPow = false;

  // Game state
  let mode = "title"; // title | story | playing | clear | victory | gameover
  let stage = 1;
  let coop = false;
  let time = 0;
  let shakeTime = 0;
  let shakeMag = 0;
  let powCharges = 3;
  let powBox = { x: 444, y: 312, w: 72, h: 42, bounce: 0 };
  let enemiesCleared = 0;
  let spawnsLeft = 0;
  let spawnTimer = 3.2;
  let spawnSide = 0;
  let coinsCollected = 0;
  let combo = 0;
  let message = "";
  let messageTimer = 0;
  let platforms = [];
  let enemies = [];
  let coins = [];
  let mushrooms = [];
  let qBlocks = [];
  let projectiles = [];
  let mushSpawnTimer = 9.0;
  let particles = [];
  let popups = [];
  let bumpWaves = [];
  let boris, bundy;

  function makePlayer(id, x, active) {
    return {
      id,
      x,
      y: FLOOR_Y - 48,
      w: 44,
      h: 48,
      vx: 0,
      vy: 0,
      facing: id === 0 ? 1 : -1,
      onGround: true,
      lives: 3,
      score: 0,
      invuln: 0,
      superForm: false,
      fireForm: false,
      jetForm: false,
      airJumpsLeft: 0,
      fireCd: 0,
      dashCd: 0,
      dashTimer: 0,
      starTimer: 0,
      anim: 0,
      active,
    };
  }

  function makePlatforms(st) {
    const base = [{ x: 0, y: FLOOR_Y, w: W, h: H - FLOOR_Y, bounce: 0, bounceX: 0 }];
    if (st === 3) {
      base.push({ x: 0, y: 148, w: 300, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 380, y: 148, w: 200, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 660, y: 148, w: 300, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 185, y: 266, w: 590, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 0, y: 384, w: 320, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 640, y: 384, w: 320, h: 20, bounce: 0, bounceX: 0 });
    } else if (st === 5) {
      base.push({ x: 60, y: 148, w: 290, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 610, y: 148, w: 290, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 225, y: 266, w: 510, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 0, y: 384, w: 310, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 650, y: 384, w: 310, h: 20, bounce: 0, bounceX: 0 });
    } else {
      base.push({ x: 0, y: 148, w: 345, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 615, y: 148, w: 345, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 215, y: 266, w: 530, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 0, y: 384, w: 330, h: 20, bounce: 0, bounceX: 0 });
      base.push({ x: 630, y: 384, w: 330, h: 20, bounce: 0, bounceX: 0 });
    }
    return base;
  }

  function makeEnemy(kind, x, y, vx) {
    const isBoss = kind === "krag";
    const isFire = kind === "fire";
    return {
      kind,
      x,
      y,
      w: isBoss ? 80 : isFire ? 26 : 44,
      h: isBoss ? 70 : isFire ? 26 : 36,
      vx,
      vy: 0,
      state: "walk", // walk | angry | flipped | dead
      hp: isBoss ? 5 : 1,
      maxHp: isBoss ? 5 : 1,
      bumpsLeft: kind === "crab" ? 2 : 1,
      flipTimer: 0,
      attackCd: 4.0,
      anim: 0,
      kickVx: 0,
      kickVy: 0,
    };
  }

  function showMessage(text, dur = 2.4) {
    message = text;
    messageTimer = dur;
  }

  function addPopup(x, y, text, color = "#ffd166") {
    popups.push({ x, y, text, color, life: 1.0, vy: -58 });
  }

  function spawnParticles(x, y, color, count = 12, speed = 190) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 80,
        size: 3 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.4,
      });
    }
  }

  function triggerShake(mag, dur = 0.22) {
    shakeMag = Math.max(shakeMag, mag);
    shakeTime = Math.max(shakeTime, dur);
  }

  function loadStage(st, keepScore = true) {
    stage = Math.max(1, Math.min(MAX_STAGES, st));
    const meta = STAGES[stage];
    platforms = makePlatforms(stage);
    powCharges = 3;
    powBox.bounce = 0;
    enemiesCleared = 0;
    spawnsLeft = meta.spawns;
    spawnTimer = 3.2;
    spawnSide = 0;
    combo = 0;
    bumpWaves = [];
    particles = [];
    popups = [];

    const bLives = keepScore && boris ? Math.max(1, boris.lives) : 3;
    const bScore = keepScore && boris ? boris.score : 0;
    const uLives = keepScore && bundy ? Math.max(1, bundy.lives) : 3;
    const uScore = keepScore && bundy ? bundy.score : 0;

    boris = makePlayer(0, 260, true);
    boris.lives = bLives;
    boris.score = bScore;
    bundy = makePlayer(1, 660, coop);
    bundy.lives = uLives;
    bundy.score = uScore;

    enemies = meta.startEnemies.map((e) => makeEnemy(e.kind, e.x, e.y, e.vx));
    coins = [
      { x: 170, y: 112, active: true },
      { x: 790, y: 112, active: true },
      { x: 480, y: 228, active: true },
    ];
    mushrooms = [];
    projectiles = [];
    mushSpawnTimer = 9.0;
    qBlocks = [
      { x: 162, y: 312, w: 36, h: 36, used: false, bounce: 0, kind: "fire" },
      { x: 762, y: 312, w: 36, h: 36, used: false, bounce: 0, kind: stage % 3 === 0 ? "jet" : stage % 2 === 0 ? "star" : "super" },
    ];
    if (stage === 5) {
      qBlocks.push({ x: 462, y: 178, w: 36, h: 36, used: false, bounce: 0, kind: "star" });
    }
    mode = "story";
    storyTimer = 2.8;
    overlayCooldown = 0.35;
    showMessage(meta.name, 3.0);
  }

  function shootLaser(p) {
    if (!p.fireForm || p.fireCd > 0) return;
    const activeByOwner = projectiles.filter((pr) => pr.owner === p.id).length;
    if (activeByOwner >= 3) return;
    p.fireCd = 0.24;
    const bx = p.facing > 0 ? p.x + p.w - 4 : p.x - 16;
    const by = p.y + p.h * 0.44;
    projectiles.push({
      owner: p.id,
      x: bx,
      y: by,
      w: 20,
      h: 9,
      vx: p.facing * 590,
      life: 1.5,
    });
    window.RetroAudio.laser();
    spawnParticles(bx + 10, by + 4, "#ff9f1c", 5, 110);
  }

  function triggerDash(p) {
    if (p.dashCd > 0) return;
    p.dashCd = 1.1;
    p.dashTimer = 0.16;
    p.vx = p.facing * 640;
    p.vy = Math.min(p.vy, 0);
    window.RetroAudio.dash();
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#38bdf8", 10, 150);
  }

  function spawnMushroom(kind, x, y, vx = 92) {
    mushrooms.push({
      kind, // super | oneup | star
      x,
      y,
      w: 32,
      h: 32,
      vx,
      vy: -210,
      active: true,
      emerging: 0.28,
    });
  }

  function applyMushroom(p, m) {
    const cx = m.x + m.w / 2;
    const cy = m.y;
    if (m.kind === "super") {
      if (!p.superForm) {
        p.superForm = true;
        p.y -= 12;
        p.w = 52;
        p.h = 60;
      }
      p.score += 500;
      window.RetroAudio.powerup();
      spawnParticles(cx, cy, "#ef233c", 20, 240);
      addPopup(cx, cy - 10, "SUPER POWER! +500", "#ff6b6b");
      showMessage(p.id === 0 ? "SUPER BORIS! Extra armor & mega bump!" : "SUPER BUNDY! Extra armor & mega bump!", 2.4);
    } else if (m.kind === "fire") {
      p.fireForm = true;
      p.score += 600;
      window.RetroAudio.powerup();
      spawnParticles(cx, cy, "#ff6b00", 24, 260);
      addPopup(cx, cy - 10, "FIRE BLASTER! [F]", "#ff9f1c");
      showMessage("PING BLASTER! Press F / Shift / FIRE to shoot!", 2.8);
    } else if (m.kind === "jet") {
      p.jetForm = true;
      p.airJumpsLeft = 1;
      p.score += 600;
      window.RetroAudio.powerup();
      spawnParticles(cx, cy, "#06b6d4", 22, 240);
      addPopup(cx, cy - 10, "CLOUD JUMP! 2x JUMP", "#38bdf8");
      showMessage("CLOUD JUMP unlocked! Jump again in mid-air!", 2.6);
    } else if (m.kind === "oneup") {
      p.lives += 1;
      p.score += 1000;
      window.RetroAudio.oneup();
      spawnParticles(cx, cy, "#22c55e", 22, 240);
      addPopup(cx, cy - 10, "1-UP! +1000", "#4ade80");
      showMessage(p.id === 0 ? "Boris got a 1-UP extra life!" : "Bundy got a 1-UP extra life!", 2.2);
    } else {
      p.starTimer = 7.0;
      p.score += 500;
      window.RetroAudio.powerup();
      spawnParticles(cx, cy, "#ffd166", 26, 280);
      addPopup(cx, cy - 10, "STAR POWER! 7s", "#ffd166");
      showMessage("STAR POWER! Run through enemies to smash them!", 2.6);
    }
  }

  function startNewGame() {
    coinsCollected = 0;
    boris = makePlayer(0, 260, true);
    bundy = makePlayer(1, 660, coop);
    loadStage(1, false);
  }

  function triggerPow(who) {
    if (powCharges <= 0 || mode !== "playing") return;
    powCharges -= 1;
    powBox.bounce = 1.0;
    triggerShake(10, 0.35);
    window.RetroAudio.pow();
    spawnParticles(powBox.x + powBox.w / 2, powBox.y + powBox.h / 2, "#ffd166", 26, 280);

    let count = 0;
    for (const e of enemies) {
      if (e.state === "dead" || e.kind === "fire") continue;
      // Only flip enemies near a platform
      const grounded = e.y + e.h >= FLOOR_Y - 12 || platforms.some((p) =>
        e.x + e.w > p.x && e.x < p.x + p.w && Math.abs(e.y + e.h - p.y) < 16
      );
      if (grounded) {
        e.state = "flipped";
        e.flipTimer = e.kind === "krag" ? 6.5 : 8.5;
        e.bumpsLeft = 0;
        e.vy = -210;
        count++;
      }
    }
    if (count > 0 && who) who.score += count * 100;
    showMessage(count > 0 ? `POW! Flipped ${count} foe(s)!` : "POW! Sewer rumble!", 2.0);
  }

  function bumpPlatform(plat, hitX, who) {
    plat.bounce = 1.0;
    plat.bounceX = hitX;
    bumpWaves.push({ x: hitX, y: plat.y, r: 10, maxR: 78, life: 0.32 });
    triggerShake(4, 0.12);
    window.RetroAudio.bump();

    let hitAny = false;
    const hitRange = who && who.superForm ? 96 : 64;
    for (const e of enemies) {
      if (e.state === "dead" || e.kind === "fire") continue;
      const onPlat = Math.abs(e.y + e.h - plat.y) < 22;
      const ecx = e.x + e.w / 2;
      if (onPlat && Math.abs(ecx - hitX) < (e.kind === "krag" ? hitRange + 24 : hitRange)) {
        hitAny = true;
        if (e.state === "flipped") {
          e.flipTimer = e.kind === "krag" ? 6.5 : 8.5;
          e.vy = -180;
          window.RetroAudio.flip();
        } else if (e.bumpsLeft > 1) {
          e.bumpsLeft -= 1;
          e.state = "angry";
          e.vx = (e.vx >= 0 ? 1 : -1) * 165;
          e.vy = -210;
          if (who) who.score += 50;
          addPopup(ecx, e.y, "ANGRY!", "#ff9f1c");
          window.RetroAudio.enrage();
        } else {
          e.state = "flipped";
          e.flipTimer = e.kind === "krag" ? 6.5 : 8.5;
          e.bumpsLeft = 0;
          e.vy = -240;
          if (who) who.score += 100;
          addPopup(ecx, e.y, e.kind === "krag" ? "STUNNED!" : "FLIPPED!", "#72efdd");
          spawnParticles(ecx, e.y + e.h / 2, "#72efdd", 14, 180);
          window.RetroAudio.flip();
        }
      }
    }
    if (hitAny && who) {
      showMessage("Nice bump! Kick 'em off!", 1.4);
    }
  }

  function updatePlayer(p, dt, moveL, moveR, jumpPressed, firePressed, dashPressed) {
    if (!p.active || p.lives <= 0) return;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.starTimer > 0) p.starTimer = Math.max(0, p.starTimer - dt);
    if (p.fireCd > 0) p.fireCd = Math.max(0, p.fireCd - dt);
    if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      if (Math.random() < 0.7) {
        spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#38bdf8", 1, 50);
      }
    }

    if (firePressed) shootLaser(p);
    if (dashPressed) triggerDash(p);

    const meta = STAGES[stage];
    const maxSpeed = p.starTimer > 0 ? 375 : p.superForm ? 315 : 290;
    const accel = meta.slippery ? 520 : 2100;
    const friction = meta.slippery ? 180 : 1950;

    if (p.dashTimer <= 0) {
      if (moveL) {
        p.vx = Math.max(-maxSpeed, p.vx - accel * dt);
        p.facing = -1;
      } else if (moveR) {
        p.vx = Math.min(maxSpeed, p.vx + accel * dt);
        p.facing = 1;
      } else {
        if (p.vx > 0) p.vx = Math.max(0, p.vx - friction * dt);
        else if (p.vx < 0) p.vx = Math.min(0, p.vx + friction * dt);
      }
    }

    if (jumpPressed) {
      if (p.onGround) {
        p.vy = p.superForm ? JUMP_VEL - 50 : JUMP_VEL;
        p.onGround = false;
        p.airJumpsLeft = p.jetForm ? 1 : 0;
        window.RetroAudio.jump();
        spawnParticles(p.x + p.w / 2, p.y + p.h, p.starTimer > 0 ? "#ffd166" : "#cbd5e1", 5, 90);
      } else if (p.jetForm && p.airJumpsLeft > 0) {
        p.vy = p.superForm ? JUMP_VEL - 30 : JUMP_VEL + 20;
        p.airJumpsLeft -= 1;
        window.RetroAudio.doubleJump();
        spawnParticles(p.x + p.w / 2, p.y + p.h, "#38bdf8", 10, 140);
      }
    }

    // Horizontal move + screen wrap
    p.x += p.vx * dt;
    if (p.x + p.w < 0) p.x = W;
    if (p.x > W) p.x = -p.w;

    // Vertical move
    const prevY = p.y;
    p.vy = Math.min(900, p.vy + GRAVITY * dt);
    p.y += p.vy * dt;
    p.onGround = false;

    // Hit POW block from underneath
    if (
      p.vy < 0 &&
      powCharges > 0 &&
      p.x + p.w > powBox.x + 6 &&
      p.x < powBox.x + powBox.w - 6 &&
      prevY >= powBox.y + powBox.h - 6 &&
      p.y <= powBox.y + powBox.h
    ) {
      p.y = powBox.y + powBox.h;
      p.vy = 90;
      triggerPow(p);
    }

    // Hit ? Surprise Blocks from underneath -> spawn Magic Mushroom!
    for (const qb of qBlocks) {
      if (
        p.vy < 0 &&
        !qb.used &&
        p.x + p.w > qb.x + 4 &&
        p.x < qb.x + qb.w - 4 &&
        prevY >= qb.y + qb.h - 8 &&
        p.y <= qb.y + qb.h
      ) {
        p.y = qb.y + qb.h;
        p.vy = 95;
        qb.used = true;
        qb.bounce = 1.0;
        window.RetroAudio.qblock();
        spawnMushroom(qb.kind, qb.x + 2, qb.y - 34, p.facing * 95);
        spawnParticles(qb.x + qb.w / 2, qb.y, "#ffd166", 12, 160);
      }
    }

    // Platform collisions
    for (const plat of platforms) {
      const horiz = p.x + p.w - 8 > plat.x && p.x + 8 < plat.x + plat.w;
      if (!horiz) continue;

      if (p.vy >= 0 && prevY + p.h <= plat.y + 12 && p.y + p.h >= plat.y) {
        if (!p.onGround && p.vy > 220) window.RetroAudio.land();
        p.y = plat.y - p.h;
        p.vy = 0;
        p.onGround = true;
      } else if (
        p.vy < 0 &&
        plat.y < FLOOR_Y &&
        prevY >= plat.y + plat.h - 10 &&
        p.y <= plat.y + plat.h
      ) {
        p.y = plat.y + plat.h;
        p.vy = 95;
        bumpPlatform(plat, p.x + p.w / 2, p);
      }
    }

    if (p.y < 12) {
      p.y = 12;
      p.vy = 0;
    }

    if (Math.abs(p.vx) > 20 && p.onGround) {
      p.anim += dt * 11;
    }

    // Collect coins
    for (const c of coins) {
      if (!c.active) continue;
      if (Math.abs(p.x + p.w / 2 - c.x) < 28 && Math.abs(p.y + p.h / 2 - c.y) < 30) {
        c.active = false;
        coinsCollected++;
        p.score += 200;
        addPopup(c.x, c.y - 10, "+200", "#ffd166");
        spawnParticles(c.x, c.y, "#ffd166", 12, 160);
        window.RetroAudio.coin();
      }
    }
  }

  function spawnEnemyIfReady(dt) {
    if (spawnsLeft <= 0 || stage >= 5) return;
    spawnTimer -= dt;
    if (spawnTimer > 0) return;

    const fromLeft = spawnSide === 0;
    spawnSide = 1 - spawnSide;
    const x = fromLeft ? 70 : W - 115;
    const dir = fromLeft ? 1 : -1;

    let kind = "shell";
    if (stage === 2) kind = spawnsLeft % 2 === 0 ? "crab" : "shell";
    else if (stage === 3) kind = spawnsLeft % 2 === 0 ? "slime" : "crab";
    else if (stage === 4) kind = spawnsLeft % 2 === 0 ? "slime" : "crab";

    const spd = kind === "slime" ? 150 : kind === "crab" ? 115 : 98;
    enemies.push(makeEnemy(kind, x, 108, dir * spd));
    spawnsLeft--;
    spawnTimer = stage >= 4 ? 3.8 : 4.6;
  }

  function updateEnemies(dt) {
    for (const e of enemies) {
      if (e.state === "dead") continue;
      e.anim += dt * (e.state === "angry" ? 12 : 7);

      if (e.state === "flipped") {
        e.flipTimer -= dt;
        e.vy = Math.min(700, e.vy + GRAVITY * dt);
        e.y += e.vy * dt;
        for (const plat of platforms) {
          if (e.x + e.w > plat.x && e.x < plat.x + plat.w && e.vy >= 0 && e.y + e.h >= plat.y && e.y + e.h - e.vy * dt <= plat.y + 18) {
            e.y = plat.y - e.h;
            e.vy = 0;
          }
        }
        if (e.flipTimer <= 0) {
          e.state = "angry";
          e.bumpsLeft = 1;
          e.vx = (e.vx >= 0 ? 1 : -1) * (e.kind === "krag" ? 175 : 165);
          if (e.kind === "krag") {
            window.RetroAudio.bossRoar();
            showMessage("King Krag recovered and roared!", 1.8);
          } else {
            window.RetroAudio.enrage();
          }
        }
        continue;
      }

      // Walking / Angry AI
      e.x += e.vx * dt;
      if (e.x + e.w < 0) e.x = W;
      if (e.x > W) e.x = -e.w;

      // Gravity
      const prevY = e.y;
      e.vy = Math.min(820, e.vy + GRAVITY * dt);
      e.y += e.vy * dt;
      for (const plat of platforms) {
        if (e.x + e.w - 6 > plat.x && e.x + 6 < plat.x + plat.w) {
          if (e.vy >= 0 && prevY + e.h <= plat.y + 14 && e.y + e.h >= plat.y) {
            e.y = plat.y - e.h;
            e.vy = 0;
          }
        }
      }

      // King Krag Boss AI
      if (e.kind === "krag") {
        e.attackCd -= dt;
        if (e.attackCd <= 0) {
          const enraged = e.hp <= 2;
          e.attackCd = enraged ? 2.8 : 4.2;
          e.vy = -560;
          window.RetroAudio.bossRoar();
          triggerShake(5, 0.2);
          const dir = boris.x >= e.x ? 1 : -1;
          enemies.push(makeEnemy("fire", e.x + e.w / 2 - 13, e.y + e.h - 28, dir * (enraged ? 215 : 175)));
          showMessage("King Krag launches a fireball!", 1.4);
        }
      }
    }

    // Player <-> Enemy collisions
    const players = [boris, bundy];
    for (const p of players) {
      if (!p.active || p.lives <= 0) continue;
      for (const e of enemies) {
        if (e.state === "dead") continue;
        const overlap =
          p.x + 6 < e.x + e.w - 4 &&
          p.x + p.w - 6 > e.x + 4 &&
          p.y + 6 < e.y + e.h - 4 &&
          p.y + p.h - 4 > e.y + 4;
        if (!overlap) continue;

        if (e.state === "flipped" || p.starTimer > 0) {
          combo++;
          const bonus = p.starTimer > 0 ? 500 : combo * 200;
          p.score += bonus;
          if (e.kind === "krag") {
            e.hp -= 1;
            window.RetroAudio.bossHit();
            triggerShake(12, 0.35);
            spawnParticles(e.x + e.w / 2, e.y + e.h / 2, "#ffd166", 28, 300);
            if (e.hp <= 0) {
              e.state = "dead";
              enemiesCleared++;
              p.score += 2500;
              addPopup(e.x + e.w / 2, e.y, !coop ? "BUNDY SAVED! +2500" : "DEFEATED! +2500", "#ffd166");
              if (!coop) {
                spawnParticles(755, 112, "#38bdf8", 32, 260);
                showMessage("OVERLORD KRAG-AI DEFEATED! BUNDY IS FREE!", 4.5);
              } else {
                showMessage("OVERLORD KRAG-AI DEFEATED! You saved the Golden USB Key!", 4.0);
              }
            } else {
              e.state = "angry";
              e.flipTimer = 0;
              e.bumpsLeft = 1;
              e.vx = (e.x >= p.x ? 1 : -1) * 195;
              e.vy = -420;
              addPopup(e.x + e.w / 2, e.y, `HIT! ${e.hp}/${e.maxHp} HP`, "#ff595e");
              showMessage(`Direct hit on King Krag! (${e.hp} HP left)`, 1.8);
            }
          } else {
            e.state = "dead";
            enemiesCleared++;
            window.RetroAudio.kick();
            triggerShake(4, 0.14);
            addPopup(e.x + e.w / 2, e.y, `+${bonus}`, "#ffd166");
            spawnParticles(e.x + e.w / 2, e.y + e.h / 2, p.starTimer > 0 ? "#ffd166" : "#72efdd", 16, 220);
          }
        } else if (p.invuln <= 0) {
          if (p.superForm) {
            // Super Form armor absorbs the hit and shrinks back to normal!
            p.superForm = false;
            p.y += 12;
            p.w = 44;
            p.h = 48;
            p.invuln = 2.0;
            p.vy = -220;
            window.RetroAudio.shrink();
            triggerShake(6, 0.2);
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#ffd166", 14, 180);
            addPopup(p.x + p.w / 2, p.y, "SHRUNK!", "#ffb703");
            if (e.kind === "fire") e.state = "dead";
            continue;
          }
          p.lives -= 1;
          p.invuln = 2.0;
          combo = 0;
          p.x = p.id === 0 ? 260 : 660;
          p.y = FLOOR_Y - p.h;
          p.vx = 0;
          p.vy = -180;
          window.RetroAudio.hurt();
          triggerShake(9, 0.28);
          spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#ff4d4d", 16, 220);
          addPopup(p.x + p.w / 2, p.y, "OUCH!", "#ff4d4d");
          if (e.kind === "fire") e.state = "dead";
        }
      }
    }

    // Remove dead fireballs & dead foes
    enemies = enemies.filter((e) => e.state !== "dead");
  }

  function update(dt) {
    time += dt;
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (messageTimer > 0) messageTimer = Math.max(0, messageTimer - dt);
    if (powBox.bounce > 0) powBox.bounce = Math.max(0, powBox.bounce - dt * 5);

    for (const p of platforms) {
      if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 5.5);
    }
    for (const qb of qBlocks) {
      if (qb.bounce > 0) qb.bounce = Math.max(0, qb.bounce - dt * 5.5);
    }

    particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
    });
    particles = particles.filter((pt) => pt.life > 0);

    popups.forEach((pp) => {
      pp.y += pp.vy * dt;
      pp.life -= dt;
    });
    popups = popups.filter((pp) => pp.life > 0);

    bumpWaves.forEach((w) => {
      w.r += (w.maxR - w.r) * dt * 10;
      w.life -= dt;
    });
    bumpWaves = bumpWaves.filter((w) => w.life > 0);

    if (overlayCooldown > 0) overlayCooldown = Math.max(0, overlayCooldown - dt);

    // Smooth auto-start countdown on Stage Intro card (or tap/Enter to skip!)
    if (mode === "story" && !paused && !helpModal.classList.contains("open")) {
      storyTimer -= dt;
      if (storyTimer <= 0) {
        mode = "playing";
      }
    }

    if (mode !== "playing" || paused) {
      window.RetroAudio.setTrack("none");
      return;
    }

    // Dynamic chiptune soundtrack switching (Star > Boss > Normal)
    const anyStar = (boris.active && boris.starTimer > 0) || (bundy.active && bundy.starTimer > 0);
    window.RetroAudio.setTrack(anyStar ? "star" : stage === 5 ? "boss" : "normal");

    if (firePadBtn) {
      firePadBtn.classList.toggle("locked", !boris.fireForm);
      firePadBtn.classList.toggle("ready", boris.fireForm);
    }
    if (dashPadBtn) {
      dashPadBtn.classList.toggle("cooling", boris.dashCd > 0);
    }
    if (powPadBtn) {
      powPadBtn.textContent = powCharges > 0 ? `UPS ${powCharges}` : "UPS 0";
      powPadBtn.classList.toggle("empty", powCharges <= 0);
    }

    const p1L = !!(keys["ArrowLeft"] || keys["KeyA"] || touchState.left);
    const p1R = !!(keys["ArrowRight"] || keys["KeyD"] || touchState.right);
    const p1J = !!(keys["ArrowUp"] || keys["KeyW"] || keys["Space"] || touchState.jump);
    const p1JP = p1J && !prevJumpP1;
    prevJumpP1 = p1J;

    const p1F = !!(keys["KeyF"] || keys["ShiftLeft"] || keys["ShiftRight"] || keys["KeyZ"] || touchState.fire);
    const p1FP = p1F && !prevFireP1;
    prevFireP1 = p1F;

    const p1D = !!(keys["KeyE"] || keys["KeyC"] || touchState.dash);
    const p1DP = p1D && !prevDashP1;
    prevDashP1 = p1D;

    const powNow = !!touchState.pow;
    if (powNow && !prevPow) triggerPow(boris);
    prevPow = powNow;

    const p2L = !!keys["KeyJ"];
    const p2R = !!keys["KeyL"];
    const p2J = !!keys["KeyI"];
    const p2JP = p2J && !prevJumpP2;
    prevJumpP2 = p2J;

    const p2F = !!keys["KeyO"];
    const p2FP = p2F && !prevFireP2;
    prevFireP2 = p2F;

    const p2D = !!keys["KeyK"];
    const p2DP = p2D && !prevDashP2;
    prevDashP2 = p2D;

    updatePlayer(boris, dt, p1L, p1R, p1JP, p1FP, p1DP);
    updatePlayer(bundy, dt, p2L, p2R, p2JP, p2FP, p2DP);
    spawnEnemyIfReady(dt);
    updateProjectiles(dt);
    updateEnemies(dt);
    updateMushrooms(dt);

    // Check game over
    const bAlive = boris.active && boris.lives > 0;
    const uAlive = bundy.active && bundy.lives > 0;
    if (!bAlive && !uAlive) {
      mode = "gameover";
      overlayCooldown = 0.45;
      window.RetroAudio.setTrack("none");
      window.RetroAudio.gameOver();
      return;
    }

    // Check stage clear / victory
    const goal = STAGES[stage].clearGoal;
    if (enemiesCleared >= goal) {
      overlayCooldown = 0.45;
      if (stage >= MAX_STAGES) {
        mode = "victory";
        window.RetroAudio.victory();
      } else {
        mode = "clear";
        window.RetroAudio.stageClear();
      }
    }
  }

  function updateProjectiles(dt) {
    for (const pr of projectiles) {
      pr.x += pr.vx * dt;
      pr.life -= dt;
      if (pr.x < -30 || pr.x > W + 30) {
        pr.life = 0;
        continue;
      }

      for (const e of enemies) {
        if (e.state === "dead") continue;
        const hit =
          pr.x < e.x + e.w &&
          pr.x + pr.w > e.x &&
          pr.y < e.y + e.h &&
          pr.y + pr.h > e.y;
        if (!hit) continue;

        pr.life = 0;
        const owner = pr.owner === 0 ? boris : bundy;
        const ecx = e.x + e.w / 2;
        const ecy = e.y + e.h / 2;
        spawnParticles(ecx, ecy, "#ff9f1c", 14, 210);

        if (e.kind === "fire") {
          e.state = "dead";
          if (owner) owner.score += 100;
          addPopup(ecx, e.y, "ZAPPED!", "#38bdf8");
          window.RetroAudio.flip();
        } else if (e.state === "flipped") {
          // Laser finishes off flipped foes!
          if (e.kind === "krag") {
            e.hp -= 1;
            window.RetroAudio.bossHit();
            triggerShake(8, 0.25);
            if (e.hp <= 0) {
              e.state = "dead";
              enemiesCleared++;
              if (owner) owner.score += 2500;
              addPopup(ecx, e.y, "DEFEATED!", "#ffd166");
            } else {
              e.state = "angry";
              e.flipTimer = 0;
              e.vx = (pr.vx >= 0 ? 1 : -1) * 185;
              addPopup(ecx, e.y, `HIT! ${e.hp}/${e.maxHp}`, "#ff595e");
            }
          } else {
            e.state = "dead";
            enemiesCleared++;
            if (owner) owner.score += 250;
            addPopup(ecx, e.y, "+250", "#ff9f1c");
            window.RetroAudio.kick();
          }
        } else {
          // Laser flips normal enemies instantly & stuns King Krag!
          e.state = "flipped";
          e.flipTimer = e.kind === "krag" ? 5.5 : 8.0;
          e.bumpsLeft = 0;
          e.vy = -190;
          if (owner) owner.score += 100;
          addPopup(ecx, e.y, e.kind === "krag" ? "STUNNED!" : "FLIPPED!", "#ff9f1c");
          window.RetroAudio.flip();
        }
        break;
      }
    }
    projectiles = projectiles.filter((pr) => pr.life > 0);
  }

  function drawProjectiles() {
    for (const pr of projectiles) {
      ctx.save();
      ctx.shadowColor = "#ff6b00";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ff9f1c";
      ctx.fillRect(pr.x, pr.y, pr.w, pr.h);
      ctx.fillStyle = "#fff8cc";
      ctx.fillRect(pr.x + 3, pr.y + 2, pr.w - 6, pr.h - 4);
      ctx.restore();
    }
  }

  function updateMushrooms(dt) {
    // Periodically drop a bonus magic mushroom from the upper center
    mushSpawnTimer -= dt;
    if (mushSpawnTimer <= 0 && mushrooms.length < 2) {
      mushSpawnTimer = 11.5;
      const pool = ["fire", "super", "jet", "star", "oneup"];
      const kind = pool[Math.floor(Math.random() * pool.length)];
      spawnMushroom(kind, 464, 108, Math.random() < 0.5 ? 95 : -95);
    }

    const players = [boris, bundy];
    for (const m of mushrooms) {
      if (!m.active) continue;
      if (m.emerging > 0) {
        m.emerging -= dt;
        m.y -= 48 * dt;
        continue;
      }

      m.x += m.vx * dt;
      if (m.x + m.w < 0) m.x = W;
      if (m.x > W) m.x = -m.w;

      const prevY = m.y;
      m.vy = Math.min(720, m.vy + GRAVITY * dt);
      m.y += m.vy * dt;
      for (const plat of platforms) {
        if (m.x + m.w - 4 > plat.x && m.x + 4 < plat.x + plat.w) {
          if (m.vy >= 0 && prevY + m.h <= plat.y + 14 && m.y + m.h >= plat.y) {
            m.y = plat.y - m.h;
            m.vy = m.kind === "star" ? -310 : 0; // Star mushroom bounces!
          }
        }
      }

      // Collect check
      for (const p of players) {
        if (!p.active || p.lives <= 0) continue;
        const hit =
          p.x < m.x + m.w &&
          p.x + p.w > m.x &&
          p.y < m.y + m.h &&
          p.y + p.h > m.y;
        if (hit) {
          m.active = false;
          applyMushroom(p, m);
          break;
        }
      }
    }
    mushrooms = mushrooms.filter((m) => m.active);
  }

  function drawQBlocksAndMushrooms() {
    for (const qb of qBlocks) {
      const lift = qb.bounce > 0 ? Math.sin(qb.bounce * Math.PI) * 9 : 0;
      const y = qb.y - lift;
      if (qb.used) {
        ctx.fillStyle = "#5c4a32";
        ctx.fillRect(qb.x, y, qb.w, qb.h);
        ctx.strokeStyle = "#2b2116";
        ctx.lineWidth = 2;
        ctx.strokeRect(qb.x, y, qb.w, qb.h);
      } else {
        const pulse = Math.sin(time * 6) > 0 ? 0 : -1.5;
        ctx.drawImage(window.SPRITES.qBlock, qb.x, y + pulse, qb.w, qb.h);
      }
    }

    for (const m of mushrooms) {
      if (!m.active) continue;
      const sprite =
        m.kind === "super"
          ? window.SPRITES.mushSuper
          : m.kind === "fire"
          ? window.SPRITES.mushFire
          : m.kind === "jet"
          ? window.SPRITES.mushJet
          : m.kind === "oneup"
          ? window.SPRITES.mushOneUp
          : window.SPRITES.mushStar;
      if (m.kind === "star") {
        ctx.save();
        ctx.shadowColor = "#ffd166";
        ctx.shadowBlur = 12;
        ctx.drawImage(sprite, m.x, m.y, m.w, m.h);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, m.x, m.y, m.w, m.h);
      }
    }
  }

  function drawBackground() {
    const meta = STAGES[stage];
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, meta.bgTop);
    grad.addColorStop(1, meta.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Server rack columns & blinking LED status lights
    for (let rx = 24; rx < W; rx += 96) {
      ctx.fillStyle = "rgba(8, 18, 34, 0.55)";
      ctx.fillRect(rx, 46, 68, FLOOR_Y - 46);
      ctx.strokeStyle = meta.brick;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, 46, 68, FLOOR_Y - 46);

      // Rack unit slats & LEDs
      for (let ry = 58; ry < FLOOR_Y - 12; ry += 28) {
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fillRect(rx + 6, ry, 56, 18);
        const blink = Math.sin(time * 3.5 + rx * 0.1 + ry * 0.07) > 0.15;
        ctx.fillStyle = blink ? meta.led : "rgba(100,116,139,0.28)";
        ctx.fillRect(rx + 10, ry + 7, 5, 5);
        ctx.fillStyle = Math.sin(time * 5 + ry) > 0.35 ? "#38bdf8" : "rgba(56,189,248,0.2)";
        ctx.fillRect(rx + 20, ry + 7, 5, 5);
      }
    }

    // Subtle horizontal PCB trace lines
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    for (let ty = 100; ty < FLOOR_Y; ty += 92) {
      ctx.beginPath();
      ctx.moveTo(0, ty);
      ctx.lineTo(W, ty);
      ctx.stroke();
    }

    // Classic side warp positions -> Fiber-Optic Conduit Ports!
    drawFiberPort(0, 86, 64, 52, true);
    drawFiberPort(W - 64, 86, 64, 52, false);
    drawFiberPort(0, 420, 48, 52, true);
    drawFiberPort(W - 48, 420, 48, 52, false);

    // Stage 3 cryo mist sparkles
    if (stage === 3) {
      ctx.fillStyle = "rgba(186,230,253,0.55)";
      for (let i = 0; i < 18; i++) {
        const sx = (i * 97 + time * 24) % W;
        const sy = (i * 61 + time * 42) % FLOOR_Y;
        ctx.fillRect(sx, sy, 3, 3);
      }
    }
    // Stage 4 voltage sparks
    if (stage === 4) {
      ctx.fillStyle = "rgba(251,191,36,0.65)";
      for (let i = 0; i < 16; i++) {
        const sx = (i * 83 + Math.sin(time + i) * 18 + W) % W;
        const sy = FLOOR_Y - ((i * 53 + time * 55) % FLOOR_Y);
        ctx.fillRect(sx, sy, 3, 4);
      }
    }
  }

  function drawFiberPort(x, y, w, h, leftSide) {
    // Dark steel conduit housing
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#1e293b");
    g.addColorStop(0.5, "#334155");
    g.addColorStop(1, "#0f172a");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Glowing fiber-optic opening ring
    const ringX = leftSide ? x + w - 7 : x;
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(ringX, y + 6, 7, h - 12);

    // Animated data pulse strip inside the port
    const pulse = (Math.sin(time * 6 + y) * 0.5 + 0.5);
    ctx.fillStyle = `rgba(56, 224, 123, ${0.25 + pulse * 0.65})`;
    ctx.fillRect(x + 8, y + h / 2 - 3, w - 16, 6);
  }

  function drawPlatforms() {
    const meta = STAGES[stage];
    for (const p of platforms) {
      const lift = p.bounce > 0 ? Math.sin(p.bounce * Math.PI) * 8 : 0;
      ctx.fillStyle = meta.platMain;
      ctx.fillRect(p.x, p.y - lift, p.w, p.h);
      ctx.fillStyle = meta.platTop;
      ctx.fillRect(p.x, p.y - lift, p.w, 6);
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(p.x, p.y + p.h - 4 - lift, p.w, 4);
      // Rivets
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      for (let rx = p.x + 16; rx < p.x + p.w - 10; rx += 40) {
        ctx.fillRect(rx, p.y + 9 - lift, 4, 4);
      }
    }
  }

  function drawPow() {
    if (powCharges <= 0) return;
    const lift = powBox.bounce > 0 ? Math.sin(powBox.bounce * Math.PI) * 10 : 0;
    const y = powBox.y - lift;
    const scaleH = powBox.h * (0.6 + 0.14 * powCharges);
    const drawY = y + (powBox.h - scaleH) / 2;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(powBox.x, drawY, powBox.w, scaleH);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(powBox.x, drawY, powBox.w, scaleH);
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("UPS", powBox.x + powBox.w / 2, drawY + scaleH / 2 + 1);
  }

  function drawCoins() {
    for (const c of coins) {
      if (!c.active) continue;
      const bob = Math.sin(time * 5 + c.x) * 4;
      const spin = 0.5 + 0.5 * Math.abs(Math.cos(time * 4 + c.x));
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.scale(Math.max(0.28, spin), 1);
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(-2, -6, 4, 12);
      ctx.restore();
    }
  }

  function drawPlayer(p) {
    if (!p.active || p.lives <= 0) return;
    if (p.invuln > 0 && Math.floor(time * 16) % 2 === 0) return;

    const set = p.id === 0 ? window.SPRITES.boris : window.SPRITES.bundy;
    let img = set.idle;
    if (!p.onGround) {
      img = set.jump;
    } else if (Math.abs(p.vx) > 25) {
      img = Math.floor(p.anim) % 2 === 0 ? set.run : set.run2;
    }

    // Smooth squash & stretch + gentle idle breathing
    let sx = 1;
    let sy = 1;
    if (!p.onGround) {
      const stretch = Math.min(0.12, Math.abs(p.vy) / 5200);
      sx = 1 - stretch * 0.6;
      sy = 1 + stretch;
    } else if (Math.abs(p.vx) <= 25) {
      const breath = Math.sin(time * 4.5 + p.id) * 0.025;
      sx = 1 - breath * 0.5;
      sy = 1 + breath;
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.translate(p.x + p.w / 2, p.y + p.h);
    if (p.starTimer > 0) {
      const hues = ["#ffd166", "#ff595e", "#38e07b", "#38bdf8", "#c084fc"];
      const glow = hues[Math.floor(time * 14) % hues.length];
      ctx.shadowColor = glow;
      ctx.shadowBlur = 22;
    } else if (p.superForm) {
      ctx.shadowColor = p.id === 0 ? "#ff6b6b" : "#4ade80";
      ctx.shadowBlur = 12;
    }
    ctx.scale((p.facing < 0 ? -1 : 1) * sx, sy);
    ctx.drawImage(img, -p.w / 2 - 4, -p.h - 4, p.w + 8, p.h + 6);
    ctx.restore();

    // Subtle dash cooldown bar under hero
    if (p.dashCd > 0) {
      const pct = 1 - Math.min(1, p.dashCd / 1.1);
      ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
      ctx.fillRect(p.x + 6, p.y + p.h + 3, p.w - 12, 4);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(p.x + 6, p.y + p.h + 3, (p.w - 12) * pct, 4);
    }
  }

  function drawEnemies() {
    for (const e of enemies) {
      if (e.state === "dead") continue;
      if (e.kind === "fire") {
        const pulse = 1 + Math.sin(time * 18) * 0.14;
        ctx.save();
        ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "#ff595e";
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      const frame = Math.floor(e.anim) % 2 === 0;
      const angry = e.state === "angry";
      let img;
      if (e.kind === "shell") img = angry ? (frame ? window.SPRITES.shell.a1 : window.SPRITES.shell.a2) : (frame ? window.SPRITES.shell.w1 : window.SPRITES.shell.w2);
      else if (e.kind === "crab") img = angry ? (frame ? window.SPRITES.crab.a1 : window.SPRITES.crab.a2) : (frame ? window.SPRITES.crab.w1 : window.SPRITES.crab.w2);
      else if (e.kind === "slime") img = angry ? window.SPRITES.slime.a1 : window.SPRITES.slime.w1;
      else img = (angry || e.hp <= 2) ? window.SPRITES.krag.angry : window.SPRITES.krag.idle;

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
      if (e.state === "flipped") {
        ctx.scale(1, -1);
        ctx.rotate(Math.sin(time * 14) * 0.08);
      } else if (e.vx < 0) {
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, -e.w / 2, -e.h / 2, e.w, e.h);
      ctx.restore();

      // Boss HP bar above King Krag
      if (e.kind === "krag") {
        const bw = 90;
        const bx = e.x + e.w / 2 - bw / 2;
        const by = e.y - 16;
        ctx.fillStyle = "#1a0a0a";
        ctx.fillRect(bx, by, bw, 9);
        ctx.fillStyle = e.hp <= 2 ? "#ff2e63" : "#ffd166";
        ctx.fillRect(bx + 1, by + 1, (bw - 2) * Math.max(0, e.hp / e.maxHp), 7);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, bw, 9);
      }
    }
  }

  function drawHUD() {
    ctx.fillStyle = "rgba(9,13,24,0.72)";
    ctx.fillRect(0, 0, W, 46);
    ctx.textBaseline = "middle";
    ctx.font = "800 16px system-ui, sans-serif";

    ctx.textAlign = "left";
    ctx.fillStyle = "#ff595e";
    const bBadges = [];
    if (boris.starTimer > 0) bBadges.push(`★${Math.ceil(boris.starTimer)}s`);
    if (boris.superForm) bBadges.push("SUP");
    if (boris.fireForm) bBadges.push("FIRE");
    if (boris.jetForm) bBadges.push("JET");
    const bTag = bBadges.length ? ` [${bBadges.join("·")}]` : "";
    ctx.fillText(`BORIS ${boris.score} ♥${Math.max(0, boris.lives)}${bTag}`, 14, 23);

    if (bundy.active) {
      ctx.fillStyle = "#38e07b";
      const uBadges = [];
      if (bundy.starTimer > 0) uBadges.push(`★${Math.ceil(bundy.starTimer)}s`);
      if (bundy.superForm) uBadges.push("SUP");
      if (bundy.fireForm) uBadges.push("FIRE");
      if (bundy.jetForm) uBadges.push("JET");
      const uTag = uBadges.length ? ` [${uBadges.join("·")}]` : "";
      ctx.fillText(`BUNDY ${bundy.score} ♥${Math.max(0, bundy.lives)}${uTag}`, 235, 23);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd166";
    ctx.font = "800 14px system-ui, sans-serif";
    ctx.fillText(STAGES[stage].name, W / 2 + 40, 15);

    // Stage progress pips (1..5)
    for (let i = 1; i <= MAX_STAGES; i++) {
      const px = W / 2 + 40 + (i - 3) * 20;
      const py = 33;
      ctx.fillStyle = i < stage ? "#38e07b" : i === stage ? (i === 5 ? "#ff595e" : "#38bdf8") : "rgba(148,163,184,0.35)";
      ctx.beginPath();
      ctx.arc(px, py, i === stage ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (i === 5) {
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.font = "800 16px system-ui, sans-serif";

    ctx.textAlign = "right";
    ctx.fillStyle = "#dce6ff";
    const goal = STAGES[stage].clearGoal;
    ctx.fillText(`BUGS ${enemiesCleared}/${goal}  ·  UPS ${powCharges}`, W - 16, 23);

    if (messageTimer > 0 && message) {
      ctx.textAlign = "center";
      ctx.font = "700 15px system-ui, sans-serif";
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(W / 2 - 220, 56, 440, 28);
      ctx.fillStyle = "#ffd166";
      ctx.fillText(message, W / 2, 70);
    }

    // Contextual first-time gameplay tip pill on Stage 1 until the player clears their first alien
    if (mode === "playing" && !paused && stage === 1 && enemiesCleared === 0) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillStyle = "rgba(9, 17, 34, 0.82)";
      ctx.beginPath();
      ctx.roundRect(W / 2 - 265, H - 38, 530, 26, 999);
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText("JUMP under a shelf or hit [UPS] to FLIP an alien  →  TOUCH it to clear!", W / 2, H - 25);
      ctx.restore();
    }
  }

  function drawOverlay(title, subtitle, buttonLabel, accent = "#ffd166", showWrench = false) {
    ctx.fillStyle = "rgba(7, 10, 20, 0.78)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (showWrench) {
      const bob = Math.sin(time * 4) * 6;
      ctx.drawImage(window.SPRITES.wrench, W / 2 - 20, 95 + bob, 40, 44);
    }

    ctx.fillStyle = accent;
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.fillText(title, W / 2, 185);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 19px system-ui, sans-serif";
    // Simple two-line wrap
    const words = subtitle.split(" ");
    let line = "";
    const lines = [];
    for (const w of words) {
      if ((line + w).length > 52) {
        lines.push(line.trim());
        line = "";
      }
      line += w + " ";
    }
    if (line.trim()) lines.push(line.trim());
    lines.forEach((ln, idx) => ctx.fillText(ln, W / 2, 245 + idx * 28));

    // Heroes showcase on title AND victory rescue celebration!
    if (mode === "title" || mode === "victory") {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(window.SPRITES.boris.idle, W / 2 - 125, 315, 56, 62);
      ctx.drawImage(mode === "victory" ? window.SPRITES.bundy.jump : window.SPRITES.bundy.idle, W / 2 + 69, 315, 56, 62);
      ctx.restore();
      ctx.font = "800 14px system-ui, sans-serif";
      ctx.fillStyle = "#ff595e";
      ctx.fillText("BORIS (P1)", W / 2 - 97, 392);
      ctx.fillStyle = "#38e07b";
      ctx.fillText(mode === "victory" && !coop ? "BUNDY (SAVED!)" : "BUNDY (P2)", W / 2 + 97, 392);
    }

    // Big clickable pill button
    const bx = W / 2 - 120;
    const by = 418;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(bx, by, 240, 52, 14);
    ctx.fill();
    ctx.fillStyle = "#12151f";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(buttonLabel, W / 2, by + 26);
  }

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      ctx.translate(
        (Math.random() - 0.5) * shakeMag * 2,
        (Math.random() - 0.5) * shakeMag * 2
      );
    }

    drawBackground();
    drawPlatforms();
    drawPow();
    drawQBlocksAndMushrooms();
    drawCoins();

    // Bump waves
    for (const w of bumpWaves) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${w.life * 2.5})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, Math.PI, 0);
      ctx.stroke();
    }

    // Captured Bundy cyber-cage in Stage 5 when playing 1P SOLO!
    if (stage === 5 && !coop && mode === "playing") {
      const cx = 735;
      const cy = 96;
      const bob = Math.sin(time * 3.5) * 3;
      // Draw Bundy inside cage
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(window.SPRITES.bundy.idle, cx + 6, cy + 4, 44, 48);
      ctx.restore();
      // Holographic laser cage bars
      ctx.save();
      ctx.fillStyle = "rgba(255, 46, 99, 0.14)";
      ctx.fillRect(cx, cy, 56, 52);
      ctx.strokeStyle = "#ff2e63";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx, cy, 56, 52);
      for (let bx = cx + 14; bx < cx + 56; bx += 14) {
        ctx.beginPath();
        ctx.moveTo(bx, cy);
        ctx.lineTo(bx, cy + 52);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffd166";
      ctx.font = "900 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HELP!", cx + 28, cy - 8 + bob);
      ctx.restore();
    }

    drawEnemies();
    drawProjectiles();
    drawPlayer(bundy);
    drawPlayer(boris);

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life * 1.4);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Score popups
    ctx.textAlign = "center";
    ctx.font = "900 18px system-ui, sans-serif";
    for (const pp of popups) {
      ctx.globalAlpha = Math.max(0, pp.life);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    drawHUD();
    ctx.restore();

    if (mode === "title") {
      drawOverlay(
        "BORIS & BUNDY",
        "Evil AI Aliens invaded the Data Center! Defeat Overlord Krag-AI across all 5 racks!",
        "PLAY GAME",
        "#38bdf8",
        true
      );
      ctx.textAlign = "center";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`BEST SCORE: ${highScore}   ·   CLICK "HOW TO PLAY" FOR PC & MOBILE GUIDE`, W / 2, 492);
    } else if (paused && mode === "playing") {
      drawOverlay(
        "PAUSED",
        "Press P or click RESUME to continue defending the Data Center.",
        "RESUME",
        "#38bdf8",
        false
      );
    } else if (mode === "story") {
      const storyText = stage === 5 && !coop
        ? "FINAL BOSS: Overlord Krag-AI captured BUNDY! Stun him with [UPS] or bumps & hit him (5 HP) to save Bundy!"
        : STAGES[stage].story;
      drawOverlay(
        `STAGE ${stage} OF ${MAX_STAGES}: ${STAGES[stage].name.replace(/^Stage \d+:\s*/i, "").toUpperCase()}`,
        storyText,
        stage === 5 ? (coop ? "FIGHT KRAG-AI" : "SAVE BUNDY!") : "TAP TO START NOW",
        stage === 5 ? "#ff595e" : "#38bdf8",
        stage === 5
      );
      // Smooth auto-start progress bar under the Start button
      const pct = Math.max(0, Math.min(1, 1 - storyTimer / 2.8));
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(W / 2 - 120, 480, 240, 5);
      ctx.fillStyle = stage === 5 ? "#ff595e" : "#38bdf8";
      ctx.fillRect(W / 2 - 120, 480, 240 * pct, 5);
    } else if (mode === "clear") {
      const total = updateHighScore();
      drawOverlay(
        `STAGE ${stage} RESTORED!`,
        `Score: ${total}  ·  Best: ${highScore}  ·  Data Coins: ${coinsCollected}`,
        "NEXT RACK",
        "#38e07b",
        false
      );
    } else if (mode === "victory") {
      const total = updateHighScore();
      drawOverlay(
        !coop ? "BUNDY SAVED!" : "SYSTEMS ONLINE!",
        !coop
          ? `Boris defeated Overlord Krag-AI & rescued Bundy! Score: ${total} · Best: ${highScore}`
          : `Overlord Krag-AI defeated! Score: ${total} · Best: ${highScore} — Golden USB Key recovered!`,
        "PLAY AGAIN",
        "#ffd166",
        true
      );
    } else if (mode === "gameover") {
      const total = updateHighScore();
      drawOverlay(
        "SYSTEM CRASH",
        `Reached ${STAGES[stage].name}. Score: ${total}  ·  Best: ${highScore}`,
        "REBOOT",
        "#ff595e",
        false
      );
    }
  }

  function advanceOverlay() {
    window.RetroAudio.unlock();
    if (overlayCooldown > 0) return;
    if (mode === "title") {
      startNewGame();
    } else if (mode === "story") {
      mode = "playing";
    } else if (mode === "clear") {
      loadStage(stage + 1, true);
    } else if (mode === "victory" || mode === "gameover") {
      startNewGame();
    }
  }

  function togglePause() {
    if (mode !== "playing") return;
    paused = !paused;
    btnPause.textContent = paused ? "RESUME" : "PAUSE";
    btnPause.classList.toggle("active", paused);
  }

  // Events
  window.addEventListener("keydown", (e) => {
    window.RetroAudio.unlock();
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
    if (e.code === "KeyP" || e.code === "Escape") {
      if (helpModal.classList.contains("open")) {
        helpModal.classList.remove("open");
      } else {
        togglePause();
      }
      return;
    }
    if (e.code === "Enter" && mode !== "playing") advanceOverlay();
    if (e.code === "KeyR") {
      paused = false;
      btnPause.textContent = "PAUSE";
      btnPause.classList.remove("active");
      loadStage(stage, true);
      mode = "playing";
    }
    if (e.code === "KeyM") {
      btnSound.click();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener("pointerdown", () => {
    window.RetroAudio.unlock();
    if (paused && mode === "playing") togglePause();
    else if (mode !== "playing") advanceOverlay();
  });

  // Mobile slide D-pad (smooth thumb sliding between Left and Right with pointer capture)
  if (dpadZone) {
    let dpadPointerId = null;
    const applyDpadFromX = (clientX) => {
      const rect = dpadZone.getBoundingClientRect();
      const mid = rect.left + rect.width / 2;
      const goLeft = clientX < mid;
      touchState.left = goLeft;
      touchState.right = !goLeft;
      if (leftPadBtn) leftPadBtn.classList.toggle("pressed", goLeft);
      if (rightPadBtn) rightPadBtn.classList.toggle("pressed", !goLeft);
    };
    const clearDpad = () => {
      dpadPointerId = null;
      touchState.left = false;
      touchState.right = false;
      if (leftPadBtn) leftPadBtn.classList.remove("pressed");
      if (rightPadBtn) rightPadBtn.classList.remove("pressed");
    };
    dpadZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      window.RetroAudio.unlock();
      if (mode !== "playing") {
        advanceOverlay();
        return;
      }
      dpadPointerId = e.pointerId;
      try { dpadZone.setPointerCapture(e.pointerId); } catch (_) {}
      applyDpadFromX(e.clientX);
    });
    dpadZone.addEventListener("pointermove", (e) => {
      if (dpadPointerId !== e.pointerId) return;
      applyDpadFromX(e.clientX);
    });
    dpadZone.addEventListener("pointerup", (e) => {
      if (dpadPointerId === e.pointerId) clearDpad();
    });
    dpadZone.addEventListener("pointercancel", clearDpad);
    dpadZone.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // Mobile action buttons (Jump, Fire, Dash, UPS) with haptic buzz & pointer capture
  document.querySelectorAll(".action-pad .pad-btn").forEach((btn) => {
    const k = btn.dataset.key;
    const setPressed = (v) => {
      window.RetroAudio.unlock();
      touchState[k] = v;
      btn.classList.toggle("pressed", v);
    };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (mode !== "playing") {
        advanceOverlay();
        return;
      }
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      buzz(k === "pow" ? 18 : 10);
      setPressed(true);
    });
    btn.addEventListener("pointerup", () => setPressed(false));
    btn.addEventListener("pointercancel", () => setPressed(false));
    btn.addEventListener("contextmenu", (e) => e.preventDefault());
  });

  // Topbar buttons
  btnCoop.addEventListener("click", () => {
    coop = !coop;
    bundy.active = coop;
    btnCoop.textContent = coop ? "2P CO-OP" : "1P SOLO";
    btnCoop.classList.toggle("active", coop);
  });

  btnTouch.addEventListener("click", () => {
    const on = touchControls.classList.toggle("visible");
    btnTouch.classList.toggle("active", on);
  });

  btnSound.addEventListener("click", () => {
    const on = !window.RetroAudio.enabled;
    window.RetroAudio.setEnabled(on);
    btnSound.textContent = on ? "SFX ON" : "SFX OFF";
    btnSound.classList.toggle("active", on);
    if (on) window.RetroAudio.click();
  });

  if (btnMusic) {
    btnMusic.addEventListener("click", () => {
      const on = !window.RetroAudio.musicEnabled;
      window.RetroAudio.setMusicEnabled(on);
      btnMusic.textContent = on ? "MUSIC ON" : "MUSIC OFF";
      btnMusic.classList.toggle("active", on);
      window.RetroAudio.click();
    });
  }

  if (btnHome) btnHome.addEventListener("click", openLanding);
  if (landingPlay1p) landingPlay1p.addEventListener("click", () => closeLandingAndPlay(false));
  if (landingPlay2p) landingPlay2p.addEventListener("click", () => closeLandingAndPlay(true));
  if (landingHowto) {
    landingHowto.addEventListener("click", () => {
      helpModal.classList.add("open");
    });
  }

  btnPause.addEventListener("click", () => togglePause());

  btnHelp.addEventListener("click", () => {
    helpModal.classList.add("open");
    if (mode === "playing" && !paused) {
      autoPausedByHelp = true;
      togglePause();
    }
  });

  const closeHelpModal = () => {
    helpModal.classList.remove("open");
    if (autoPausedByHelp && paused && mode === "playing") {
      autoPausedByHelp = false;
      togglePause();
    }
  };

  btnHelpClose.addEventListener("click", closeHelpModal);

  helpModal.addEventListener("click", (e) => {
    if (e.target === helpModal) closeHelpModal();
  });

  btnFs.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  btnRestart.addEventListener("click", () => {
    window.RetroAudio.unlock();
    paused = false;
    btnPause.textContent = "PAUSE";
    btnPause.classList.remove("active");
    loadStage(stage, true);
    mode = "playing";
  });

  // Initialize title screen & loop
  drawLandingPreviews();
  boris = makePlayer(0, 260, true);
  bundy = makePlayer(1, 660, false);
  platforms = makePlatforms(1);
  enemies = STAGES[1].startEnemies.map((e) => makeEnemy(e.kind, e.x, e.y, e.vx));
  coins = [
    { x: 170, y: 112, active: true },
    { x: 790, y: 112, active: true },
    { x: 480, y: 228, active: true },
  ];

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    document.body.classList.toggle("in-game", mode === "playing" && !document.body.classList.contains("landing-open"));
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
