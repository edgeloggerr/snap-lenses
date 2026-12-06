const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score-value');
const bestEl = document.getElementById('best-value');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const startBtn = document.getElementById('start-btn');
const leaderboardBtn = document.getElementById('leaderboard-btn');

const SAVE_KEY = 'starter_progress_v1';

const state = {
  running: false,
  paused: false,
  score: 0,
  bestScore: 0,
  timeRemaining: 20,
  width: 360,
  height: 640,
  dpr: 1,
  target: { x: 180, y: 320, radius: 34, pulse: 0 },
  ripples: [],
  lastFrameTime: 0,
  sdkReady: false,
  canReadSave: false,
  saveChain: Promise.resolve(),
};

function queueSave(data) {
  if (!state.sdkReady || !state.canReadSave || !window.snapchat?.isSupported?.('storage')) {
    return;
  }
  state.saveChain = state.saveChain
    .then(() => window.snapchat.storage.set(SAVE_KEY, data))
    .catch(() => {});
}

async function initSnapSdk() {
  const sdk = window.snapchat;
  if (!sdk || typeof sdk.init !== 'function') {
    return;
  }

  try {
    await sdk.init();
    state.sdkReady = true;

    if (sdk.isSupported?.('leaderboards')) {
      leaderboardBtn.hidden = false;
    }

    if (sdk.isSupported?.('storage')) {
      try {
        const res = await sdk.storage.get(SAVE_KEY);
        state.canReadSave = true;
        if (res?.found && typeof res.value?.bestScore === 'number') {
          state.bestScore = Math.max(state.bestScore, res.value.bestScore);
          bestEl.textContent = String(state.bestScore);
        }
      } catch {
        state.canReadSave = false;
      }
    }
  } catch {
    state.sdkReady = false;
  }
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  state.width = Math.max(1, rect.width);
  state.height = Math.max(1, rect.height);
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(state.width * state.dpr);
  canvas.height = Math.round(state.height * state.dpr);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

  state.target.x = Math.min(Math.max(state.target.x, 56), state.width - 56);
  state.target.y = Math.min(Math.max(state.target.y, 120), state.height - 72);
}

function relocateTarget() {
  const padX = 56;
  const minY = 120;
  const maxY = Math.max(minY + 20, state.height - 72);
  state.target.x = padX + Math.random() * Math.max(20, state.width - padX * 2);
  state.target.y = minY + Math.random() * (maxY - minY);
  state.target.pulse = 1;
}

function startRun() {
  state.score = 0;
  state.timeRemaining = 20;
  state.ripples = [];
  state.running = true;
  state.paused = false;
  scoreEl.textContent = '0';
  overlay.hidden = true;
  relocateTarget();
  state.lastFrameTime = performance.now();
}

function endRun() {
  state.running = false;
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    bestEl.textContent = String(state.bestScore);
    queueSave({ version: 1, bestScore: state.bestScore });
  }

  if (state.sdkReady && window.snapchat?.isSupported?.('leaderboards')) {
    window.snapchat.leaderboards
      .submitScore({ score: Math.floor(state.score) })
      .catch(() => {});
  }

  overlayTitle.textContent = `Score: ${state.score}`;
  overlaySubtitle.textContent = `Best: ${state.bestScore}. Ready for another round?`;
  startBtn.textContent = 'Play Again';
  overlay.hidden = false;
}

function handleActionAt(clientX, clientY) {
  if (!state.running || state.paused) {
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const dx = x - state.target.x;
  const dy = y - state.target.y;
  const hitRadius = state.target.radius + 14;

  if (dx * dx + dy * dy <= hitRadius * hitRadius) {
    state.score += 1;
    scoreEl.textContent = String(state.score);
    state.ripples.push({ x: state.target.x, y: state.target.y, radius: 18, alpha: 1 });
    relocateTarget();
  }
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  handleActionAt(event.clientX, event.clientY);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'Enter') {
    if (!state.running) {
      startRun();
    } else {
      handleActionAt(
        canvas.getBoundingClientRect().left + state.target.x,
        canvas.getBoundingClientRect().top + state.target.y
      );
    }
  }
});

startBtn.addEventListener('click', startRun);

leaderboardBtn.addEventListener('click', () => {
  if (state.sdkReady && window.snapchat?.isSupported?.('leaderboards')) {
    window.snapchat.leaderboards.show().catch(() => {});
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    state.paused = true;
    queueSave({ version: 1, bestScore: state.bestScore });
  } else {
    state.paused = false;
    state.lastFrameTime = performance.now();
  }
});

window.addEventListener('resize', resizeCanvas);

function update(dt) {
  if (state.running && !state.paused) {
    state.timeRemaining = Math.max(0, state.timeRemaining - dt);
    if (state.timeRemaining <= 0) {
      endRun();
    }
  }

  state.target.pulse = Math.max(0, state.target.pulse - dt * 3.5);
  state.ripples = state.ripples.filter((r) => {
    r.radius += dt * 140;
    r.alpha -= dt * 2.4;
    return r.alpha > 0;
  });
}

function draw() {
  const { width, height, target } = state;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#0b1020');
  gradient.addColorStop(1, '#16213e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  if (state.running) {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.timeRemaining.toFixed(1)}s`, width / 2, Math.max(88, height * 0.14));
  }

  for (const ripple of state.ripples) {
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 252, 0, ${ripple.alpha})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const drawRadius = target.radius * (1 + target.pulse * 0.18);
  ctx.beginPath();
  ctx.arc(target.x, target.y, drawRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#fffc00';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(target.x, target.y, drawRadius * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = '#0b1020';
  ctx.fill();
}

function loop(now) {
  const rawDt = (now - state.lastFrameTime) / 1000;
  state.lastFrameTime = now;
  const dt = Math.min(Math.max(rawDt, 0), 0.1);

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

resizeCanvas();
initSnapSdk();
state.lastFrameTime = performance.now();
requestAnimationFrame(loop);
