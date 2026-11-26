export interface Point {
  x: number;
  y: number;
}

export const WALL_LEFT_X = 70;
export const WALL_RIGHT_X = 430;
export const BOX_FLOOR_Y = 500;
export const LEVEL_SPACING = 17.2;
export const WAVE_AMPLITUDE = 18;
export const WAVE_STEP = 3;
export const LABEL_X = 448;
export const HIT_HEIGHT = 44;

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

function assertValidLevel(n: number): void {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`Quantum number must be an integer >= 1, got ${n}`);
  }
}

export function energyFactor(n: number): number {
  assertValidLevel(n);
  return n * n;
}

export function nodeCount(n: number): number {
  assertValidLevel(n);
  return n - 1;
}

export function levelY(n: number): number {
  return BOX_FLOOR_Y - LEVEL_SPACING * energyFactor(n);
}

/** Samples the wave from wall to wall; positive amplitude points upwards (smaller y). */
export function wavePoints(n: number): Point[] {
  const baseline = levelY(n);
  const length = WALL_RIGHT_X - WALL_LEFT_X;
  const count = length / WAVE_STEP + 1;
  const points: Point[] = [];
  for (let i = 0; i < count; i += 1) {
    const offset = i * WAVE_STEP;
    points.push({
      x: WALL_LEFT_X + offset,
      y: baseline - WAVE_AMPLITUDE * Math.sin((n * Math.PI * offset) / length),
    });
  }
  return points;
}

export function subscript(value: number): string {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(
      `Subscript requires a non-negative integer, got ${value}`,
    );
  }
  return Array.from(
    String(value),
    (digit) => SUBSCRIPT_DIGITS[Number(digit)],
  ).join('');
}

export function wavefunctionLabel(n: number): string {
  assertValidLevel(n);
  const argument = n === 1 ? 'π' : `${n}π`;
  return `ψ${subscript(n)}(x) = √(2/L) · sin(${argument}x/L)`;
}

export function energyLabel(n: number): string {
  return `E${subscript(n)} = ${energyFactor(n)} E₁ · ${nodeCount(n)} Knoten`;
}
