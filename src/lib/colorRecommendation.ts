import { formatHex, oklch, wcagContrast } from 'culori';

type OklchColor = {
  l: number;
  c: number;
  h: number;
};

const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{6})$/;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function normalizeHue(hue: number) {
  const normalized = hue % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function parseOklch(hexColor: string): OklchColor | null {
  const converted = oklch(hexColor);
  if (!converted || converted.l === undefined || converted.c === undefined || converted.h === undefined) {
    return null;
  }
  return {
    l: converted.l,
    c: converted.c,
    h: converted.h
  };
}

function scoreCandidate(baseHex: string, candidateHex: string, hueOffset: number, candidate: OklchColor) {
  const contrast = wcagContrast(baseHex, candidateHex);
  const targetContrast = 2.4;
  const contrastScore = Math.max(0, 1 - Math.abs(contrast - targetContrast) / targetContrast);
  const normalizedOffset = Math.abs(hueOffset);
  const harmonyScore = normalizedOffset >= 130 && normalizedOffset <= 170
    ? 1
    : normalizedOffset >= 20 && normalizedOffset <= 55
      ? 0.82
      : 0.58;
  const chromaScore = clamp(candidate.c / 0.28, 0, 1);
  return harmonyScore * 0.5 + contrastScore * 0.3 + chromaScore * 0.2;
}

function generateCandidate(base: OklchColor, hueOffset: number, lightnessDelta: number, chromaScale: number) {
  const candidate = {
    mode: 'oklch' as const,
    l: clamp(base.l + lightnessDelta, 0.32, 0.86),
    c: clamp(base.c * chromaScale, 0.08, 0.28),
    h: normalizeHue(base.h + hueOffset)
  };

  return {
    hex: formatHex(candidate),
    oklch: candidate
  };
}

export function normalizeHexColor(input: string, fallback = '#5135FF') {
  if (!input) return fallback;
  const value = input.trim();
  if (HEX_COLOR_PATTERN.test(value)) {
    return value.toUpperCase();
  }
  const compact = value.startsWith('#') ? value.slice(1) : value;
  if (/^[0-9a-fA-F]{6}$/.test(compact)) {
    return `#${compact.toUpperCase()}`;
  }
  return fallback;
}

export function recommendSecondColor(baseColor: string) {
  const normalizedBase = normalizeHexColor(baseColor);
  const base = parseOklch(normalizedBase);
  if (!base) {
    return '#FF7A00';
  }

  const candidateRules = [
    { hueOffset: 150, lightnessDelta: -0.1, chromaScale: 0.95 },
    { hueOffset: -150, lightnessDelta: 0.1, chromaScale: 1.05 },
    { hueOffset: 36, lightnessDelta: 0.12, chromaScale: 0.92 },
    { hueOffset: -36, lightnessDelta: -0.12, chromaScale: 1.08 },
    { hueOffset: 180, lightnessDelta: 0, chromaScale: 0.9 }
  ];

  let bestHex = '#FF7A00';
  let bestScore = -1;

  for (const rule of candidateRules) {
    const candidate = generateCandidate(base, rule.hueOffset, rule.lightnessDelta, rule.chromaScale);
    const score = scoreCandidate(normalizedBase, candidate.hex, rule.hueOffset, candidate.oklch);
    if (score > bestScore) {
      bestScore = score;
      bestHex = candidate.hex.toUpperCase();
    }
  }

  return bestHex;
}

export function recommendGradientPair(baseColor: string): [string, string] {
  const primary = normalizeHexColor(baseColor);
  const secondary = recommendSecondColor(primary);
  return [primary, secondary];
}
