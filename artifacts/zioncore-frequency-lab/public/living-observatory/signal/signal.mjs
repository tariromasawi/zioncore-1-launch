import { peakFrequency } from "./measurement.mjs";

const start = document.querySelector("#start");
const stop = document.querySelector("#stop");
const reading = document.querySelector("#reading");
const observed = document.querySelector("#observed");
const confidence = document.querySelector("#confidence");
const download = document.querySelector("#download");
const outcome = document.querySelector("#outcome");
let stream;
let audio;
let timer;
let last;
let generation = 0;

function sample(analyser) {
  const bins = new Float32Array(analyser.frequencyBinCount);
  analyser.getFloatFrequencyData(bins);
  const peak = peakFrequency(bins, audio.sampleRate, analyser.fftSize);
  const time = new Date().toISOString();
  observed.textContent = new Date(time).toLocaleString();
  if (!peak) {
    last = undefined;
    download.disabled = true;
    reading.textContent = "No detectable peak above the local threshold";
    confidence.textContent = "Unknown; silence, noise or device settings can affect this result";
    return;
  }
  last = { observedAt: time, ...peak };
  reading.textContent = `Strongest frequency bin: approximately ${peak.frequencyHz.toFixed(1)} Hz`;
  confidence.textContent = `Frequency bin width: ${peak.binWidthHz.toFixed(1)} Hz; not a calibrated measurement`;
  download.disabled = false;
}

async function stopListening() {
  clearInterval(timer);
  if (stream) stream.getTracks().forEach(track => track.stop());
  stream = undefined;
  if (audio) {
    try {
      await audio.close();
    } catch (error) {
      console.error("Could not close the audio context", error);
    }
    audio = undefined;
  }
  start.disabled = false;
  stop.disabled = true;
  reading.textContent = "Microphone stopped";
}

start.addEventListener("click", async () => {
  start.disabled = true;
  const requestGeneration = generation;
  try {
    const acquired = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (requestGeneration !== generation) {
      acquired.getTracks().forEach(track => track.stop());
      return;
    }
    stream = acquired;
    audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 2048;
    audio.createMediaStreamSource(stream).connect(analyser);
    await audio.resume();
    if (requestGeneration !== generation) return;
    stop.disabled = false;
    sample(analyser);
    timer = setInterval(() => sample(analyser), 1000);
  } catch (error) {
    if (requestGeneration !== generation) return;
    await stopListening();
    reading.textContent = `Microphone unavailable: ${error.message || "permission or device error"}`;
  }
});
stop.addEventListener("click", stopListening);
addEventListener("pagehide", () => {
  generation++;
  stopListening();
});

download.addEventListener("click", () => {
  if (!last) return;
  const report = {
    kind: "local-signal-observation",
    source: "browser microphone and Web Audio analyser",
    measurement: last,
    outcome: outcome.value,
    limitations: "Approximate frequency bin, not calibrated; not a health or spiritual measurement.",
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "observatory-reading.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
