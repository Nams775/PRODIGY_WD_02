// Stopwatch logic using performance.now() for higher precision
const display = document.getElementById('display');
const startPauseBtn = document.getElementById('startPause');
const lapBtn = document.getElementById('lap');
const resetBtn = document.getElementById('reset');
const lapsList = document.getElementById('lapsList');

let running = false;
let startTime = 0;         // when the current run started (performance.now())
let elapsedBefore = 0;     // time accumulated from previous runs (ms)
let rafId = null;          // requestAnimationFrame id
let lastLapTime = 0;       // last lap timestamp relative to the stopwatch start
let lapCounter = 0;

/* Format milliseconds to MM:SS.mmm */
function formatTime(ms) {
  const totalMs = Math.floor(ms);
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const millis = totalMs % 1000;
  return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(millis).padStart(3,'0')}`;
}

function updateDisplay(nowPerf) {
  const currentElapsed = (running ? (nowPerf - startTime + elapsedBefore) : elapsedBefore);
  display.textContent = formatTime(currentElapsed);
}

function tick(nowPerf) {
  updateDisplay(nowPerf);
  rafId = requestAnimationFrame(tick);
}

/* Start the stopwatch */
function start() {
  if (running) return;
  running = true;
  startTime = performance.now();
  startPauseBtn.textContent = 'Pause';
  startPauseBtn.classList.add('pause');
  startPauseBtn.setAttribute('aria-pressed', 'true');
  lapBtn.disabled = false;
  resetBtn.disabled = false;
  // Use rAF for smooth, accurate updates
  rafId = requestAnimationFrame(tick);
}

/* Pause the stopwatch */
function pause() {
  if (!running) return;
  running = false;
  cancelAnimationFrame(rafId);
  const nowPerf = performance.now();
  elapsedBefore += nowPerf - startTime;
  startPauseBtn.textContent = 'Start';
  startPauseBtn.classList.remove('pause');
  startPauseBtn.setAttribute('aria-pressed', 'false');
}

/* Reset everything */
function reset() {
  running = false;
  cancelAnimationFrame(rafId);
  startTime = 0;
  elapsedBefore = 0;
  lastLapTime = 0;
  lapCounter = 0;
  display.textContent = '00:00.000';
  lapsList.innerHTML = '';
  startPauseBtn.textContent = 'Start';
  startPauseBtn.classList.remove('pause');
  startPauseBtn.setAttribute('aria-pressed', 'false');
  lapBtn.disabled = true;
  resetBtn.disabled = true;
}

/* Record a lap */
function recordLap() {
  const nowElapsed = running ? (performance.now() - startTime + elapsedBefore) : elapsedBefore;
  const lapTime = nowElapsed - lastLapTime;
  lastLapTime = nowElapsed;
  lapCounter += 1;

  const li = document.createElement('li');
  li.innerHTML = `<span>Lap ${lapCounter}</span><span>${formatTime(lapTime)} <small style="opacity:.7">(${formatTime(nowElapsed)})</small></span>`;
  // Add new laps to the top
  lapsList.insertBefore(li, lapsList.firstChild);
}

/* Hook up buttons */
startPauseBtn.addEventListener('click', () => {
  if (!running) start();
  else pause();
});

/* Lap button */
lapBtn.addEventListener('click', () => {
  if (elapsedBefore === 0 && !running) return;
  recordLap();
});

/* Reset button */
resetBtn.addEventListener('click', () => {
  reset();
});

/* Keyboard shortcuts */
window.addEventListener('keydown', (event) => {
  // avoid interfering when user types into inputs (none here, but good practice)
  if (event.target && ['INPUT','TEXTAREA'].includes(event.target.tagName)) return;

  if (event.code === 'Space') {
    event.preventDefault();
    if (!running) start(); else pause();
  } else if (event.key.toLowerCase() === 'l') {
    // L => Lap
    if (!lapBtn.disabled) recordLap();
  } else if (event.key.toLowerCase() === 'r') {
    // R => Reset
    reset();
  }
});

/* Visibility change: pause when the page is hidden to prevent thundering updates.
   We still compute elapsed time correctly because performance.now() is used. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) {
    // let it keep running; we don't force pause, but cancelling raf reduces CPU
    cancelAnimationFrame(rafId);
  } else if (running) {
    // resume tick loop if it was running
    rafId = requestAnimationFrame(tick);
  }
});

/* Initialize display */
display.textContent = '00:00.000';
