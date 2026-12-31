// Crisp pixel-art sprite generator rendered to offscreen canvases
(function () {
  function makeSprite(grid, palette, scale = 3) {
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement("canvas");
    c.width = w * scale;
    c.height = h * scale;
    const ctx = c.getContext("2d");
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c;
  }

  // Smooth high-res (128x144) canvas-drawn IT Techie character sprites
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function makeTechHero(theme, pose) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 144;
    const ctx = c.getContext("2d");
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const isJump = pose === "jump";
    const isRun1 = pose === "run1";
    const isRun2 = pose === "run2";

    // Subtle ground contact shadow on idle/run
    if (!isJump) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.beginPath();
      ctx.ellipse(64, 136, 30, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Leg & sneaker offsets
    const leftLegX = isRun1 ? 42 : isRun2 ? 54 : isJump ? 40 : 45;
    const rightLegX = isRun1 ? 66 : isRun2 ? 58 : isJump ? 68 : 65;
    const leftFootY = isRun1 ? 114 : isRun2 ? 122 : isJump ? 106 : 120;
    const rightFootY = isRun1 ? 122 : isRun2 ? 112 : isJump ? 116 : 120;

    // Legs (jeans / cargo pants)
    ctx.fillStyle = theme.pants;
    roundRect(ctx, leftLegX, 94, 19, Math.max(18, leftFootY - 88), 7);
    ctx.fill();
    roundRect(ctx, rightLegX, 94, 19, Math.max(18, rightFootY - 88), 7);
    ctx.fill();

    // Sneakers with white rubber sole
    function drawShoe(x, y) {
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, x - 3, y, 27, 13, 6);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillRect(x + 2, y + 3, 12, 3);
      ctx.fillStyle = "#f1f5f9";
      roundRect(ctx, x - 3, y + 9, 27, 5, 2.5);
      ctx.fill();
    }
    drawShoe(leftLegX - 1, leftFootY);
    drawShoe(rightLegX - 1, rightFootY);

    // Hoodie torso with soft vertical gradient
    const torsoGrad = ctx.createLinearGradient(0, 60, 0, 102);
    torsoGrad.addColorStop(0, theme.hoodieLight);
    torsoGrad.addColorStop(1, theme.hoodieDark);
    ctx.fillStyle = torsoGrad;
    roundRect(ctx, 36, 62, 56, 40, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Hoodie collar & drawstrings
    ctx.fillStyle = theme.hoodieDark;
    roundRect(ctx, 46, 58, 36, 12, 6);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(56, 66);
    ctx.lineTo(54, 80);
    ctx.moveTo(72, 66);
    ctx.lineTo(74, 80);
    ctx.stroke();

    // Glowing ID badge on lanyard
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(64, 66);
    ctx.lineTo(64, 78);
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, 56, 77, 16, 12, 3);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.fillRect(58, 79, 12, 4);

    // Back arm
    ctx.fillStyle = theme.hoodieDark;
    ctx.beginPath();
    if (isJump) {
      roundRect(ctx, 22, 58, 18, 28, 9);
    } else if (isRun1) {
      roundRect(ctx, 24, 66, 16, 26, 8);
    } else {
      roundRect(ctx, 26, 66, 16, 28, 8);
    }
    ctx.fill();
    ctx.fillStyle = theme.skin;
    ctx.beginPath();
    ctx.arc(isJump ? 29 : 33, isJump ? 56 : 93, 7, 0, Math.PI * 2);
    ctx.fill();

    // Front arm (+ glowing mini-tablet in jump pose!)
    ctx.fillStyle = theme.hoodieLight;
    ctx.beginPath();
    if (isJump) {
      roundRect(ctx, 86, 44, 18, 34, 9);
    } else if (isRun2) {
      roundRect(ctx, 86, 64, 16, 26, 8);
    } else {
      roundRect(ctx, 84, 66, 16, 28, 8);
    }
    ctx.fill();
    ctx.fillStyle = theme.skin;
    ctx.beginPath();
    ctx.arc(isJump ? 98 : 93, isJump ? 42 : 93, 7, 0, Math.PI * 2);
    ctx.fill();

    if (isJump) {
      // Glowing mini-tablet
      ctx.save();
      ctx.translate(103, 24);
      ctx.rotate(0.18);
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, -10, -10, 22, 26, 4);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      roundRect(ctx, -7, -7, 16, 19, 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-5, -3, 12, 2);
      ctx.fillRect(-5, 2, 8, 2);
      ctx.restore();
    }

    // Head (smooth rounded face)
    const headGrad = ctx.createRadialGradient(56, 30, 6, 64, 38, 28);
    headGrad.addColorStop(0, theme.skinLight);
    headGrad.addColorStop(1, theme.skin);
    ctx.fillStyle = headGrad;
    roundRect(ctx, 40, 18, 48, 44, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Stylized hair with soft highlight
    ctx.fillStyle = theme.hair;
    ctx.beginPath();
    ctx.moveTo(39, 34);
    ctx.quadraticCurveTo(38, 8, 66, 10);
    ctx.quadraticCurveTo(91, 10, 90, 34);
    ctx.quadraticCurveTo(84, 22, 72, 23);
    ctx.quadraticCurveTo(56, 18, 39, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.ellipse(58, 16, 12, 3.5, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Smart AR Cyber Visor Glasses
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, 46, 31, 42, 16, 6);
    ctx.fill();
    const visorGrad = ctx.createLinearGradient(48, 33, 86, 45);
    visorGrad.addColorStop(0, theme.visorA);
    visorGrad.addColorStop(1, theme.visorB);
    ctx.fillStyle = visorGrad;
    roundRect(ctx, 49, 34, 36, 10, 4);
    ctx.fill();
    // Visor shine streak
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    ctx.moveTo(54, 35);
    ctx.lineTo(62, 35);
    ctx.lineTo(58, 43);
    ctx.lineTo(50, 43);
    ctx.closePath();
    ctx.fill();

    // Confident smile
    ctx.strokeStyle = "#5c3317";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(66, 49, 6.5, 0.2, Math.PI * 0.78);
    ctx.stroke();

    // Comms Headset band, earcup & boom mic
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(64, 32, 27, Math.PI * 1.02, Math.PI * 1.78);
    ctx.stroke();
    ctx.fillStyle = "#334155";
    roundRect(ctx, 32, 28, 11, 20, 5);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.fillRect(34, 34, 4, 8);
    // Boom mic + glowing LED tip
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(38, 45);
    ctx.quadraticCurveTo(46, 56, 57, 54);
    ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(58, 54, 3, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  const BORIS_THEME = {
    hoodieLight: "#f43f5e",
    hoodieDark: "#9f1239",
    skinLight: "#ffe0bd",
    skin: "#f6c193",
    hair: "#3b2314",
    pants: "#1e3a8a",
    accent: "#38bdf8",
    visorA: "#0ea5e9",
    visorB: "#67e8f9",
  };

  const BUNDY_THEME = {
    hoodieLight: "#10b981",
    hoodieDark: "#065f46",
    skinLight: "#ffe4c4",
    skin: "#e8b47c",
    hair: "#1f1916",
    pants: "#334155",
    accent: "#ffd166",
    visorA: "#f59e0b",
    visorB: "#fde68a",
  };

  // Shellback (classic sewer turtle)
  const SHELL_WALK_1 = [
    "................",
    "......GGGG......",
    "....GGGGGGGG....",
    "...GGWWGGWWGG...",
    "..GGwGGGGGGwGG..",
    "..GGGGGGGGGGGG..",
    "..YYYYYYYYYYYY..",
    ".YYKKYYYYYYKKYY.",
    "..YYYYYYYYYYYY..",
    "..GGG......GGG..",
    ".GGGG......GGGG.",
    "................",
  ];

  const SHELL_WALK_2 = [
    "................",
    "......GGGG......",
    "....GGGGGGGG....",
    "...GGWWGGWWGG...",
    "..GGwGGGGGGwGG..",
    "..GGGGGGGGGGGG..",
    "..YYYYYYYYYYYY..",
    ".YYKKYYYYYYKKYY.",
    "..YYYYYYYYYYYY..",
    "....GGG..GGG....",
    "...GGGG..GGGG...",
    "................",
  ];

  // Snipper (two-bump crab)
  const CRAB_1 = [
    ".RR..........RR.",
    "RRRR..RRRR..RRRR",
    ".RR.RRRRRRRR.RR.",
    "..RRRRWWWWWRRR..",
    "..RRRWKWWKWWRR..",
    ".RRRRRRRRRRRRRR.",
    "..RROOOOOOOORR..",
    ".R..RR.RR.RR..R.",
    "R...R..RR..R...R",
    "................",
  ];

  const CRAB_2 = [
    "................",
    ".RR...RRRR...RR.",
    "RRRRRRRRRRRRRRRR",
    "..RRRRWWWWWRRR..",
    "..RRRWKWWKWWRR..",
    ".RRRRRRRRRRRRRR.",
    "..RROOOOOOOORR..",
    "..R.RR.RR.RR.R..",
    ".R..R..RR..R..R.",
    "................",
  ];

  // Slip-Slime (fast icy fighter)
  const SLIME_1 = [
    ".....BBBBBB.....",
    "...BBBBBBBBBB...",
    "..BBCCCCCCCCBB..",
    "..BBWWBBWWBBBB..",
    ".BBBWKBBWKBBBBB.",
    ".BBBBBBBBBBBBBB.",
    ".BBCCCCCCCCCCBB.",
    "..B..BB..BB..B..",
    "................",
  ];

  // King Krag (giant final boss with golden crown!)
  const KRAG_1 = [
    "....Y..YY..Y....",
    "....YYYYYYYY....",
    "..GGGRRRRRRGGG..",
    ".GGGGGGGGGGGGGG.",
    "GGGGGWWGGWWGGGGG",
    "GGGGWKGGGGKWGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGOOOOOOOOOOOOGG",
    "GGOWWOOOOOOWWOGG",
    "GGGOOOOOOOOOOGGG",
    ".GGGGYYYYYYGGGG.",
    "..GGGYYYYYYGGG..",
    "..GGG..GG..GGG..",
    ".BBBB..GG..BBBB.",
  ];

  const KRAG_ANGRY = [
    "....Y..YY..Y....",
    "....YYYYYYYY....",
    "..RRRYYYYYYRRR..",
    ".RRRRRRRRRRRRRR.",
    "RRRRRYYRRYYRRRRR",
    "RRRRRKRRRRKRRRRR",
    "RRRRRRRRRRRRRRRR",
    "RROOOOOOOOOOOORR",
    "RROWWOOOOOOWWORR",
    "RRROOOOOOOOOORRR",
    ".RRRRYYYYYYRRRR.",
    "..RRRYYYYYYRRR..",
    "..RRR..RR..RRR..",
    ".BBBB..RR..BBBB.",
  ];

  const WRENCH = [
    "...YYY....",
    "..YYYYY...",
    "..YY..YY..",
    "..YYYYY...",
    "...YYY....",
    "...YYY....",
    "...YYY....",
    "...YYY....",
    "..YYYYY...",
    "..YYYYY...",
    "...YYY....",
  ];

  // Classic 12x12 Magic Mushroom sprite
  const MUSHROOM = [
    "...CCCCCC...",
    ".CCWWCCWWCC.",
    "CCWWWCCWWWCC",
    "CCCWWCCWWCCC",
    "CCCCCCCCCCCC",
    "CCWWCCCCWWCC",
    ".CCCCCCCCCC.",
    "..SSSSSSSS..",
    "..SSKSSKSS..",
    "..SSSSSSSS..",
    "...SSSSSS...",
    "............",
  ];

  // Glowing ? Block sprite
  const Q_BLOCK = [
    "YYYYYYYYYYYY",
    "YOOOOOOOOOOY",
    "YO..YYYY..OY",
    "YO.YY..YY.OY",
    "YO.....YY.OY",
    "YO....YY..OY",
    "YO...YY...OY",
    "YO...YY...OY",
    "YO........OY",
    "YO...YY...OY",
    "YOOOOOOOOOOY",
    "YYYYYYYYYYYY",
  ];

  const BORIS_PAL = {
    R: "#e63946", // Crimson tech hoodie
    O: "#b91c1c", // Hoodie shadow/sleeves
    S: "#ffcc99", // Skin
    H: "#2d1f14", // Short hair
    T: "#94a3b8", // Silver headset + boom mic
    G: "#1e293b", // Cyber glasses frame
    C: "#38bdf8", // Glowing cyan visor / mini-tablet
    K: "#0f172a", // Dark accent / sneakers
    B: "#1e3a8a", // Dark denim jeans
    W: "#e2e8f0", // Sneaker trim
    y: "#38bdf8", // Glowing chest badge
  };

  const BUNDY_PAL = {
    R: "#10b981", // Emerald tech hoodie
    O: "#047857", // Hoodie shadow/sleeves
    S: "#f1c27d", // Skin
    H: "#1f1916", // Short hair
    T: "#cbd5e1", // Silver headset + boom mic
    G: "#0f172a", // Cyber glasses frame
    C: "#ffd166", // Amber visor / mini-tablet
    K: "#0f172a", // Dark accent / sneakers
    B: "#334155", // Slate cargo pants
    W: "#e2e8f0", // Sneaker trim
    y: "#ffd166", // Glowing chest badge
  };

  const SHELL_PAL = {
    G: "#2ecc71",
    W: "#ffffff",
    w: "#1d2a38",
    Y: "#f4d35e",
    K: "#3d2808",
  };

  const SHELL_ANGRY_PAL = {
    G: "#ff4757",
    W: "#fff7cc",
    w: "#1a0606",
    Y: "#ffa502",
    K: "#3d0a0a",
  };

  const CRAB_PAL = {
    R: "#e74c3c",
    W: "#ffffff",
    K: "#1e1212",
    O: "#f39c12",
  };

  const CRAB_ANGRY_PAL = {
    R: "#ff2e63",
    W: "#fff59d",
    K: "#120308",
    O: "#ffe066",
  };

  const SLIME_PAL = {
    B: "#38bdf8",
    C: "#bae6fd",
    W: "#ffffff",
    K: "#082f49",
  };

  const SLIME_ANGRY_PAL = {
    B: "#a855f7",
    C: "#f0abfc",
    W: "#fef08a",
    K: "#2e1065",
  };

  const KRAG_PAL = {
    Y: "#ffd166",
    G: "#2d6a4f",
    R: "#9b2226",
    W: "#ffffff",
    K: "#1b1414",
    O: "#f4a261",
    B: "#3d2614",
  };

  const KRAG_ANGRY_PAL = {
    Y: "#ffe066",
    R: "#d62828",
    W: "#fff3b0",
    K: "#120000",
    O: "#fb8500",
    B: "#2b0d0d",
  };

  // Smooth Evil AI Alien sprites (high-res canvas vector art)
  function makeAlienSprite(kind, angry) {
    const isBoss = kind === "krag";
    const c = document.createElement("canvas");
    c.width = isBoss ? 160 : 96;
    c.height = isBoss ? 140 : 80;
    const ctx = c.getContext("2d");
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (kind === "shell") {
      // Hovering AI Drone Alien (glowing dome, antenna, 3 neon eyes)
      const bodyA = angry ? "#ef4444" : "#10b981";
      const bodyB = angry ? "#7f1d1d" : "#064e3b";
      const eye = angry ? "#fef08a" : "#67e8f9";
      // Antenna
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(48, 18);
      ctx.lineTo(48, 6);
      ctx.stroke();
      ctx.fillStyle = eye;
      ctx.beginPath();
      ctx.arc(48, 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Hover dome
      const g = ctx.createRadialGradient(40, 28, 6, 48, 42, 34);
      g.addColorStop(0, bodyA);
      g.addColorStop(1, bodyB);
      ctx.fillStyle = g;
      roundRect(ctx, 14, 18, 68, 40, 22);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Cyber visor slit + 3 glowing AI eyes
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, 22, 30, 52, 16, 8);
      ctx.fill();
      ctx.fillStyle = eye;
      [33, 48, 63].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, 38, angry ? 5 : 4.2, 0, Math.PI * 2);
        ctx.fill();
      });
      // Hover legs / thrusters
      ctx.fillStyle = "#334155";
      [22, 42, 62].forEach((lx) => {
        roundRect(ctx, lx, 56, 12, 12, 4);
        ctx.fill();
        ctx.fillStyle = eye;
        ctx.fillRect(lx + 2, 65, 8, 4);
        ctx.fillStyle = "#334155";
      });
    } else if (kind === "crab") {
      // Firewall Breaker AI Crab Alien (dual plasma claws + angry visor)
      const bodyA = angry ? "#ff2e63" : "#e11d48";
      const bodyB = angry ? "#4c0519" : "#881337";
      const eye = angry ? "#fde047" : "#38bdf8";
      // Plasma claws
      ctx.fillStyle = bodyA;
      roundRect(ctx, 4, 24, 18, 22, 8);
      ctx.fill();
      roundRect(ctx, 74, 24, 18, 22, 8);
      ctx.fill();
      ctx.fillStyle = eye;
      ctx.fillRect(9, 28, 8, 5);
      ctx.fillRect(79, 28, 8, 5);
      // Armored chassis
      const g = ctx.createRadialGradient(42, 26, 6, 48, 40, 32);
      g.addColorStop(0, bodyA);
      g.addColorStop(1, bodyB);
      ctx.fillStyle = g;
      roundRect(ctx, 18, 16, 60, 44, 18);
      ctx.fill();
      // Visor
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, 26, 28, 44, 15, 6);
      ctx.fill();
      ctx.fillStyle = eye;
      ctx.fillRect(31, 33, 13, 5);
      ctx.fillRect(52, 33, 13, 5);
      // Spider legs
      ctx.strokeStyle = bodyB;
      ctx.lineWidth = 5;
      [24, 38, 58, 72].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 56);
        ctx.lineTo(lx + (lx < 48 ? -8 : 8), 72);
        ctx.stroke();
      });
    } else if (kind === "slime") {
      // Neural Worm AI Alien (sleek translucent orb with dual antennae)
      const bodyA = angry ? "#c084fc" : "#38bdf8";
      const bodyB = angry ? "#581c87" : "#0369a1";
      const g = ctx.createRadialGradient(38, 28, 6, 48, 44, 34);
      g.addColorStop(0, bodyA);
      g.addColorStop(1, bodyB);
      ctx.fillStyle = g;
      roundRect(ctx, 16, 20, 64, 42, 21);
      ctx.fill();
      // Antennae
      ctx.strokeStyle = bodyA;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(32, 22);
      ctx.lineTo(22, 8);
      ctx.moveTo(64, 22);
      ctx.lineTo(74, 8);
      ctx.stroke();
      // Eyes
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, 26, 33, 44, 14, 7);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(38, 40, 5, 0, Math.PI * 2);
      ctx.arc(58, 40, 5, 0, Math.PI * 2);
      ctx.fill();
      // Tentacles
      ctx.fillStyle = bodyA;
      [24, 40, 56, 70].forEach((tx) => {
        roundRect(ctx, tx - 4, 58, 8, 12, 4);
        ctx.fill();
      });
    } else {
      // OVERLORD KRAG-AI (giant evil AI alien boss with cyber crown!)
      const bodyA = angry ? "#ef4444" : "#7c3aed";
      const bodyB = angry ? "#450a0a" : "#2e1065";
      const glow = angry ? "#fde047" : "#ff2e63";
      // Crown spikes
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(46, 26);
      ctx.lineTo(54, 4);
      ctx.lineTo(68, 22);
      ctx.lineTo(80, 2);
      ctx.lineTo(92, 22);
      ctx.lineTo(106, 4);
      ctx.lineTo(114, 26);
      ctx.closePath();
      ctx.fill();
      // Side plasma horns
      ctx.fillStyle = glow;
      roundRect(ctx, 8, 48, 24, 20, 8);
      ctx.fill();
      roundRect(ctx, 128, 48, 24, 20, 8);
      ctx.fill();
      // Giant armored alien skull/core
      const g = ctx.createRadialGradient(64, 50, 12, 80, 74, 62);
      g.addColorStop(0, bodyA);
      g.addColorStop(1, bodyB);
      ctx.fillStyle = g;
      roundRect(ctx, 24, 24, 112, 86, 30);
      ctx.fill();
      ctx.strokeStyle = glow;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Evil AI visor
      ctx.fillStyle = "#090d16";
      roundRect(ctx, 38, 48, 84, 26, 10);
      ctx.fill();
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(48, 56);
      ctx.lineTo(72, 62);
      ctx.lineTo(48, 66);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(112, 56);
      ctx.lineTo(88, 62);
      ctx.lineTo(112, 66);
      ctx.closePath();
      ctx.fill();
      // Core reactor chest
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, 52, 84, 56, 16, 6);
      ctx.fill();
      ctx.fillStyle = glow;
      ctx.fillRect(58, 88, 44, 8);
      // Thruster feet
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, 36, 108, 30, 18, 7);
      ctx.fill();
      roundRect(ctx, 94, 108, 30, 18, 7);
      ctx.fill();
      ctx.fillStyle = glow;
      ctx.fillRect(42, 122, 18, 5);
      ctx.fillRect(100, 122, 18, 5);
    }
    return c;
  }

  window.SPRITES = {
    boris: {
      idle: makeTechHero(BORIS_THEME, "idle"),
      run: makeTechHero(BORIS_THEME, "run1"),
      run2: makeTechHero(BORIS_THEME, "run2"),
      jump: makeTechHero(BORIS_THEME, "jump"),
    },
    bundy: {
      idle: makeTechHero(BUNDY_THEME, "idle"),
      run: makeTechHero(BUNDY_THEME, "run1"),
      run2: makeTechHero(BUNDY_THEME, "run2"),
      jump: makeTechHero(BUNDY_THEME, "jump"),
    },
    shell: {
      w1: makeAlienSprite("shell", false),
      w2: makeAlienSprite("shell", false),
      a1: makeAlienSprite("shell", true),
      a2: makeAlienSprite("shell", true),
    },
    crab: {
      w1: makeAlienSprite("crab", false),
      w2: makeAlienSprite("crab", false),
      a1: makeAlienSprite("crab", true),
      a2: makeAlienSprite("crab", true),
    },
    slime: {
      w1: makeAlienSprite("slime", false),
      a1: makeAlienSprite("slime", true),
    },
    krag: {
      idle: makeAlienSprite("krag", false),
      angry: makeAlienSprite("krag", true),
    },
    mushSuper: makeSprite(MUSHROOM, { C: "#ef233c", W: "#ffffff", S: "#ffe5b4", K: "#2b1d0e" }, 3),
    mushFire: makeSprite(MUSHROOM, { C: "#ff6b00", W: "#fff3b0", S: "#ffd166", K: "#3d1800" }, 3),
    mushJet: makeSprite(MUSHROOM, { C: "#06b6d4", W: "#e0f2fe", S: "#bae6fd", K: "#082f49" }, 3),
    mushOneUp: makeSprite(MUSHROOM, { C: "#22c55e", W: "#ffffff", S: "#ffe5b4", K: "#122618" }, 3),
    mushStar: makeSprite(MUSHROOM, { C: "#ffd166", W: "#fff8cc", S: "#ff9f1c", K: "#3d2200" }, 3),
    qBlock: makeSprite(Q_BLOCK, { Y: "#ffd166", O: "#b45309" }, 3),
    wrench: makeSprite(WRENCH, { Y: "#ffd166" }, 4),
  };
})();
