import { describe, expect, it } from 'vitest';
import {
  energyFactor,
  energyLabel,
  levelY,
  nodeCount,
  subscript,
  wavefunctionLabel,
  wavePoints,
} from './particleInBox';

const LEVELS = [1, 2, 3, 4, 5];
const ZERO_TOLERANCE = 1e-6;

function countInteriorSignChanges(deviations: number[]): number {
  const significant = deviations
    .slice(1, -1)
    .filter((value) => Math.abs(value) > ZERO_TOLERANCE);
  let changes = 0;
  for (let i = 1; i < significant.length; i += 1) {
    if (Math.sign(significant[i]) !== Math.sign(significant[i - 1])) {
      changes += 1;
    }
  }
  return changes;
}

describe('levelY', () => {
  it.each([
    [1, 482.8],
    [2, 431.2],
    [3, 345.2],
    [4, 224.8],
    [5, 70.0],
  ])('returns %i -> %f', (n, expected) => {
    expect(levelY(n)).toBeCloseTo(expected, 6);
  });
});

describe('energyFactor and nodeCount', () => {
  it('returns n squared as energy factor', () => {
    expect(energyFactor(4)).toBe(16);
  });

  it.each(LEVELS)('returns n - 1 nodes for n = %i', (n) => {
    expect(nodeCount(n)).toBe(n - 1);
  });
});

describe('wavePoints', () => {
  it('has 121 points', () => {
    expect(wavePoints(1)).toHaveLength(121);
  });

  it.each(LEVELS)('starts and ends on the baseline for n = %i', (n) => {
    const points = wavePoints(n);
    const first = points[0];
    const last = points[points.length - 1];
    expect(first.x).toBe(70);
    expect(last.x).toBe(430);
    expect(first.y).toBeCloseTo(levelY(n), 6);
    expect(last.y).toBeCloseTo(levelY(n), 6);
  });

  it('has its extremum for n = 1 at x = 250', () => {
    const baseline = levelY(1);
    const extremum = wavePoints(1).reduce((best, point) =>
      Math.abs(point.y - baseline) > Math.abs(best.y - baseline) ? point : best,
    );
    expect(extremum.x).toBe(250);
  });

  it.each(LEVELS)('has n - 1 interior zero crossings for n = %i', (n) => {
    const baseline = levelY(n);
    const deviations = wavePoints(n).map((point) => point.y - baseline);
    expect(countInteriorSignChanges(deviations)).toBe(nodeCount(n));
  });
});

describe('subscript', () => {
  it('renders multi-digit numbers', () => {
    expect(subscript(12)).toBe('₁₂');
  });
});

describe('labels', () => {
  it('omits the prefactor in the wavefunction for n = 1', () => {
    const label = wavefunctionLabel(1);
    expect(label).toContain('sin(πx/L)');
    expect(label).not.toContain('1π');
  });

  it('formats the wavefunction for n > 1', () => {
    expect(wavefunctionLabel(4)).toBe('ψ₄(x) = √(2/L) · sin(4πx/L)');
  });

  it('formats the energy label', () => {
    expect(energyLabel(4)).toBe('E₄ = 16 E₁ · 3 Knoten');
  });
});

describe('invalid quantum numbers', () => {
  const functions = [
    ['energyFactor', energyFactor],
    ['nodeCount', nodeCount],
    ['levelY', levelY],
    ['wavePoints', wavePoints],
    ['wavefunctionLabel', wavefunctionLabel],
    ['energyLabel', energyLabel],
  ] as const;

  describe.each(functions)('%s', (_name, fn) => {
    it.each([0, -1, 1.5])('throws RangeError for %f', (n) => {
      expect(() => fn(n)).toThrow(RangeError);
    });
  });
});
