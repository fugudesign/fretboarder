import { decayAt, pluck } from './pluck';

/** Bruit pseudo-aléatoire reproductible. */
const seeded =
  (seed = 1) =>
  () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

const RATE = 44100;
const TONE = { decay: 2, brightness: 0.8, pick: 0.15 };

/**
 * Fréquence mesurée par autocorrélation normalisée (le son décroît : sans normalisation, les décalages
 * courts seraient favorisés), sur une fenêtre après l'attaque, affinée par interpolation parabolique.
 */
const measuredFrequency = (samples: Float32Array, expected: number) => {
  const start = Math.round(RATE * 0.05);
  const window = 2048;
  const period = RATE / expected;
  const at = (lag: number) => {
    let sum = 0;
    let e0 = 0;
    let e1 = 0;
    for (let i = 0; i < window; i++) {
      const [a, b] = [samples[start + i], samples[start + i + lag]];
      sum += a * b;
      e0 += a * a;
      e1 += b * b;
    }
    return sum / Math.sqrt(e0 * e1);
  };
  let bestLag = 0;
  let best = -Infinity;
  for (let lag = Math.floor(period * 0.9); lag <= Math.ceil(period * 1.1); lag++) {
    const value = at(lag);
    if (value > best) [best, bestLag] = [value, lag];
  }
  const [a, b, c] = [at(bestLag - 1), at(bestLag), at(bestLag + 1)];
  return RATE / (bestLag + (a - c) / (2 * (a - 2 * b + c)));
};

const cents = (f: number, ref: number) => 1200 * Math.log2(f / ref);
const rms = (s: Float32Array, from: number, to: number) =>
  Math.sqrt(s.slice(from, to).reduce((sum, v) => sum + v * v, 0) / (to - from));

describe('pluck', () => {
  it.each([82.41, 440, 1046.5, 1864.66])('juste à %s Hz (moins de 5 cents)', (f) => {
    const samples = pluck(f, RATE, TONE, seeded());
    expect(Math.abs(cents(measuredFrequency(samples, f), f))).toBeLessThan(5);
  });

  it('les graves durent `decay`, les aigus s’éteignent plus vite', () => {
    expect(decayAt(82.41, 2)).toBe(2);
    expect(decayAt(440, 2)).toBeLessThan(decayAt(220, 2));
    expect(decayAt(440, 2)).toBeCloseTo(2 * 0.25 ** 0.4);
  });

  it('durée = extinction de la note, et le son s’éteint', () => {
    const samples = pluck(220, RATE, TONE, seeded());
    expect(samples.length).toBe(Math.ceil(RATE * decayAt(220, 2)));
    const start = rms(samples, 0, RATE * 0.1);
    const end = rms(samples, samples.length - RATE * 0.1, samples.length);
    expect(end / start).toBeLessThan(0.01);
  });

  it('médiator au milieu de la corde : plus d’harmoniques paires (onde antisymétrique)', () => {
    // 436,6 Hz → ligne de 100 échantillons, demi-corde = 50
    const samples = pluck(RATE / 101, RATE, { ...TONE, pick: 0.5 }, seeded());
    for (let i = 0; i < 50; i++) expect(samples[i]).toBeCloseTo(-samples[i + 50], 5);
  });

  it('jamais de saturation', () => {
    const samples = pluck(110, RATE, TONE, seeded());
    expect(Math.max(...samples.map(Math.abs))).toBeLessThanOrEqual(1);
  });

  it('même bruit, même son', () => {
    expect(pluck(330, RATE, TONE, seeded(7))).toEqual(pluck(330, RATE, TONE, seeded(7)));
  });
});
