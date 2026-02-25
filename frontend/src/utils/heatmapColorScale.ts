/**
 * Maps intensity (0-1) to an RGB color string using a cool-to-hot gradient.
 * 0.0 = deep blue (cool/empty)
 * 0.5 = green/yellow (medium)
 * 1.0 = bright red (hot/congested)
 */
export function heatmapColor(intensity: number): string {
  const t = Math.max(0, Math.min(1, intensity));

  let r: number, g: number, b: number;

  if (t < 0.25) {
    // Deep blue → cyan
    const s = t / 0.25;
    r = 0;
    g = Math.round(s * 180);
    b = Math.round(120 + s * 135);
  } else if (t < 0.5) {
    // Cyan → green
    const s = (t - 0.25) / 0.25;
    r = 0;
    g = Math.round(180 + s * 75);
    b = Math.round(255 * (1 - s));
  } else if (t < 0.75) {
    // Green → yellow
    const s = (t - 0.5) / 0.25;
    r = Math.round(s * 255);
    g = 255;
    b = 0;
  } else {
    // Yellow → red
    const s = (t - 0.75) / 0.25;
    r = 255;
    g = Math.round(255 * (1 - s));
    b = 0;
  }

  return `rgb(${r},${g},${b})`;
}

export function heatmapColorAlpha(intensity: number, alpha: number = 0.7): string {
  const t = Math.max(0, Math.min(1, intensity));
  let r: number, g: number, b: number;

  if (t < 0.25) {
    const s = t / 0.25;
    r = 0; g = Math.round(s * 180); b = Math.round(120 + s * 135);
  } else if (t < 0.5) {
    const s = (t - 0.25) / 0.25;
    r = 0; g = Math.round(180 + s * 75); b = Math.round(255 * (1 - s));
  } else if (t < 0.75) {
    const s = (t - 0.5) / 0.25;
    r = Math.round(s * 255); g = 255; b = 0;
  } else {
    const s = (t - 0.75) / 0.25;
    r = 255; g = Math.round(255 * (1 - s)); b = 0;
  }

  return `rgba(${r},${g},${b},${alpha})`;
}
