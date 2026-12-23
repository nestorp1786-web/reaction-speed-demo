const BEST_KEY = "reaction_best_ms";

const arena = document.getElementById("arena");
const target = document.getElementById("target");
const statusMsg = document.getElementById("status-msg");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");

const lastTimeEl = document.getElementById("last-time");
const avgTimeEl = document.getElementById("avg-time");
const bestTimeEl = document.getElementById("best-time");

let times = [];
let bestTime = Number(localStorage.getItem(BEST_KEY)) || null;
let timeoutId = null;
let startTime = 0;
let waiting = false;

function updateStats() {
  if (times.length > 0) {
    const last = times[times.length - 1];
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    lastTimeEl.textContent = `${last} ms`;
    avgTimeEl.textContent = `${avg} ms`;
  } else {
    lastTimeEl.textContent = "-- ms";
    avgTimeEl.textContent = "-- ms";
  }

  bestTimeEl.textContent = bestTime !== null ? `${bestTime} ms` : "-- ms";
}

function showTarget() {
  const size = 64;
  const maxX = Math.max(0, arena.clientWidth - size - 16);
  const maxY = Math.max(0, arena.clientHeight - size - 16);

  const randomX = Math.floor(Math.random() * maxX) + 8;
  const randomY = Math.floor(Math.random() * maxY) + 8;

  target.style.left = `${randomX}px`;
  target.style.top = `${randomY}px`;
  target.classList.remove("hidden");
  statusMsg.textContent = "";

  waiting = false;
  startTime = performance.now();
}

function startRound() {
  clearTimeout(timeoutId);
  target.classList.add("hidden");
  statusMsg.textContent = "Wait for the green circle...";
  waiting = true;

  const delay = Math.floor(Math.random() * 2200) + 1000;
  timeoutId = setTimeout(showTarget, delay);
}

startBtn.addEventListener("click", startRound);

target.addEventListener("click", (e) => {
  e.stopPropagation();
  const elapsed = Math.round(performance.now() - startTime);
  times.push(elapsed);

  if (bestTime === null || elapsed < bestTime) {
    bestTime = elapsed;
    localStorage.setItem(BEST_KEY, String(bestTime));
  }

  target.classList.add("hidden");
  statusMsg.textContent = `${elapsed} ms! Press Start to try again.`;
  updateStats();
});

arena.addEventListener("click", () => {
  if (!waiting) return;
  clearTimeout(timeoutId);
  waiting = false;
  statusMsg.textContent = "Too early! Press Start to retry.";
});

resetBtn.addEventListener("click", () => {
  clearTimeout(timeoutId);
  waiting = false;
  target.classList.add("hidden");
  times = [];
  bestTime = null;
  localStorage.removeItem(BEST_KEY);
  statusMsg.textContent = "Stats cleared. Press Start to begin.";
  updateStats();
});

updateStats();