(() => {
  "use strict";

  const canvas = document.getElementById("game");
  let ctx = canvas.getContext("2d");
  const progressFill = document.getElementById("progress-fill");
  const progressValue = document.getElementById("progress-value");
  const progressTitle = document.getElementById("progress-title");
  const scoreElement = document.getElementById("score");
  const currentLevelElement = document.getElementById("current-level");
  const poolNameElement = document.getElementById("pool-name");
  const levelGuidanceElement = document.getElementById("level-guidance");
  const extraMirrorKeys = document.getElementById("extra-mirror-keys");
  const mirrorKeyEnd = document.getElementById("mirror-key-end");
  const timerElement = document.getElementById("timer");
  const timerHeadingElement = document.getElementById("timer-heading");
  const timerCard = document.querySelector(".timer-card");
  const energyGauge = document.getElementById("energy-gauge");
  const pressureCard = document.getElementById("pressure-card");
  const pressureGauge = document.getElementById("pressure-gauge");
  const pressureValue = document.getElementById("pressure-value");
  const pressureMarker = document.getElementById("pressure-marker");
  const tideNote = document.getElementById("tide-note");
  const tideStatusElement = document.getElementById("tide-status");
  const tideReadout = document.getElementById("tide-readout");
  const sunAngleReadout = document.getElementById("sun-angle-readout");
  const collectorStatusElement = document.getElementById("collector-status");
  const collectorStatusLabel = document.getElementById("collector-status-label");
  const collectorHeadingElement = document.getElementById("collector-heading");
  const hintElement = document.getElementById("hint");
  const completion = document.getElementById("completion");
  const completionIcon = document.getElementById("completion-icon");
  const completionEyebrow = document.getElementById("completion-eyebrow");
  const completionTitle = document.getElementById("completion-title");
  const completionMessage = document.getElementById("completion-message");
  const completionScore = document.getElementById("completion-score");
  const completedLevels = document.getElementById("completed-levels");
  const continueLevelButton = document.getElementById("continue-level");
  const replayLevelButton = document.getElementById("replay-level");
  const replayCampaignButton = document.getElementById("replay-campaign");
  const completionMainMenuButton = document.getElementById("completion-main-menu");
  const pauseDialog = document.getElementById("pause-dialog");
  const resumeButton = document.getElementById("resume-game");
  const musicButton = document.getElementById("music-button");
  const effectsButton = document.getElementById("effects-button");
  const titleScreen = document.getElementById("title-screen");
  const gameShell = document.getElementById("game-shell");
  const levelSelect = document.getElementById("level-select");
  const levelGrid = document.getElementById("level-grid");
  const levelSelectSummary = document.getElementById("level-select-summary");
  const levelProgressMessage = document.getElementById("level-progress-message");
  const startGameLabel = document.getElementById("start-game-label");
  const instructionsDialog = document.getElementById("instructions-dialog");
  const exitMessage = document.getElementById("exit-message");
  const W = 1200;
  const H = 675;
  const coveBackdrop = document.createElement("canvas");
  coveBackdrop.width = W;
  coveBackdrop.height = H;
  const coveBackdropContext = coveBackdrop.getContext("2d");
  const detailsBackdrop = document.createElement("canvas");
  detailsBackdrop.width = W;
  detailsBackdrop.height = H;
  const detailsBackdropContext = detailsBackdrop.getContext("2d");
  if (!ctx || !coveBackdropContext || !detailsBackdropContext) {
    throw new Error("This browser could not create the required 2D canvas contexts.");
  }
  const BEAM_COLLISION_PADDING = 8;
  const MIRROR_INTERACTION_RADIUS = 48;
  const BEAM_OBSTACLES = [
    { x: 650, y: 435, radius: 19, type: "rock", motion: { x: 24, y: 12, duration: 7, phase: 0 } },
    { x: 476, y: 444, radius: 17, type: "rock", motion: { x: 0, y: 18, duration: 6, phase: 1 } },
    { x: 744, y: 466, radius: 17, type: "kelp", motion: { x: 17, y: 0, duration: 5, phase: 2 } },
    { x: 938, y: 472, radius: 18, type: "rock", motion: { x: 22, y: 12, duration: 8, phase: 3 } }
  ];
  const CONFLUENCE_OBSTACLES = [
    { x: 806, y: 438, radius: 16, type: "kelp", motion: { x: 23, y: 10, duration: 5.2, phase: .7 } },
    { x: 865, y: 456, radius: 22, type: "rock", motion: { x: 18, y: 17, duration: 6.4, phase: 2.1 } },
    { x: 974, y: 445, radius: 20, type: "rock", motion: { x: 25, y: 13, duration: 5.7, phase: 3.8 } },
    { x: 1060, y: 470, radius: 16, type: "kelp", motion: { x: 15, y: 18, duration: 4.8, phase: 5.1 } }
  ];
  const ALL_BEAM_OBSTACLES = BEAM_OBSTACLES.concat(CONFLUENCE_OBSTACLES);
  const LEVELS = [
    {
      name: "Anemone Cove",
      collectorPathDuration: 24,
      sunSweepDuration: 100,
      pool: { x: 875, y: 493, radius: 32, color: "#efb678" },
      collectorPaths: [
        [[842, 485], [862, 463], [890, 465], [909, 489], [896, 513], [870, 522], [846, 507]]
      ]
    },
    {
      name: "Glasswater Pool",
      collectorPathDuration: 20,
      sunSweepDuration: 82,
      pool: { x: 992, y: 406, radius: 29, color: "#a9d8bd" },
      collectorPaths: [
        [[963, 401], [982, 382], [1007, 385], [1022, 405], [1009, 425], [985, 429], [966, 415]],
        [[963, 401], [970, 378], [991, 367], [1016, 374], [1034, 394], [1034, 416], [1015, 435], [991, 440], [972, 428]]
      ]
    },
    {
      name: "Little Kelp Garden",
      collectorPathDuration: 18,
      sunSweepDuration: 68,
      pool: { x: 738, y: 532, radius: 33, color: "#e7c982" },
      collectorPaths: [
        [[704, 528], [725, 509], [751, 511], [771, 530], [759, 551], [737, 557], [713, 545]],
        [[704, 528], [710, 504], [729, 487], [754, 488], [775, 506], [783, 530], [772, 553], [750, 567], [725, 567], [709, 551]]
      ]
    },
    {
      name: "Seafoam Basin",
      collectorPathDuration: 16,
      sunSweepDuration: 56,
      pool: { x: 1050, y: 526, radius: 30, color: "#8fcaba" },
      collectorPaths: [
        [[1017, 522], [1037, 502], [1062, 504], [1081, 523], [1070, 545], [1048, 552], [1026, 542]],
        [[1017, 522], [1024, 499], [1043, 483], [1067, 486], [1088, 503], [1096, 525], [1084, 548], [1063, 564], [1040, 563], [1024, 546]]
      ]
    },
    {
      name: "Starfish Hollow",
      collectorPathDuration: 14,
      sunSweepDuration: 46,
      pool: { x: 815, y: 408, radius: 28, color: "#f0a36f" },
      collectorPaths: [
        [[787, 407], [803, 387], [827, 386], [843, 404], [833, 424], [812, 431], [791, 421]],
        [[787, 407], [796, 386], [813, 374], [835, 380], [850, 397], [852, 418], [839, 436], [819, 442], [800, 430]]
      ]
    },
    {
      name: "The Threefold Confluence",
      timeLimit: 38,
      pressureLimit: true,
      sunSweepDuration: 34,
      collectors: [
        {
          pool: { x: 815, y: 408, radius: 28, color: "#f0a36f" },
          mirrorRoute: [0, 3],
          collectorPathDuration: 12,
          collectorPaths: [
            [[787, 407], [803, 387], [827, 386], [843, 404], [833, 424], [812, 431], [791, 421]],
            [[787, 407], [796, 386], [813, 374], [835, 380], [850, 397], [852, 418], [839, 436], [819, 442], [800, 430]]
          ]
        },
        {
          pool: { x: 992, y: 406, radius: 29, color: "#a9d8bd" },
          mirrorRoute: [1, 4],
          collectorPathDuration: 14,
          collectorPaths: [
            [[963, 401], [982, 382], [1007, 385], [1022, 405], [1009, 425], [985, 429], [966, 415]],
            [[963, 401], [970, 378], [991, 367], [1016, 374], [1034, 394], [1034, 416], [1015, 435], [991, 440], [972, 428]]
          ]
        },
        {
          pool: { x: 1050, y: 526, radius: 30, color: "#8fcaba" },
          mirrorRoute: [2, 5],
          collectorPathDuration: 16,
          collectorPaths: [
            [[1017, 522], [1037, 502], [1062, 504], [1081, 523], [1070, 545], [1048, 552], [1026, 542]],
            [[1017, 522], [1024, 499], [1043, 483], [1067, 486], [1088, 503], [1096, 525], [1084, 548], [1063, 564], [1040, 563], [1024, 546]]
          ]
        }
      ]
    }
  ];
  const visiblePools = LEVELS.slice(0, 5).map(level => level.pool);
  const SESSION_PROGRESS_KEY = "halcyon-heliostat-completed-through";
  let progressStorageError = "";

  function loadCompletedThrough() {
    try {
      const saved = sessionStorage.getItem(SESSION_PROGRESS_KEY);
      const completedThrough = Number(saved);
      return Number.isInteger(completedThrough) && completedThrough >= 0 && completedThrough <= LEVELS.length
        ? completedThrough
        : 0;
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      console.error("Could not load level progress from this browser session.", error);
      progressStorageError = "Session progress could not be loaded in this browser.";
      return 0;
    }
  }

  const initialCompletedThrough = loadCompletedThrough();
  const ENERGY_CAPACITY = 1.8;
  const PRESSURE_WARNING_THRESHOLD = 60;
  const PRESSURE_CRITICAL_THRESHOLD = 85;
  const PRESSURE_BUILD_RATE = 24;
  const PRESSURE_RELIEF_RATE = 8;
  const PRESSURE_CHARGE_RELIEF_RATE = 18;
  const GAME_DURATION = 120;
  const POINTS_PER_ILLUMINATED_SECOND = 10;
  const OBJECTIVE_COMPLETION_BONUS = 100;
  const LEVEL_COMPLETION_BONUS = 200;
  const GAME_COMPLETION_BONUS = 300;
  const EFFICIENCY_BONUS_WINDOW_SECONDS = 15;
  const EFFICIENCY_POINTS_PER_SECOND = 10;
  const TIDE_CYCLE_DURATION = 80;
  const TIDE_LOW_SURFACE_Y = 570;
  const TIDE_HIGH_SURFACE_Y = 380;
  const SUN_SHIMMER_DURATION = 12;
  const COLLECTOR_LABELS = {
    idle: "STANDBY",
    searching: "SEARCHING",
    collecting: "CHARGING",
    blocked: "BLOCKED",
    submerged: "SUBMERGED",
    complete: "COMPLETE",
    "time-expired": "TIME EXPIRED"
  };
  const mirrors = [
    { x: 390, y: 312, angle: -0.75 },
    { x: 565, y: 312, angle: -0.75 },
    { x: 740, y: 312, angle: -0.75 },
    { x: 620, y: 365, angle: -0.75 },
    { x: 835, y: 365, angle: -0.75 },
    { x: 990, y: 365, angle: -0.75 }
  ];
  const sun = { x: 120, y: 112 };
  const state = {
    currentLevel: Math.min(LEVELS.length, initialCompletedThrough + 1),
    completedThrough: initialCompletedThrough,
    selectedStartLevel: Math.min(LEVELS.length, initialCompletedThrough + 1),
    score: 0,
    objectiveStartedAt: 0,
    timer: GAME_DURATION,
    levelTimer: null,
    energy: 0,
    collectorEnergies: [0],
    litCollectors: 0,
    pressure: 0,
    tideLevel: 0,
    tideRising: true,
    sunlight: 1,
    gameOver: false,
    resultType: null,
    isPaused: false,
    collectorStatus: "idle",
    pointerDown: false,
    pointerStart: null,
    activeMirrorIndex: 1,
    lastTime: 0,
    time: 0,
    started: false,
    musicOn: true,
    effectsOn: true,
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

  function currentLevelData() {
    return LEVELS[state.currentLevel - 1];
  }

  function updateLevelSelector() {
    const unlockedThrough = Math.min(LEVELS.length, state.completedThrough + 1);
    levelSelectSummary.textContent = `${unlockedThrough} OF ${LEVELS.length} UNLOCKED`;
    levelGrid.replaceChildren();
    LEVELS.forEach((level, index) => {
      const levelNumber = index + 1;
      const completed = levelNumber <= state.completedThrough;
      const unlocked = levelNumber <= unlockedThrough;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "level-choice";
      button.disabled = !unlocked;
      button.dataset.state = completed ? "completed" : unlocked ? "unlocked" : "locked";
      button.setAttribute("aria-pressed", String(levelNumber === state.selectedStartLevel));
      button.setAttribute(
        "aria-label",
        `Level ${String(levelNumber).padStart(2, "0")}: ${level.name}, ${completed ? "completed" : unlocked ? "unlocked" : "locked"}`
      );

      const number = document.createElement("span");
      number.className = "level-number";
      number.textContent = String(levelNumber).padStart(2, "0");
      const name = document.createElement("span");
      name.className = "level-name";
      name.textContent = level.name;
      const status = document.createElement("span");
      status.className = "level-state";
      status.textContent = completed ? "DONE" : unlocked ? "OPEN" : "LOCKED";
      button.append(number, name, status);
      button.addEventListener("click", () => {
        state.selectedStartLevel = levelNumber;
        updateLevelSelector();
      });
      levelGrid.append(button);
    });

    startGameLabel.textContent = state.selectedStartLevel === 1
      ? "Start game"
      : `Start level ${String(state.selectedStartLevel).padStart(2, "0")}`;
    levelProgressMessage.textContent = progressStorageError ||
      (state.completedThrough === LEVELS.length
        ? `All ${LEVELS.length} levels completed. Choose any level to replay.`
        : `${state.completedThrough} of ${LEVELS.length} completed · Level ${String(unlockedThrough).padStart(2, "0")} unlocked`);
  }

  function recordLevelCompletion(levelNumber) {
    playSoundEffect("level");
    if (levelNumber > state.completedThrough) {
      state.completedThrough = levelNumber;
      if (state.selectedStartLevel === levelNumber && levelNumber < LEVELS.length) {
        state.selectedStartLevel = levelNumber + 1;
      }
      try {
        sessionStorage.setItem(SESSION_PROGRESS_KEY, String(state.completedThrough));
      } catch (error) {
        if (!(error instanceof DOMException)) throw error;
        console.error("Could not save level progress to this browser session.", error);
        progressStorageError = "Level progress could not be saved in this browser session.";
      }
    }
    updateLevelSelector();
  }

  function availableMirrorIndices() {
    if (state.currentLevel === 1) return [1];
    return currentLevelData().collectors
      ? mirrors.map((_, index) => index)
      : [0, 1, 2];
  }

  function updateLevelGuidance() {
    const isTutorial = state.currentLevel === 1;
    const isConfluence = Boolean(currentLevelData().collectors);
    extraMirrorKeys.hidden = isTutorial;
    mirrorKeyEnd.textContent = isConfluence ? "6" : "3";
    progressTitle.textContent = isConfluence ? "NETWORK" : "ENERGY";
    energyGauge.setAttribute("aria-label", isConfluence ? "Network charge progress" : "Collector energy");
    collectorHeadingElement.textContent = isConfluence ? "COLLECTORS" : "COLLECTOR";
    state.levelTimer = currentLevelData().timeLimit || null;
    timerHeadingElement.textContent = isConfluence ? "STAGE TIME" : "TIME LEFT";
    timerElement.setAttribute("aria-label", isConfluence ? "Stage time remaining" : "Time remaining");
    levelGuidanceElement.textContent = isTutorial
      ? "One mirror only. Rotate with ← → or click, then drag to aim at the moving collector."
      : isConfluence
        ? "Relay pairs 1+4, 2+5 and 3+6 feed three moving collectors. Keep all routes lit before the 38-second clock runs out."
        : "Three mirrors are unlocked. The collector switches routes each lap as the sun angle and moving obstacles shift.";
    canvas.setAttribute(
      "aria-label",
      isTutorial
        ? "First level: one mirror and one moving collector. Rotate mirror 1 to direct sunlight onto the collector."
        : isConfluence
          ? "Final level: coordinate six mirrors in three two-mirror relay paths to illuminate three moving collectors while managing pressure and a 38-second countdown."
          : "Coastal tidepool puzzle with three mirrors, alternating collector paths, moving rocks and kelp, shifting sunlight, and rising tidewater."
    );
    hintElement.textContent = isTutorial
      ? "Mirror 1 · ← → rotate · drag to aim at the collector"
      : isConfluence
        ? "Align each relay pair · keep all three collectors lit · 1–6 select"
        : "Watch the sun, moving obstacles, and collector route · 1–3 select";
  }

  function levelCollectors(level) {
    return level.collectors || [{
      pool: level.pool,
      collectorPathDuration: level.collectorPathDuration,
      collectorPaths: level.collectorPaths
    }];
  }

  function collectorPathIndex(level, elapsed, collectorIndex = 0) {
    const target = levelCollectors(level)[collectorIndex];
    return Math.floor(Math.max(0, elapsed) / target.collectorPathDuration) % target.collectorPaths.length;
  }

  function getCollectorPosition(level, elapsed, collectorIndex = 0) {
    const elapsedTime = Math.max(0, elapsed);
    const target = levelCollectors(level)[collectorIndex];
    const points = target.collectorPaths[collectorPathIndex(level, elapsedTime, collectorIndex)];
    const progress = (elapsedTime % target.collectorPathDuration) / target.collectorPathDuration * points.length;
    const segment = Math.floor(progress);
    const t = progress - segment;
    const tSquared = t * t;
    const tCubed = tSquared * t;
    const p0 = points[(segment - 1 + points.length) % points.length];
    const p1 = points[segment];
    const p2 = points[(segment + 1) % points.length];
    const p3 = points[(segment + 2) % points.length];
    const interpolate = axis => .5 * (
      2 * p1[axis] +
      (-p0[axis] + p2[axis]) * t +
      (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * tSquared +
      (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * tCubed
    );
    return { x: interpolate(0), y: interpolate(1), radius: 13 };
  }

  function obstaclePosition(obstacle) {
    const elapsed = GAME_DURATION - state.timer;
    const levelSpeed = 1 + (state.currentLevel - 1) * .14;
    const phase = elapsed / obstacle.motion.duration * levelSpeed * Math.PI * 2 + obstacle.motion.phase;
    return {
      x: obstacle.x + Math.sin(phase) * obstacle.motion.x,
      y: obstacle.y + Math.cos(phase) * obstacle.motion.y
    };
  }

  function updateTide() {
    const elapsed = GAME_DURATION - state.timer;
    const phase = elapsed / TIDE_CYCLE_DURATION * Math.PI * 2;
    state.tideLevel = (1 - Math.cos(phase)) / 2;
    state.tideRising = Math.sin(phase) >= 0;
  }

  function getTideSurfaceY() {
    return TIDE_LOW_SURFACE_Y - state.tideLevel * (TIDE_LOW_SURFACE_Y - TIDE_HIGH_SURFACE_Y);
  }

  function collectorIsSubmerged(collector) {
    return collector.y >= getTideSurfaceY();
  }

  function currentObstacles() {
    return currentLevelData().collectors
      ? ALL_BEAM_OBSTACLES
      : BEAM_OBSTACLES;
  }

  function activeMirror() {
    return mirrors[state.activeMirrorIndex];
  }

  function updateSun() {
    const elapsed = GAME_DURATION - state.timer;
    const phase = (elapsed / currentLevelData().sunSweepDuration) * Math.PI * 2 - Math.PI / 2;
    const shimmerPhase = (elapsed / SUN_SHIMMER_DURATION) * Math.PI * 2;
    const progress = (Math.sin(phase) + 1) / 2;
    sun.x = 120 + progress * (W - 240) + Math.sin(shimmerPhase) * 8;
    sun.y = 112 - Math.sin(Math.PI * progress) * 72 + (Math.cos(shimmerPhase) - 1) * 2;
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

  function smoothShape(points) {
    ctx.beginPath();
    const first = points[0];
    const last = points[points.length - 1];
    ctx.moveTo((first[0] + last[0]) / 2, (first[1] + last[1]) / 2);
    for (let i = 0; i < points.length; i++) {
      const current = points[i];
      const next = points[(i + 1) % points.length];
      ctx.quadraticCurveTo(current[0], current[1], (current[0] + next[0]) / 2, (current[1] + next[1]) / 2);
    }
    ctx.closePath();
  }

  function drawBackground() {    const sky = ctx.createLinearGradient(0, 0, 0, 390);
    sky.addColorStop(0, "#a9c9c1");
    sky.addColorStop(.56, "#d8dfc9");
    sky.addColorStop(1, "#f0d9b2");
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

  function drawCoveHorizon() {
    const distantRock = ctx.createLinearGradient(0, 178, 0, 372);
    distantRock.addColorStop(0, "#a9c5b5");
    distantRock.addColorStop(1, "#789c91");
    ctx.fillStyle = distantRock;
    smoothShape([[0, 300], [74, 277], [131, 242], [185, 251], [245, 205], [303, 227], [354, 259], [412, 276], [475, 307], [537, 323], [0, 370]]);
    ctx.fill();
    smoothShape([[1200, 301], [1137, 276], [1086, 236], [1035, 245], [978, 196], [925, 215], [874, 248], [825, 266], [779, 299], [725, 322], [665, 370], [1200, 370]]);
    ctx.fill();

    ctx.strokeStyle = "rgba(240,232,195,.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, 299);
    ctx.quadraticCurveTo(43, 288, 74, 277);
    ctx.quadraticCurveTo(109, 250, 131, 242);
    ctx.quadraticCurveTo(166, 245, 185, 251);
    ctx.quadraticCurveTo(218, 216, 245, 205);
    ctx.quadraticCurveTo(279, 209, 303, 227);
    ctx.quadraticCurveTo(333, 249, 354, 259);
    ctx.quadraticCurveTo(389, 267, 412, 276);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1196, 301);
    ctx.quadraticCurveTo(1167, 286, 1137, 276);
    ctx.quadraticCurveTo(1108, 249, 1086, 236);
    ctx.quadraticCurveTo(1057, 237, 1035, 245);
    ctx.quadraticCurveTo(1007, 208, 978, 196);
    ctx.quadraticCurveTo(950, 199, 925, 215);
    ctx.quadraticCurveTo(898, 235, 874, 248);
    ctx.quadraticCurveTo(849, 258, 825, 266);
    ctx.stroke();

    const headland = ctx.createLinearGradient(0, 264, 0, 391);
    headland.addColorStop(0, "#88a894");
    headland.addColorStop(1, "#5f897d");
    ctx.fillStyle = headland;
    smoothShape([[0, 327], [93, 303], [157, 282], [221, 294], [285, 275], [352, 289], [411, 309], [462, 340], [0, 384]]);
    ctx.fill();
    smoothShape([[1200, 326], [1117, 301], [1053, 280], [991, 294], [928, 273], [861, 290], [801, 310], [748, 342], [1200, 384]]);
    ctx.fill();

    ctx.fillStyle = "rgba(227,234,203,.22)";
    smoothShape([[0, 348], [82, 325], [145, 315], [204, 322], [264, 309], [323, 321], [379, 343], [0, 379]]);
    ctx.fill();
    smoothShape([[1200, 348], [1127, 324], [1065, 313], [1004, 322], [943, 308], [884, 320], [826, 343], [1200, 379]]);
    ctx.fill();
  }

  function drawShore() {
    const rocks = [
      [[0, 366], [44, 351], [101, 359], [133, 345], [178, 354], [217, 341], [259, 358], [276, 379], [251, 405], [194, 417], [128, 410], [71, 423], [0, 409]],
      [[383, 351], [418, 340], [458, 351], [493, 341], [535, 356], [559, 379], [549, 411], [503, 423], [451, 413], [411, 425], [380, 404]],
      [[609, 358], [655, 343], [695, 356], [738, 343], [774, 360], [794, 389], [775, 420], [727, 429], [678, 416], [631, 427], [599, 400]],
      [[880, 359], [920, 345], [963, 355], [1007, 339], [1054, 356], [1081, 385], [1063, 413], [1014, 423], [964, 413], [925, 424], [885, 403]],
      [[1080, 360], [1127, 348], [1171, 358], [1200, 352], [1200, 423], [1162, 420], [1115, 429], [1081, 405]]
    ];
    const rockColors = ["#989678", "#aaa184", "#8d9478", "#a99c79", "#8b9278"];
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
      ctx.strokeStyle = "rgba(247,237,204,.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(shape[1][0] - 3, shape[1][1] + 7);
      ctx.quadraticCurveTo(shape[1][0] + 15, shape[1][1] + 2, shape[1][0] + 36, shape[1][1] + 10);
      ctx.stroke();
    });

    ctx.fillStyle = "#c7b68d";
    smoothShape([[0, 398], [62, 405], [129, 392], [190, 406], [244, 394], [275, 405], [265, 441], [220, 458], [157, 451], [111, 470], [56, 455], [0, 461]]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,246,213,.62)";
    ctx.lineWidth = 3;
    smoothShape([[5, 398], [62, 405], [129, 392], [190, 406], [244, 394], [270, 405]]);
    ctx.stroke();
    ctx.fillStyle = "#c4b38d";
    smoothShape([[514, 401], [554, 393], [595, 408], [621, 397], [665, 412], [683, 442], [654, 461], [598, 453], [550, 468], [510, 447]]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,246,213,.55)";
    ctx.lineWidth = 3;
    smoothShape([[518, 401], [554, 393], [595, 408], [621, 397], [665, 412]]);
    ctx.stroke();
    ctx.fillStyle = "#c9b991";
    smoothShape([[773, 401], [814, 393], [859, 410], [891, 397], [932, 411], [946, 441], [916, 461], [865, 450], [819, 466], [779, 446]]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,246,213,.55)";
    ctx.lineWidth = 3;
    smoothShape([[777, 401], [814, 393], [859, 410], [891, 397], [932, 411]]);
    ctx.stroke();
    ctx.fillStyle = "#c6b58c";
    smoothShape([[1057, 404], [1100, 392], [1143, 408], [1190, 398], [1200, 415], [1200, 460], [1154, 456], [1107, 468], [1063, 448]]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,246,213,.55)";
    ctx.lineWidth = 3;
    smoothShape([[1062, 404], [1100, 392], [1143, 408], [1190, 398]]);
    ctx.stroke();

    ctx.fillStyle = "rgba(245,231,195,.44)";
    smoothShape([[288, 396], [331, 390], [366, 401], [405, 391], [431, 404], [422, 418], [385, 414], [343, 422], [304, 413]]);
    ctx.fill();
    ctx.fillStyle = "rgba(225,213,177,.56)";
    smoothShape([[692, 406], [716, 400], [742, 406], [755, 420], [741, 428], [710, 421]]);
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

  function drawTidewater() {
    const surfaceY = getTideSurfaceY();
    const wavePhase = state.time * 1.15;
    const waveHeight = 3 + state.tideLevel * 2;
    const coastline = [[0, 357], [146, 337], [268, 352], [382, 330], [517, 354], [635, 333], [756, 353], [875, 331], [1008, 356], [1112, 338], [1200, 348]];

    ctx.beginPath();
    ctx.moveTo(coastline[0][0], coastline[0][1]);
    for (let i = 1; i < coastline.length; i++) ctx.lineTo(coastline[i][0], coastline[i][1]);
    for (let x = W; x >= 0; x -= 24) {
      const y = surfaceY + Math.sin(x * .018 - wavePhase) * waveHeight;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const exposedBed = ctx.createLinearGradient(0, 340, 0, surfaceY);
    exposedBed.addColorStop(0, "rgba(190,178,143,.62)");
    exposedBed.addColorStop(1, "rgba(204,187,145,.76)");
    ctx.fillStyle = exposedBed;
    ctx.fill();

    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = surfaceY + Math.sin(x * .018 - wavePhase) * waveHeight;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    const water = ctx.createLinearGradient(0, surfaceY, 0, H);
    water.addColorStop(0, "#75a99a");
    water.addColorStop(.24, "#53877f");
    water.addColorStop(1, "#376b6c");
    ctx.fillStyle = water;
    ctx.fill();

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(235,245,218,.72)";
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = surfaceY + Math.sin(x * .018 - wavePhase) * waveHeight;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(224,241,216,.2)";
    for (let row = 1; row <= 2; row++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const y = surfaceY + row * 22 + Math.sin(x * .014 - wavePhase * (row + 1)) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSurfDetails() {
    const shimmer = .5 + Math.sin(state.time * 1.3) * .5;
    for (let i = 0; i < 13; i++) {
      const x = 70 + ((i * 43) % 310) + Math.sin(state.time * .45 + i) * 5;
      const y = 380 + i * 19;
      const length = 12 + (i % 4) * 7;
      ctx.strokeStyle = `rgba(255,224,166,${.12 + shimmer * .12})`;
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + length * .5, y - 2, x + length, y + 1);
      ctx.stroke();
    }

    ctx.strokeStyle = `rgba(233,246,224,${.36 + shimmer * .12})`;
    ctx.lineWidth = 2;
    [
      [[279, 446], [294, 441], [308, 446], [319, 443]],
      [[463, 460], [479, 454], [495, 458], [509, 453]],
      [[681, 461], [698, 455], [713, 460], [728, 456]],
      [[946, 458], [961, 451], [977, 455], [991, 451]],
      [[1080, 466], [1095, 460], [1110, 464], [1124, 459]]
    ].forEach(points => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      ctx.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
      ctx.quadraticCurveTo(points[3][0], points[3][1], points[3][0] + 8, points[3][1] + 2);
      ctx.stroke();
    });
  }

  function drawTidepool(pool, energy = 0) {
    const pulse = .5 + Math.sin(state.time * 2.2) * .5;
    const r = pool.radius;
    ctx.save();
    ctx.translate(pool.x, pool.y);
    ctx.fillStyle = "rgba(37,81,75,.22)";
    ctx.beginPath();
    ctx.ellipse(0, 7, r * 1.55, r * .88, -.12, 0, Math.PI * 2);
    ctx.fill();
    const water = ctx.createRadialGradient(-r * .35, -r * .25, 2, 0, 0, r * 1.35);
    water.addColorStop(0, energy > 0 ? "#c8dfbc" : pool.color);
    water.addColorStop(.48, "#83b8a8");
    water.addColorStop(1, "#4e8178");
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.48, r * .76, -.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(66,104,89,.35)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.52, r * .79, -.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(244,231,190,.94)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.52, r * .79, -.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(225,246,218,${.28 + pulse * .18})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-3, -2, r * .8, r * .37, -.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(240,221,167,.72)";
    [[-r * .55, r * .16, 3], [r * .48, -r * .18, 2.5], [r * .08, r * .3, 2]].forEach(([x, y, size]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * .62, -.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = `rgba(241,246,215,${.38 + pulse * .24})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(r * .22, -r * .12, r * .38, r * .14, -.12, .2, 2.6);
    ctx.stroke();
    ctx.restore();

    const glimmer = Math.min(1, energy / ENERGY_CAPACITY);
    if (glimmer > 0) {
      const halo = ctx.createRadialGradient(pool.x, pool.y, 2, pool.x, pool.y, 62 + pulse * 8);
      halo.addColorStop(0, `rgba(255,225,158,${.1 + glimmer * .3})`);
      halo.addColorStop(1, "rgba(255,225,158,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(pool.x - 75, pool.y - 75, 150, 150);
    }
    if (energy > ENERGY_CAPACITY * .75) {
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

  function getReflectedDirection(mirrorIndex, incomingDirection) {
    const mirror = mirrors[mirrorIndex];
    const normalX = -Math.sin(mirror.angle);
    const normalY = Math.cos(mirror.angle);
    const incidence = incomingDirection.x * normalX + incomingDirection.y * normalY;
    return {
      x: incomingDirection.x - 2 * incidence * normalX,
      y: incomingDirection.y - 2 * incidence * normalY
    };
  }

  function firstCircleHitOnSegment(start, end, circle, padding = 0) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    if (length === 0) return null;

    const directionX = dx / length;
    const directionY = dy / length;
    const offsetX = circle.x - start.x;
    const offsetY = circle.y - start.y;
    const projectedDistance = offsetX * directionX + offsetY * directionY;
    const perpendicularDistanceSquared = Math.max(
      0,
      offsetX * offsetX + offsetY * offsetY - projectedDistance * projectedDistance
    );
    const collisionRadius = circle.radius + padding;
    if (perpendicularDistanceSquared > collisionRadius * collisionRadius) return null;

    const halfChord = Math.sqrt(collisionRadius * collisionRadius - perpendicularDistanceSquared);
    const entryDistance = projectedDistance - halfChord;
    const exitDistance = projectedDistance + halfChord;
    if (exitDistance < 0 || entryDistance > length) return null;

    const distance = Math.max(0, entryDistance);
    return {
      x: start.x + directionX * distance,
      y: start.y + directionY * distance,
      distance
    };
  }

  function firstObstacleHit(start, end, obstacles = currentObstacles()) {
    let nearestHit = null;
    obstacles.forEach(obstacle => {
      const position = obstaclePosition(obstacle);
      const hit = firstCircleHitOnSegment(start, end, { ...position, radius: obstacle.radius }, BEAM_COLLISION_PADDING);
      if (hit && (!nearestHit || hit.distance < nearestHit.distance)) {
        nearestHit = { ...hit, obstacle };
      }
    });
    return nearestHit;
  }

  function getBeamCollision(collector, mirrorRoute) {
    const firstMirror = mirrors[mirrorRoute[0]];
    const firstMirrorPoint = { x: firstMirror.x, y: firstMirror.y };
    const obstacles = currentObstacles();
    const incomingLength = Math.hypot(firstMirror.x - sun.x, firstMirror.y - sun.y);
    let incomingDirection = {
      x: (firstMirror.x - sun.x) / incomingLength,
      y: (firstMirror.y - sun.y) / incomingLength
    };
    const segments = [{ start: sun, end: firstMirrorPoint }];
    const incomingBlocker = firstObstacleHit(sun, firstMirrorPoint, obstacles);
    if (incomingBlocker) {
      segments[0].end = incomingBlocker;
      return {
        illuminated: false,
        obstructed: true,
        submerged: collectorIsSubmerged(collector),
        incomingBlocker,
        reflectedBlocker: null,
        segments
      };
    }

    let reflectedBlocker = null;
    let reachedCollector = false;
    for (let index = 0; index < mirrorRoute.length; index++) {
      const mirrorIndex = mirrorRoute[index];
      const mirror = mirrors[mirrorIndex];
      const origin = { x: mirror.x, y: mirror.y };
      const outgoingDirection = getReflectedDirection(mirrorIndex, incomingDirection);
      const rayEnd = rayToBoundary(origin, outgoingDirection);
      const nextMirror = mirrorRoute[index + 1] === undefined
        ? null
        : mirrors[mirrorRoute[index + 1]];
      const target = nextMirror
        ? { x: nextMirror.x, y: nextMirror.y, radius: 16 }
        : collector;
      const targetHit = firstCircleHitOnSegment(
        origin,
        rayEnd,
        target,
        nextMirror ? 0 : BEAM_COLLISION_PADDING
      );
      const obstacleHit = firstObstacleHit(origin, rayEnd, obstacles);
      const isObstructed = obstacleHit && (!targetHit || obstacleHit.distance < targetHit.distance);
      const segmentEnd = isObstructed ? obstacleHit : targetHit || rayEnd;
      segments.push({ start: origin, end: segmentEnd });

      if (isObstructed) {
        reflectedBlocker = obstacleHit;
        break;
      }
      if (!targetHit) break;
      if (nextMirror) incomingDirection = outgoingDirection;
      else reachedCollector = true;
    }

    const submerged = collectorIsSubmerged(collector);
    const illuminated = Boolean(reachedCollector && !submerged && !reflectedBlocker);
    return {
      illuminated,
      obstructed: Boolean(reflectedBlocker),
      submerged,
      incomingBlocker: null,
      reflectedBlocker,
      segments
    };
  }

  function rayToBoundary(origin, direction) {
    const distances = [];
    if (direction.x > 0) distances.push((W - origin.x) / direction.x);
    else if (direction.x < 0) distances.push(-origin.x / direction.x);
    if (direction.y > 0) distances.push((H - origin.y) / direction.y);
    else if (direction.y < 0) distances.push(-origin.y / direction.y);
    const distance = Math.min(...distances.filter(value => value >= 0));
    return {
      x: origin.x + direction.x * distance,
      y: origin.y + direction.y * distance
    };
  }

  function drawBeamSegment(start, end, startWidth, endWidth, opacity) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const perpendicularX = -dy / length;
    const perpendicularY = dx / length;
    const points = [
      [start.x + perpendicularX * startWidth / 2, start.y + perpendicularY * startWidth / 2],
      [end.x + perpendicularX * endWidth / 2, end.y + perpendicularY * endWidth / 2],
      [end.x - perpendicularX * endWidth / 2, end.y - perpendicularY * endWidth / 2],
      [start.x - perpendicularX * startWidth / 2, start.y - perpendicularY * startWidth / 2]
    ];
    const gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
    gradient.addColorStop(0, `rgba(255,247,205,${opacity * .45})`);
    gradient.addColorStop(.42, `rgba(255,230,157,${opacity})`);
    gradient.addColorStop(1, `rgba(255,242,196,${opacity * .72})`);
    ctx.fillStyle = gradient;
    path(points);
    ctx.fill();
  }

  function drawBeam(collision, collector, mirrorRoute) {
    const brightness = collision.illuminated ? .72 : .48;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    collision.segments.forEach((segment, index) => {
      drawBeamSegment(
        segment.start,
        segment.end,
        index === 0 ? 5 : 10,
        index === 0 ? 11 : 14,
        index === 0 ? brightness * .75 : brightness
      );
    });
    ctx.restore();

    ctx.save();
    ctx.setLineDash([5, 8]);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = collision.illuminated ? "rgba(255,248,207,.92)" : "rgba(255,246,215,.62)";
    ctx.beginPath();
    collision.segments.forEach(segment => {
      ctx.moveTo(segment.start.x, segment.start.y);
      ctx.lineTo(segment.end.x, segment.end.y);
    });
    ctx.stroke();
    ctx.restore();

    mirrorRoute.forEach(mirrorIndex => {
      const mirror = mirrors[mirrorIndex];
      const reflectionGlow = ctx.createRadialGradient(mirror.x, mirror.y, 1, mirror.x, mirror.y, 22);
      reflectionGlow.addColorStop(0, `rgba(255,248,204,${collision.illuminated ? .8 : .48})`);
      reflectionGlow.addColorStop(1, "rgba(255,225,158,0)");
      ctx.fillStyle = reflectionGlow;
      ctx.fillRect(mirror.x - 24, mirror.y - 24, 48, 48);
    });

    if (collision.illuminated) {
      const flare = ctx.createRadialGradient(collector.x, collector.y, 1, collector.x, collector.y, 36);
      flare.addColorStop(0, "rgba(255,242,183,.55)");
      flare.addColorStop(1, "rgba(255,242,183,0)");
      ctx.fillStyle = flare;
      ctx.fillRect(collector.x - 40, collector.y - 40, 80, 80);
    }
  }

  function drawObstacle(obstacle, hit) {
    const { x, y } = obstaclePosition(obstacle);
    const scale = obstacle.radius / 19;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (obstacle.type === "kelp") {
      ctx.fillStyle = "rgba(36,65,58,.17)";
      ctx.beginPath();
      ctx.ellipse(0, 7, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hit ? "rgba(255,218,146,.92)" : "#587f68";
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        const sway = Math.sin(state.time * .8 + i) * 4;
        ctx.beginPath();
        ctx.moveTo(i * 4, 5);
        ctx.quadraticCurveTo(i * 5 + sway, -12, i * 4 + sway, -31 - Math.abs(i) * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i * 4 + sway, -20);
        ctx.quadraticCurveTo(i * 10 + sway, -24, i * 9 + sway, -29);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    ctx.fillStyle = "rgba(36,65,58,.16)";
    ctx.beginPath();
    ctx.ellipse(2, 9, 23, 7, -.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#818c78";
    smoothShape([
      [-22, 5], [-19, -5], [-10, -13],
      [1, -12], [12, -8], [20, 1],
      [16, 9], [4, 13], [-13, 11]
    ]);
    ctx.fill();
    ctx.strokeStyle = hit ? "rgba(255,218,146,.92)" : "rgba(65,91,76,.45)";
    ctx.lineWidth = hit ? 2 : 1.5;
    ctx.stroke();

    ctx.strokeStyle = "rgba(233,225,189,.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, -4);
    ctx.quadraticCurveTo(-4, -11, 5, -7);
    ctx.stroke();
    ctx.restore();
  }

  function drawCollectorPath(points, active) {
    ctx.save();
    ctx.setLineDash(active ? [4, 5] : [2, 8]);
    ctx.strokeStyle = active ? "rgba(255,242,197,.68)" : "rgba(255,242,197,.24)";
    ctx.lineWidth = active ? 1.7 : 1.1;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? "rgba(255,242,197,.68)" : "rgba(255,242,197,.24)";
    points.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawEnergyCollector(collector, illuminated, submerged) {
    const pulse = .5 + Math.sin(state.time * 2.6) * .5;
    const glowRadius = submerged ? 25 : illuminated ? 38 + pulse * 5 : 28;
    const glowOpacity = submerged ? .12 : illuminated ? .28 + pulse * .16 : .08 + pulse * .04;
    const glow = ctx.createRadialGradient(collector.x, collector.y, 1, collector.x, collector.y, glowRadius);
    glow.addColorStop(0, submerged ? `rgba(129,207,207,${glowOpacity})` : `rgba(255,226,151,${glowOpacity})`);
    glow.addColorStop(1, "rgba(129,207,207,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(collector.x - glowRadius, collector.y - glowRadius, glowRadius * 2, glowRadius * 2);

    ctx.strokeStyle = submerged
      ? "rgba(169,220,218,.56)"
      : `rgba(255,242,193,${illuminated ? .92 : .58})`;
    ctx.lineWidth = illuminated ? 2 : 1.25;
    ctx.beginPath();
    ctx.arc(collector.x, collector.y, collector.radius, 0, Math.PI * 2);
    ctx.stroke();

    const core = ctx.createRadialGradient(collector.x - 3, collector.y - 4, 1, collector.x, collector.y, 9);
    core.addColorStop(0, submerged ? "#d9f0e9" : illuminated ? "#fffbe2" : "#f7e5b6");
    core.addColorStop(.55, submerged ? "#83c7c1" : illuminated ? "#ffd874" : "#dcb96f");
    core.addColorStop(1, submerged ? "#477f7d" : illuminated ? "#e59d46" : "#9c9979");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(collector.x, collector.y, 7, 0, Math.PI * 2);
    ctx.fill();

    if (submerged) {
      ctx.strokeStyle = "rgba(207,239,226,.66)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(collector.x - 12, collector.y - 2);
      ctx.quadraticCurveTo(collector.x - 6, collector.y - 5, collector.x, collector.y - 2);
      ctx.quadraticCurveTo(collector.x + 6, collector.y + 1, collector.x + 12, collector.y - 2);
      ctx.stroke();
    }
  }

  function drawMirror(mirror, index) {
    const selected = index === state.activeMirrorIndex;
    if (selected) {
      ctx.strokeStyle = "rgba(255,230,173,.76)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mirror.x, mirror.y, 47, 0, Math.PI * 2);
      ctx.stroke();
    }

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

    ctx.fillStyle = selected ? "#f4d38b" : "#b9b99a";
    ctx.beginPath();
    ctx.arc(mirror.x, mirror.y, selected ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.fillStyle = selected ? "#f4d38b" : "rgba(248,246,225,.88)";
    ctx.beginPath();
    ctx.arc(mirror.x, mirror.y - 42, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#365a50";
    ctx.font = '10px "DM Mono", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.beginPath();
    ctx.fillText(String(availableMirrorIndices().indexOf(index) + 1), mirror.x, mirror.y - 42);
    ctx.restore();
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

  function cacheStaticArtwork() {
    const mainContext = ctx;
    try {
      ctx = coveBackdropContext;
      drawCoveHorizon();
      drawShore();
      ctx = detailsBackdropContext;
      drawDetails();
    } finally {
      ctx = mainContext;
    }
  }

  function draw(frameBeamStates = null) {
    ctx.clearRect(0, 0, W, H);
    drawBackground();
    ctx.drawImage(coveBackdrop, 0, 0);
    drawTidewater();
    drawSurfDetails();
    const level = currentLevelData();
    const targets = levelCollectors(level);
    visiblePools.forEach(pool => {
      const targetIndex = targets.findIndex(target =>
        target.pool.x === pool.x && target.pool.y === pool.y
      );
      drawTidepool(pool, targetIndex === -1 ? 0 : state.collectorEnergies[targetIndex]);
    });
    ctx.drawImage(detailsBackdrop, 0, 0);
    const elapsed = GAME_DURATION - state.timer - state.objectiveStartedAt;
    const paths = targets.map((target, index) => {
      const activePath = collectorPathIndex(level, elapsed, index);
      target.collectorPaths.forEach((points, pathIndex) =>
        drawCollectorPath(points, pathIndex === activePath)
      );
      return {
        collector: getCollectorPosition(level, elapsed, index),
        mirrorRoute: target.mirrorRoute || [state.activeMirrorIndex]
      };
    });
    const beamStates = frameBeamStates || paths.map(({ collector, mirrorRoute }) => ({
      collector,
      mirrorRoute,
      collision: getBeamCollision(collector, mirrorRoute)
    }));
    beamStates.forEach(({ collector, mirrorRoute, collision }) =>
      drawBeam(collision, collector, mirrorRoute)
    );
    const hitObstacles = new Set();
    beamStates.forEach(({ collision }) => {
      if (collision.incomingBlocker) hitObstacles.add(collision.incomingBlocker.obstacle);
      if (collision.reflectedBlocker) hitObstacles.add(collision.reflectedBlocker.obstacle);
    });
    currentObstacles().forEach(obstacle => drawObstacle(obstacle, hitObstacles.has(obstacle)));
    beamStates.forEach(({ collector, collision }, index) => {
      drawEnergyCollector(collector, collision.illuminated, collision.submerged);
      if (targets.length > 1) {
        ctx.fillStyle = "rgba(255,248,221,.94)";
        ctx.font = '10px "DM Mono", Consolas, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(index + 1), collector.x, collector.y + 25);
      }
    });
    availableMirrorIndices().forEach(index => drawMirror(mirrors[index], index));
  }

  function canvasPointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * W / rect.width,
      y: (event.clientY - rect.top) * H / rect.height
    };
  }

  function mirrorAtPoint(point) {
    let nearestIndex = -1;
    let nearestDistance = MIRROR_INTERACTION_RADIUS;
    availableMirrorIndices().forEach(index => {
      const mirror = mirrors[index];
      const distance = Math.hypot(point.x - mirror.x, point.y - mirror.y);
      if (distance <= MIRROR_INTERACTION_RADIUS && distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    return nearestIndex;
  }

  function setAngleFromPoint(point) {
    const mirror = activeMirror();
    const angle = Math.atan2(point.y - mirror.y, point.x - mirror.x);
    mirror.angle = Math.max(-2.7, Math.min(2.6, angle));
  }

  function setAngleFromPointer(event) {
    setAngleFromPoint(canvasPointFromEvent(event));
  }

  function selectMirror(index) {
    state.activeMirrorIndex = index;
    const mirrorNumber = availableMirrorIndices().indexOf(index) + 1;
    hintElement.textContent = state.currentLevel === 1
      ? "Mirror 1 selected · rotate with ← → · drag to aim at the collector"
      : currentLevelData().collectors
        ? `Mirror ${mirrorNumber} selected · align its relay pair`
        : `Mirror ${mirrorNumber} selected · click or drag to aim`;
    draw();
  }

  function changeAngle(amount) {
    const mirror = activeMirror();
    mirror.angle = Math.max(-2.7, Math.min(2.6, mirror.angle + amount));
    playSoundEffect("mirror");
  }

  function updateHud() {
    const percent = Math.min(100, Math.floor(state.energy / ENERGY_CAPACITY * 100));
    progressFill.style.width = `${percent}%`;
    progressValue.textContent = `${percent}%`;
    energyGauge.setAttribute("aria-valuenow", String(percent));
    const pressure = Math.round(state.pressure);
    const pressureZone = pressure >= PRESSURE_CRITICAL_THRESHOLD
      ? "critical"
      : pressure >= PRESSURE_WARNING_THRESHOLD ? "warning" : "safe";
    pressureCard.dataset.zone = pressureZone;
    pressureValue.textContent = `${pressureZone.toUpperCase()} · ${pressure}%`;
    pressureGauge.setAttribute("aria-valuenow", String(pressure));
    pressureGauge.setAttribute("aria-valuetext", `${pressureZone}, ${pressure}%`);
    pressureMarker.style.left = `${pressure}%`;
    const tidePercent = Math.round(state.tideLevel * 100);
    const tideState = tidePercent <= 8
      ? "low"
      : tidePercent >= 92 ? "high" : state.tideRising ? "rising" : "ebbing";
    const tideLabels = {
      low: "LOW TIDE",
      rising: "RISING TIDE",
      high: "HIGH TIDE",
      ebbing: "EBBING TIDE"
    };
    tideNote.dataset.tideState = tideState;
    tideStatusElement.textContent = tideLabels[tideState];
    tideReadout.textContent = `${tidePercent}%`;
    const mirror = activeMirror();
    const sunAngle = Math.round(Math.atan2(mirror.y - sun.y, mirror.x - sun.x) * 180 / Math.PI);
    sunAngleReadout.textContent = `SUN ${sunAngle}°`;
    scoreElement.textContent = Math.floor(state.score).toLocaleString();
    currentLevelElement.textContent = String(state.currentLevel).padStart(2, "0");
    if (!state.gameOver) poolNameElement.textContent = currentLevelData().name;
    const remainingTime = state.levelTimer === null ? state.timer : Math.min(state.timer, state.levelTimer);
    const remaining = Math.max(0, Math.ceil(remainingTime));
    const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
    const seconds = String(remaining % 60).padStart(2, "0");
    const timerText = `${minutes}:${seconds}`;
    if (timerElement.textContent !== timerText) timerElement.textContent = timerText;
    timerCard.dataset.urgent = String(remaining <= 15);
    collectorStatusElement.dataset.status = state.collectorStatus;
    if (currentLevelData().collectors) {
      collectorStatusLabel.textContent = `${state.litCollectors}/${state.collectorEnergies.length} LIT`;
    } else {
      collectorStatusLabel.textContent = COLLECTOR_LABELS[state.collectorStatus];
    }
  }

  function setCompletionContent(resultType) {
    const relayExpired = resultType === "game-over" && state.levelTimer === 0;
    completion.dataset.result = resultType;
    completionIcon.textContent = resultType === "victory" ? "✳" : resultType === "game-over" ? "☼" : "✦";
    completionEyebrow.textContent = resultType === "victory"
      ? "EVERY COVE IS GLOWING"
      : resultType === "game-over"
        ? relayExpired ? "THE RELAY WINDOW CLOSED" : "THE SUN HAS SET"
        : "LEVEL COMPLETE";
    completionTitle.textContent = resultType === "victory"
      ? "A brilliant victory!"
      : resultType === "game-over"
        ? "Game over."
        : `${currentLevelData().name} complete!`;
    completionMessage.textContent = resultType === "victory"
      ? `You brought light to all ${LEVELS.length} levels. What a beautiful journey.`
      : resultType === "game-over"
        ? relayExpired
          ? `The collectors fell dark before the ${currentLevelData().timeLimit}-second relay window ended.`
          : "Time ran out before the collectors could be charged. Try another route."
        : `The next level is unlocked. Continue your journey or replay ${currentLevelData().name}.`;
    completionScore.textContent = Math.floor(state.score).toLocaleString();
    completedLevels.textContent = `${state.completedThrough} / ${LEVELS.length}`;
    continueLevelButton.hidden = resultType !== "level-completed";
    replayLevelButton.hidden = resultType === "victory";
    replayCampaignButton.hidden = resultType === "level-completed";
    completionMainMenuButton.textContent = resultType === "victory" ? "Choose Level" : "Main Menu";
  }

  function showCompletion(resultType) {
    state.resultType = resultType;
    setCompletionContent(resultType);
    if (!completion.open) completion.showModal();
    const primaryButton = resultType === "level-completed"
      ? continueLevelButton
      : resultType === "victory" ? replayCampaignButton : replayLevelButton;
    primaryButton.focus();
  }

  function finishLevel() {
    state.gameOver = true;
    state.collectorStatus = "complete";
    updateHud();
    draw();
    showCompletion("level-completed");
  }

  function finishGame(won) {
    state.gameOver = true;
    state.collectorStatus = won ? "complete" : "time-expired";
    updateHud();
    draw();
    showCompletion(won ? "victory" : "game-over");
  }

  function continueToNextLevel() {
    if (state.resultType !== "level-completed" || state.currentLevel >= LEVELS.length) return;
    if (completion.open) completion.close();
    state.currentLevel++;
    state.objectiveStartedAt = GAME_DURATION - state.timer;
    state.collectorEnergies = Array(levelCollectors(currentLevelData()).length).fill(0);
    state.energy = 0;
    state.litCollectors = 0;
    if (currentLevelData().pressureLimit) state.pressure = 0;
    state.collectorStatus = "searching";
    state.gameOver = false;
    state.resultType = null;
    updateLevelGuidance();
    poolNameElement.textContent = currentLevelData().name;
    hintElement.textContent = currentLevelData().collectors
      ? "Align all three relay pairs · keep every collector lit"
      : "Watch the sun, moving obstacles, and collector route · 1–3 select";
    updateHud();
    draw();
    canvas.focus();
  }

  function tick(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    const dt = Math.min((timestamp - state.lastTime) / 1000, .05);
    state.lastTime = timestamp;
    let frameBeamStates = null;
    if (state.started && !state.gameOver && !state.isPaused) {
      state.time += dt;
      const previousTimer = state.timer;
      const previousLevelTimer = state.levelTimer;
      state.timer = Math.max(0, state.timer - dt);
      if (state.levelTimer !== null) state.levelTimer = Math.max(0, state.levelTimer - dt);
      if (
        (previousTimer > 15 && state.timer <= 15) ||
        (previousLevelTimer !== null && previousLevelTimer > 15 && state.levelTimer <= 15)
      ) {
        playSoundEffect("warning");
      }
      updateSun();
      updateTide();
      if (state.timer === 0 || state.levelTimer === 0) {
        finishGame(false);
      } else {
        const level = currentLevelData();
        const targets = levelCollectors(level);
        const elapsed = GAME_DURATION - state.timer - state.objectiveStartedAt;
        frameBeamStates = targets.map((target, index) => {
          const collector = getCollectorPosition(level, elapsed, index);
          const mirrorRoute = target.mirrorRoute || [state.activeMirrorIndex];
          return {
            collector,
            mirrorRoute,
            collision: getBeamCollision(collector, mirrorRoute)
          };
        });
        const illuminatedCount = frameBeamStates.filter(({ collision }) => collision.illuminated).length;
        const previousLitCollectors = state.litCollectors;
        state.litCollectors = illuminatedCount;
        if (illuminatedCount > previousLitCollectors) playSoundEffect("collector");
        const allIlluminated = illuminatedCount === targets.length;
        const obstructedCount = frameBeamStates.filter(({ collision }) => collision.obstructed).length;
        const obstructed = obstructedCount > 0;
        const previousPressure = state.pressure;
        if (level.pressureLimit && obstructed) {
          state.pressure = Math.min(100, state.pressure + dt * PRESSURE_BUILD_RATE * obstructedCount / targets.length);
        } else if (obstructed) {
          state.pressure = Math.min(100, state.pressure + dt * PRESSURE_BUILD_RATE);
        } else {
          const reliefRate = allIlluminated
            ? PRESSURE_CHARGE_RELIEF_RATE
            : PRESSURE_RELIEF_RATE;
          state.pressure = Math.max(0, state.pressure - dt * reliefRate);
        }
        if (previousPressure < PRESSURE_WARNING_THRESHOLD && state.pressure >= PRESSURE_WARNING_THRESHOLD) {
          playSoundEffect("warning");
        }
        if (previousPressure < PRESSURE_CRITICAL_THRESHOLD && state.pressure >= PRESSURE_CRITICAL_THRESHOLD) {
          playSoundEffect("critical");
        }
        const criticalPressure = level.pressureLimit && state.pressure >= PRESSURE_CRITICAL_THRESHOLD;
        const chargeMultiplier = criticalPressure
          ? .45
          : level.pressureLimit && state.pressure >= PRESSURE_WARNING_THRESHOLD ? .75 : 1;
        const energyDrainRate = criticalPressure ? .7 : .34;
        state.collectorEnergies = state.collectorEnergies.map((energy, index) =>
          frameBeamStates[index].collision.illuminated
            ? Math.min(ENERGY_CAPACITY, energy + dt * state.sunlight * chargeMultiplier)
            : Math.max(0, energy - dt * energyDrainRate)
        );
        state.energy = state.collectorEnergies.reduce((total, energy) => total + energy, 0) / targets.length;
        if (illuminatedCount > 0) {
          state.collectorStatus = "collecting";
          state.score += dt * POINTS_PER_ILLUMINATED_SECOND * illuminatedCount;
          if (state.collectorEnergies.every(energy => energy >= ENERGY_CAPACITY)) {
            const objectiveElapsed = GAME_DURATION - state.timer - state.objectiveStartedAt;
            const efficiencyBonus = Math.max(
              0,
              Math.floor((EFFICIENCY_BONUS_WINDOW_SECONDS - objectiveElapsed) * EFFICIENCY_POINTS_PER_SECOND)
            );
            state.score += OBJECTIVE_COMPLETION_BONUS + LEVEL_COMPLETION_BONUS + efficiencyBonus;
            recordLevelCompletion(state.currentLevel);
            const scoreFeedback = [
              `+${OBJECTIVE_COMPLETION_BONUS} OBJECTIVE`,
              `+${LEVEL_COMPLETION_BONUS} LEVEL`
            ];
            if (efficiencyBonus > 0) scoreFeedback.push(`+${efficiencyBonus} EFFICIENCY`);
            if (state.currentLevel === LEVELS.length) {
              state.score += GAME_COMPLETION_BONUS;
              scoreFeedback.push(`+${GAME_COMPLETION_BONUS} ALL LEVELS`);
              hintElement.textContent = scoreFeedback.join(" · ");
              finishGame(true);
            } else {
              finishLevel();
            }
          }
        } else {
          state.collectorStatus = frameBeamStates.every(({ collision }) => collision.submerged)
            ? "submerged"
            : obstructed ? "blocked" : "searching";
        }
      }
    }
    if (!state.isPaused && !state.gameOver && !gameShell.hidden) {
      updateHud();
      draw(frameBeamStates);
    }
    requestAnimationFrame(tick);
  }

  function resetGame(startLevel = state.selectedStartLevel) {
    if (completion.open) completion.close();
    if (pauseDialog.open) pauseDialog.close();
    gameShell.classList.remove("is-paused");
    state.started = true;
    state.currentLevel = Math.min(
      Math.max(1, startLevel),
      Math.min(LEVELS.length, state.completedThrough + 1)
    );
    state.score = 0;
    state.objectiveStartedAt = 0;
    state.timer = GAME_DURATION;
    state.energy = 0;
    state.collectorEnergies = Array(levelCollectors(currentLevelData()).length).fill(0);
    state.litCollectors = 0;
    state.pressure = 0;
    state.tideLevel = 0;
    state.tideRising = true;
    state.sunlight = 1;
    state.gameOver = false;
    state.resultType = null;
    state.isPaused = false;
    state.collectorStatus = "searching";
    mirrors.forEach(mirror => { mirror.angle = -0.75; });
    state.activeMirrorIndex = 1;
    state.pointerDown = false;
    state.pointerStart = null;
    updateSun();
    updateTide();
    updateLevelGuidance();
    poolNameElement.textContent = currentLevelData().name;
    updateHud();
    canvas.focus();
  }

  function beginGame() {
    state.started = true;
    state.collectorStatus = "searching";
    updateLevelGuidance();
    updateSun();
    updateTide();
    instructionsDialog.close();
    titleScreen.hidden = true;
    gameShell.hidden = false;
    resize();
    canvas.focus();
  }

  function startSelectedGame() {
    resetGame(state.selectedStartLevel);
    beginGame();
  }

  function returnToLevelSelect() {
    if (completion.open) completion.close();
    if (pauseDialog.open) pauseDialog.close();
    state.started = false;
    state.gameOver = false;
    state.resultType = null;
    state.isPaused = false;
    state.pointerDown = false;
    state.pointerStart = null;
    gameShell.classList.remove("is-paused");
    gameShell.hidden = true;
    titleScreen.hidden = false;
    levelSelect.open = true;
    updateLevelSelector();
    document.getElementById("start-game").focus();
  }

  function pauseGame() {
    if (!state.started || state.gameOver || state.isPaused) return;
    state.isPaused = true;
    state.pointerDown = false;
    state.pointerStart = null;
    gameShell.classList.add("is-paused");
    pauseDialog.showModal();
    resumeButton.focus();
  }

  function resumeGame() {
    if (!state.started || state.gameOver || !state.isPaused) return;
    state.isPaused = false;
    gameShell.classList.remove("is-paused");
    state.lastTime = performance.now();
    pauseDialog.close();
    canvas.focus();
  }

  function restartGame() {
    resetGame(state.currentLevel);
    beginGame();
  }

  function updateAudioControls() {
    musicButton.setAttribute("aria-pressed", String(state.musicOn));
    musicButton.setAttribute("aria-label", state.musicOn ? "Mute background music" : "Unmute background music");
    musicButton.querySelector(".audio-label").textContent = state.musicOn ? "MUSIC ON" : "MUSIC OFF";
    effectsButton.setAttribute("aria-pressed", String(state.effectsOn));
    effectsButton.setAttribute("aria-label", state.effectsOn ? "Mute sound effects" : "Unmute sound effects");
    effectsButton.querySelector(".audio-label").textContent = state.effectsOn ? "SFX ON" : "SFX OFF";
  }

  function ensureAudio() {
    if (state.audio) {
      if (state.audio.context.state === "suspended") {
        state.audio.context.resume().catch(error => {
          hintElement.textContent = "Audio playback could not be resumed in this browser.";
          console.error("Could not resume the audio context.", error);
        });
      }
      return true;
    }

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      hintElement.textContent = "Audio is not available in this browser.";
      musicButton.disabled = true;
      effectsButton.disabled = true;
      return false;
    }

    const context = new AudioContext();
    const musicGain = context.createGain();
    const effectsGain = context.createGain();
    musicGain.gain.value = state.musicOn ? .32 : 0;
    effectsGain.gain.value = state.effectsOn ? .55 : 0;
    musicGain.connect(context.destination);
    effectsGain.connect(context.destination);
    state.audio = { context, musicGain, effectsGain, musicTimer: null, musicStep: 0 };
    if (context.state === "suspended") {
      context.resume().catch(error => {
        hintElement.textContent = "Audio playback could not be resumed in this browser.";
        console.error("Could not resume the audio context.", error);
      });
    }
    if (state.musicOn) startMusicLoop();
    return true;
  }

  function playTone(frequency, duration, channel, delay = 0, waveform = "sine", endFrequency = frequency, volume = .1) {
    if (!state.audio || (channel === "music" ? !state.musicOn : !state.effectsOn)) return;
    const context = state.audio.context;
    const output = channel === "music" ? state.audio.musicGain : state.audio.effectsGain;
    const start = context.currentTime + delay;
    const end = start + duration;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== frequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), end);
    }
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .025);
    envelope.gain.exponentialRampToValueAtTime(.0001, end);
    oscillator.connect(envelope);
    envelope.connect(output);
    oscillator.start(start);
    oscillator.stop(end + .03);
  }

  function playMusicStep() {
    if (!state.audio || !state.musicOn) return;
    const progressions = [
      { bass: 130.81, notes: [261.63, 329.63, 392, 329.63] },
      { bass: 110, notes: [220, 261.63, 329.63, 261.63] },
      { bass: 87.31, notes: [174.61, 220, 261.63, 220] },
      { bass: 98, notes: [196, 246.94, 293.66, 246.94] }
    ];
    const step = state.audio.musicStep++;
    const progression = progressions[Math.floor(step / 4) % progressions.length];
    if (step % 4 === 0) playTone(progression.bass, 3.8, "music", 0, "sine", progression.bass, .055);
    playTone(progression.notes[step % progression.notes.length], 1.05, "music", 0, "sine", undefined, .12);
  }

  function startMusicLoop() {
    if (!state.audio || !state.musicOn || state.audio.musicTimer !== null) return;
    playMusicStep();
    state.audio.musicTimer = window.setInterval(playMusicStep, 1100);
  }

  function stopMusicLoop() {
    if (!state.audio || state.audio.musicTimer === null) return;
    window.clearInterval(state.audio.musicTimer);
    state.audio.musicTimer = null;
  }

  function playSoundEffect(name) {
    if (!state.effectsOn || !state.audio) return;
    if (name === "click") {
      playTone(620, .07, "effects", 0, "sine", 480, .055);
    } else if (name === "mirror") {
      playTone(380, .14, "effects", 0, "triangle", 640, .085);
    } else if (name === "collector") {
      playTone(660, .32, "effects", 0, "sine", 880, .1);
      playTone(880, .4, "effects", .12, "sine", 1046.5, .075);
    } else if (name === "level") {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) =>
        playTone(frequency, .36, "effects", index * .11, "sine", frequency, .09)
      );
    } else if (name === "warning") {
      playTone(510, .38, "effects", 0, "triangle", 390, .09);
    } else if (name === "critical") {
      playTone(330, .52, "effects", 0, "triangle", 220, .12);
      playTone(220, .4, "effects", .2, "triangle", 165, .09);
    }
  }

  function toggleMusic() {
    const enabled = !state.musicOn;
    if (enabled && !ensureAudio()) return;
    state.musicOn = enabled;
    if (state.audio) {
      state.audio.musicGain.gain.setTargetAtTime(enabled ? .32 : 0, state.audio.context.currentTime, .18);
      if (enabled) startMusicLoop();
      else stopMusicLoop();
    }
    updateAudioControls();
  }

  function toggleEffects() {
    const enabled = !state.effectsOn;
    if (enabled && !ensureAudio()) return;
    state.effectsOn = enabled;
    if (state.audio) {
      state.audio.effectsGain.gain.setTargetAtTime(enabled ? .55 : 0, state.audio.context.currentTime, .12);
    }
    updateAudioControls();
  }

  canvas.addEventListener("pointerdown", event => {
    if (!state.started || state.gameOver || state.isPaused) return;
    state.pointerDown = true;
    canvas.setPointerCapture(event.pointerId);
    const point = canvasPointFromEvent(event);
    const mirrorIndex = mirrorAtPoint(point);
    state.pointerStart = {
      x: event.clientX,
      y: event.clientY,
      onMirror: mirrorIndex !== -1,
      dragging: false
    };
    if (mirrorIndex !== -1) selectMirror(mirrorIndex);
    else setAngleFromPoint(point);
    canvas.focus();
  });
  canvas.addEventListener("pointermove", event => {
    if (!state.started || state.gameOver || state.isPaused || !state.pointerDown) return;
    if (state.pointerStart.onMirror && !state.pointerStart.dragging) {
      const dx = event.clientX - state.pointerStart.x;
      const dy = event.clientY - state.pointerStart.y;
      if (Math.hypot(dx, dy) < 4) return;
      state.pointerStart.dragging = true;
    }
    setAngleFromPointer(event);
  });
  canvas.addEventListener("pointerup", () => {
    if (state.isPaused || !state.pointerDown) return;
    if (state.pointerStart && state.pointerStart.onMirror && !state.pointerStart.dragging) {
      changeAngle(Math.PI / 12);
      draw();
    } else if (state.pointerStart) {
      playSoundEffect("mirror");
    }
    state.pointerDown = false;
    state.pointerStart = null;
  });
  canvas.addEventListener("pointercancel", () => {
    state.pointerDown = false;
    state.pointerStart = null;
  });
  canvas.addEventListener("keydown", event => {
    if (!state.started || state.gameOver || state.isPaused) return;
    const mirrorNumber = Number(event.key);
    if (Number.isInteger(mirrorNumber) && mirrorNumber >= 1 && mirrorNumber <= mirrors.length) {
      const mirrorIndex = availableMirrorIndices()[mirrorNumber - 1];
      if (mirrorIndex !== undefined) {
        event.preventDefault();
        selectMirror(mirrorIndex);
      }
    } else if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      event.preventDefault();
      changeAngle(-.06);
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      event.preventDefault();
      changeAngle(.06);
    }
  });
  document.getElementById("restart-game").addEventListener("click", restartGame);
  document.getElementById("paused-restart-game").addEventListener("click", restartGame);
  continueLevelButton.addEventListener("click", continueToNextLevel);
  replayLevelButton.addEventListener("click", restartGame);
  replayCampaignButton.addEventListener("click", () => {
    resetGame(1);
    beginGame();
  });
  completionMainMenuButton.addEventListener("click", returnToLevelSelect);
  completion.addEventListener("cancel", event => {
    event.preventDefault();
    returnToLevelSelect();
  });
  document.getElementById("main-menu").addEventListener("click", returnToLevelSelect);
  document.getElementById("paused-main-menu").addEventListener("click", returnToLevelSelect);
  document.getElementById("pause-game").addEventListener("click", pauseGame);
  resumeButton.addEventListener("click", resumeGame);
  pauseDialog.addEventListener("cancel", event => {
    event.preventDefault();
    resumeGame();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !state.isPaused) return;
    event.preventDefault();
    resumeGame();
  });
  musicButton.addEventListener("click", toggleMusic);
  effectsButton.addEventListener("click", toggleEffects);
  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest("button");
    if (!button || button.disabled) return;
    if (!state.audio && (state.musicOn || state.effectsOn)) ensureAudio();
    playSoundEffect("click");
  });
  document.getElementById("start-game").addEventListener("click", startSelectedGame);
  document.getElementById("open-instructions").addEventListener("click", () => instructionsDialog.showModal());
  document.getElementById("close-instructions").addEventListener("click", () => instructionsDialog.close());
  document.getElementById("instructions-play").addEventListener("click", startSelectedGame);
  document.getElementById("exit-game").addEventListener("click", () => {
    exitMessage.hidden = false;
    window.close();
  });
  window.addEventListener("resize", resize);

  updateLevelSelector();
  updateAudioControls();
  cacheStaticArtwork();
  resize();
  requestAnimationFrame(tick);
})();
