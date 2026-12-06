export function peakFrequency(bins, sampleRate, fftSize) {
  let max = -Infinity;
  let index = -1;
  for (let i = 1; i < bins.length; i++) {
    if (Number.isFinite(bins[i]) && bins[i] > max) {
      max = bins[i];
      index = i;
    }
  }
  if (index < 0 || max < -85) return null;
  return {
    frequencyHz: index * sampleRate / fftSize,
    binWidthHz: sampleRate / fftSize,
    relativeLevelDb: max,
  };
}
