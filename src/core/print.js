export function pixelWidth(mm, ppi) {
  return Math.ceil(Number(((mm / 25.4) * ppi).toPrecision(15)));
}

export function assessWidth(pixels, mm, ppi) {
  const required = pixelWidth(mm, ppi);
  return {
    required,
    effective: (pixels * 25.4) / mm,
    maxMm: (pixels * 25.4) / ppi,
    missing: Math.max(0, required - pixels),
  };
}
