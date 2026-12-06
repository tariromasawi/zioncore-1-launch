import { readHealth } from "./health.mjs";

const status = document.querySelector("#status");
const observed = document.querySelector("#observed");
const refresh = document.querySelector("#refresh");
let checking = false;

async function check() {
  if (checking) return;
  checking = true;
  refresh.disabled = true;
  status.textContent = "Checking the public API…";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    status.textContent = await readHealth(fetch, controller.signal);
    observed.textContent = new Date().toLocaleString();
  } finally {
    clearTimeout(timeout);
    refresh.disabled = false;
    checking = false;
  }
}

refresh.addEventListener("click", check);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) check();
});
setInterval(() => {
  if (!document.hidden) check();
}, 30000);
check();

const canvas = document.querySelector("#matrix");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (context) {
  let columns = [];
  let frame;
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Array.from({ length: Math.ceil(canvas.width / 24) }, () => Math.random() * canvas.height);
  }
  function draw() {
    context.fillStyle = "rgba(4, 16, 15, 0.1)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = "16px monospace";
    context.fillStyle = status.textContent === "API reported ok" ? "#83e7ac" : "#f1c879";
    columns.forEach((y, index) => {
      context.fillText(["7", "9", "3"][index % 3], index * 24, y);
      columns[index] = y > canvas.height && Math.random() > 0.97 ? 0 : y + 2;
    });
    frame = requestAnimationFrame(draw);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    if (!reducedMotion.matches) {
      resize();
      frame = requestAnimationFrame(draw);
    }
  }
  addEventListener("resize", resize);
  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();
}
