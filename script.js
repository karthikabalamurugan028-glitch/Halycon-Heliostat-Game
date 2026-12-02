(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const progressFill = document.getElementById("progress-fill");
  const progressValue = document.getElementById("progress-value");
  const scoreElement = document.getElementById("score");
  const poolNameElement = document.getElementById("pool-name");
  const hintElement = document.getElementById("hint");
  const completion = document.getElementById("completion");
  const soundButton = document.getElementById("sound-button");
  const W = 1200;
  const H = 675;
  const pools = [
    { name: "Anemone Cove", x: 875, y: 493, radius: 32, color: "#efb678" },
    { name: "Glasswater Pool", x: 992, y: 406, radius: 29, color: "#a9d8bd" },
    { name: "Little Kelp Garden", x: 738, y: 532, radius: 33, color: "#e7c982" },
    { name: "Seafoam Basin", x: 1050, y: 526, radius: 30, color: "#8fcaba" },
    { name: "Starfish Hollow", x: 815, y: 408, radius: 28, color: "#f0a36f" }
  ];
  const mirror = { x: 565, y: 312, angle: -0.75 };
  const sun = { x: 120, y: 112 };
  const state = {
    poolIndex: 0,
    warmth: 0,
    score: 0,
    pointerDown: false,
    lastTime: 0,
    time: 0,
    completed: false,
    soundOn: false,
    audio: null
  };
  let pixelRatio = 1;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    draw();
  }

  function currentPool() {
    return pools[state.poolIndex];
  }

  function roundRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function path(points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, "#bfd9cd");
    sky.addColorStop(.52, "#dce4cf");
    sky.addColorStop(1, "#e8d9b8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 370);
    glow.addColorStop(0, "rgba(255,241,185,.56)");
    glow.addColorStop(1, "rgba(255,241,185,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 510);

    ctx.fillStyle = "rgba(250,248,224,.78)";
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4ce81";
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(244,206,129,.25)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, 41 + i * 14, -.65, .48);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(109,155,146,.37)";
    path([[0, 315], [120, 294], [222, 306], [318, 278], [440, 293], [538, 270], [656, 295], [786, 276], [904, 301], [1030, 275], [1200, 293], [1200, 395], [0, 395]]);
    ctx.fill();
    ctx.fillStyle = "rgba(91,145,141,.30)";
    path([[0, 346], [142, 326], [244, 337], [368, 315], [492, 344], [612, 320], [742, 345], [862, 323], [991, 347], [1117, 326], [1200, 341], [1200, 412], [0, 412]]);
    ctx.fill();

    const sea = ctx.createLinearGradient(0, 335, 0, 675);
    sea.addColorStop(0, "#719d91");
    sea.addColorStop(.3, "#4e827c");
    sea.addColorStop(1, "#376b6c");
    ctx.fillStyle = sea;
    path([[0, 357], [146, 337], [268, 352], [382, 330], [517, 354], [635, 333], [756, 353], [875, 331], [1008, 356], [1112, 338], [1200, 348], [1200, 675], [0, 675]]);
    ctx.fill();

    for (let i = 0; i < 26; i++) {
      const x = (i * 97 + 20) % W;
      const y = 365 + (i * 67) % 260;
      const len = 17 + (i * 13) % 43;
      ctx.strokeStyle = `rgba(222,239,210,${.12 + (i % 3) * .04})`;
      ctx.lineWidth = i % 4 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
      ctx.stroke();
    }
  }

  function drawShore() {
    const rocks = [
      [[0, 366], [44, 351], [101, 359], [133, 345], [178, 354], [217, 341], [259, 358], [276, 379], [251, 405], [194, 417], [128, 410], [71, 423], [0, 409]],
      [[383, 351], [418, 340], [458, 351], [493, 341], [535, 356], [559, 379], [549, 411], [503, 423], [451, 413], [411, 425], [380, 404]],
      [[609, 358], [655, 343], [695, 356], [738, 343], [774, 360], [794, 389], [775, 420], [727, 429], [678, 416], [631, 427], [599, 400]],
      [[880, 359], [920, 345], [963, 355], [1007, 339], [1054, 356], [1081, 385], [1063, 413], [1014, 423], [964, 413], [925, 424], [885, 403]],
      [[1080, 360], [1127, 348], [1171, 358], [1200, 352], [1200, 423], [1162, 420], [1115, 429], [1081, 405]]
    ];
    const rockColors = ["#9a9677", "#aaa181", "#8d9477", "#a99c79", "#8b9278"];
    rocks.forEach((shape, i) => {
      ctx.fillStyle = rockColors[i];
      path(shape);
      ctx.fill();
      ctx.strokeStyle = "rgba(65,91,76,.22)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(231,218,176,.25)";
      ctx.beginPath();
      ctx.ellipse(shape[1][0] + 8, shape[1][1] + 10, 23, 5, -.15, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#c7b68d";
    path([[0, 398], [62, 405], [129, 392], [190, 406], [244, 394], [275, 405], [265, 441], [220, 458], [157, 451], [111, 470], [56, 455], [0, 461]]);
    ctx.fill();
    ctx.fillStyle = "#c4b38d";
    path([[514, 401], [554, 393], [595, 408], [621, 397], [665, 412], [683, 442], [654, 461], [598, 453], [550, 468], [510, 447]]);
    ctx.fill();
    ctx.fillStyle = "#c9b991";
    path([[773, 401], [814, 393], [859, 410], [891, 397], [932, 411], [946, 441], [916, 461], [865, 450], [819, 466], [779, 446]]);
    ctx.fill();
    ctx.fillStyle = "#c6b58c";
    path([[1057, 404], [1100, 392], [1143, 408], [1190, 398], [1200, 415], [1200, 460], [1154, 456], [1107, 468], [1063, 448]]);
    ctx.fill();

    for (let i = 0; i < 55; i++) {
      const x = (i * 173 + 32) % W;
      const y = 400 + ((i * 47) % 95);
      ctx.fillStyle = i % 2 ? "rgba(100,111,85,.3)" : "rgba(242,222,174,.48)";
      ctx.beginPath();
      ctx.ellipse(x, y, 1 + (i % 3), 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTidepool(pool) {
    const pulse = .5 + Math.sin(state.time * 2.2) * .5;
    const r = pool.radius;
    ctx.save();
    ctx.translate(pool.x, pool.y);
    ctx.fillStyle = "rgba(37,81,75,.22)";
    ctx.beginPath();
    ctx.ellipse(0, 7, r * 1.55, r * .88, -.12, 0, Math.PI * 2);
    ctx.fill();
    const water = ctx.createRadialGradient(-r * .35, -r * .25, 2, 0, 0, r * 1.35);
    water.addColorStop(0, state.warmth > 0 ? "#b1d5b9" : "#91bcb1");
    water.addColorStop(1, "#558d84");
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.48, r * .76, -.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(231,229,190,.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.52, r * .79, -.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(225,246,218,${.28 + pulse * .18})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-3, -2, r * .8, r * .37, -.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const glimmer = Math.min(1, state.warmth / 1.8);
    if (glimmer > 0) {
      const halo = ctx.createRadialGradient(pool.x, pool.y, 2, pool.x, pool.y, 62 + pulse * 8);
      halo.addColorStop(0, `rgba(255,225,158,${.1 + glimmer * .3})`);
      halo.addColorStop(1, "rgba(255,225,158,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(pool.x - 75, pool.y - 75, 150, 150);
    }
    if (state.warmth > 1.35) {
      ctx.fillStyle = `rgba(255,230,173,${.58 + pulse * .3})`;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, 5 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 + state.time * .4;
        const sx = pool.x + Math.cos(a) * (18 + pulse * 3);
        const sy = pool.y + Math.sin(a) * (10 + pulse * 2);
        ctx.fillStyle = `rgba(255,243,203,${.45 + pulse * .3})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function getBeam() {
    const incoming = Math.atan2(mirror.y - sun.y, mirror.x - sun.x);
    const outgoing = 2 * mirror.angle - incoming;
    return { x: Math.cos(outgoing), y: Math.sin(outgoing), angle: outgoing };
  }

  function isAimingAt(pool, beam) {
    const dx = pool.x - mirror.x;
    const dy = pool.y - mirror.y;
    const distance = dx * beam.x + dy * beam.y;
    if (distance < 0) return false;
    const cross = Math.abs(dx * beam.y - dy * beam.x);
    return cross < pool.radius * .72 + 9 && distance < 680;
  }

  function drawBeam(beam, aimed) {
    const endX = mirror.x + beam.x * 720;
    const endY = mirror.y + beam.y * 720;
    const spread = aimed ? 17 : 10;
    const base = Math.atan2(beam.y, beam.x);
    const points = [
      [sun.x, sun.y],
      [mirror.x + Math.cos(base - Math.PI / 2) * 7, mirror.y + Math.sin(base - Math.PI / 2) * 7],
      [endX + Math.cos(base - Math.PI / 2) * spread, endY + Math.sin(base - Math.PI / 2) * spread],
      [endX + Math.cos(base + Math.PI / 2) * spread, endY + Math.sin(base + Math.PI / 2) * spread],
      [mirror.x + Math.cos(base + Math.PI / 2) * 7, mirror.y + Math.sin(base + Math.PI / 2) * 7]
    ];
    const beamGradient = ctx.createLinearGradient(sun.x, sun.y, endX, endY);
    beamGradient.addColorStop(0, aimed ? "rgba(255,233,163,.16)" : "rgba(255,238,187,.11)");
    beamGradient.addColorStop(.35, aimed ? "rgba(255,229,154,.37)" : "rgba(255,238,187,.22)");
    beamGradient.addColorStop(1, aimed ? "rgba(255,231,173,.15)" : "rgba(255,238,187,.08)");
    ctx.fillStyle = beamGradient;
    path(points);
    ctx.fill();

    ctx.save();
    ctx.setLineDash([4, 9]);
    ctx.strokeStyle = aimed ? "rgba(255,245,197,.8)" : "rgba(255,246,215,.46)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mirror.x, mirror.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.restore();

    if (aimed) {
      const pool = currentPool();
      const flare = ctx.createRadialGradient(pool.x, pool.y, 1, pool.x, pool.y, 36);
      flare.addColorStop(0, "rgba(255,242,183,.55)");
      flare.addColorStop(1, "rgba(255,242,183,0)");
      ctx.fillStyle = flare;
      ctx.fillRect(pool.x - 40, pool.y - 40, 80, 80);
    }
  }

  function drawMirror() {
    ctx.save();
    ctx.translate(mirror.x, mirror.y);
    ctx.rotate(mirror.angle);
    ctx.fillStyle = "rgba(34,59,54,.18)";
    roundRect(-37, -5, 74, 10, 4);
    ctx.fill();
    const metal = ctx.createLinearGradient(0, -6, 0, 6);
    metal.addColorStop(0, "#f7e8ba");
    metal.addColorStop(.45, "#fbfff1");
    metal.addColorStop(1, "#a9c5b5");
    ctx.fillStyle = metal;
    roundRect(-35, -4, 70, 8, 3);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-26, -1.5);
    ctx.lineTo(22, -1.5);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = "rgba(245,233,190,.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mirror.x, mirror.y + 5);
    ctx.lineTo(mirror.x - 5, mirror.y + 52);
    ctx.lineTo(mirror.x + 7, mirror.y + 68);
    ctx.stroke();
    ctx.fillStyle = "#c7ae79";
    ctx.beginPath();
    ctx.ellipse(mirror.x + 2, mirror.y + 68, 17, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4d38b";
    ctx.beginPath();
    ctx.arc(mirror.x, mirror.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(250,248,224,.78)";
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDetails() {
    const tufts = [[286, 420], [298, 425], [474, 427], [486, 424], [703, 435], [718, 433], [951, 423], [969, 420], [1150, 428], [1164, 425]];
    tufts.forEach(([x, y], i) => {
      ctx.strokeStyle = i % 2 ? "#607e62" : "#7d9067";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - 5, y - 13, x - 8, y - 18);
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 2, y - 12, x + 7, y - 17);
      ctx.stroke();
    });
    for (let i = 0; i < 8; i++) {
      const x = (i * 153 + 55) % W;
      const y = 493 + (i % 3) * 42;
      ctx.fillStyle = i % 2 ? "rgba(212,197,148,.75)" : "rgba(230,216,169,.62)";
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.5, (i % 2 ? .4 : -.4), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawBackground();
    pools.forEach(drawTidepool);
    drawShore();
    drawDetails();
    const beam = getBeam();
    const aimed = isAimingAt(currentPool(), beam);
    drawBeam(beam, aimed);
    drawMirror();
  }

  function setAngleFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * W / rect.width;
    const y = (event.clientY - rect.top) * H / rect.height;
    const angle = Math.atan2(y - mirror.y, x - mirror.x);
    mirror.angle = Math.max(-2.7, Math.min(2.6, angle));
  }

  function changeAngle(amount) {
    mirror.angle = Math.max(-2.7, Math.min(2.6, mirror.angle + amount));
  }

  function updateHud() {
    const percent = Math.min(100, Math.floor(state.warmth / 1.8 * 100));
    progressFill.style.width = `${percent}%`;
    progressValue.textContent = `${percent}%`;
    scoreElement.textContent = String(state.score);
    if (!state.completed) poolNameElement.textContent = currentPool().name;
  }

  function tick(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min((timestamp - state.lastTime) / 1000, .05);
    state.lastTime = timestamp;
    state.time += dt;
    const beam = getBeam();
    if (!state.completed) {
      if (isAimingAt(currentPool(), beam)) {
        state.warmth = Math.min(1.8, state.warmth + dt);
        if (state.warmth >= 1.8) {
          state.score++;
          state.poolIndex++;
          state.warmth = 0;
          if (state.poolIndex >= pools.length) {
            state.completed = true;
            completion.hidden = false;
          } else {
            poolNameElement.textContent = currentPool().name;
            hintElement.textContent = "Lovely — now find the next little glow";
          }
        }
      } else {
        state.warmth = Math.max(0, state.warmth - dt * .34);
      }
    }
    updateHud();
    draw();
    requestAnimationFrame(tick);
  }

  function resetGame() {
    state.poolIndex = 0;
    state.warmth = 0;
    state.score = 0;
    state.completed = false;
    mirror.angle = -0.75;
    completion.hidden = true;
    hintElement.textContent = "Drag the mirror, or use ← → to turn it";
    poolNameElement.textContent = currentPool().name;
    updateHud();
    canvas.focus();
  }

  function toggleSound() {
    if (!state.audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        hintElement.textContent = "Ambient sound is not available in this browser";
        return;
      }
      state.audio = new AudioContext();
      const oscillator = state.audio.createOscillator();
      const gain = state.audio.createGain();
      const filter = state.audio.createBiquadFilter();
      oscillator.type = "sine";
      oscillator.frequency.value = 196;
      filter.type = "lowpass";
      filter.frequency.value = 340;
      gain.gain.value = 0;
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(state.audio.destination);
      oscillator.start();
      state.audio.gain = gain;
    }
    if (state.audio.state === "suspended") state.audio.resume();
    state.soundOn = !state.soundOn;
    state.audio.gain.gain.setTargetAtTime(state.soundOn ? .012 : 0, state.audio.currentTime, .35);
    soundButton.setAttribute("aria-pressed", String(state.soundOn));
    soundButton.querySelector(".sound-label").textContent = state.soundOn ? "SOUND ON" : "SOUND OFF";
  }

  canvas.addEventListener("pointerdown", event => {
    state.pointerDown = true;
    canvas.setPointerCapture(event.pointerId);
    setAngleFromPointer(event);
    canvas.focus();
  });
  canvas.addEventListener("pointermove", event => {
    if (state.pointerDown) setAngleFromPointer(event);
  });
  canvas.addEventListener("pointerup", () => { state.pointerDown = false; });
  canvas.addEventListener("pointercancel", () => { state.pointerDown = false; });
  canvas.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      event.preventDefault();
      changeAngle(-.06);
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      event.preventDefault();
      changeAngle(.06);
    }
  });
  document.getElementById("reset").addEventListener("click", resetGame);
  document.getElementById("play-again").addEventListener("click", resetGame);
  soundButton.addEventListener("click", toggleSound);
  window.addEventListener("resize", resize);

  resize();
  requestAnimationFrame(tick);
})();