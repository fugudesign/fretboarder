import { pluck } from './pluck';

/** Bruit pseudo-aléatoire reproductible. */
const seeded =
  (seed = 1) =>
  () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

const RATE = 44100;
const TONE = { decay: 2, brightness: 0.8 };

/** Fréquence mesurée par autocorrélation, sur une fenêtre après l'attaque. */
const measuredFrequency = (samples: Float32Array, expected: number) => {
  const start = Math.round(RATE * 0.2);
  const window = 4096;
  const period = RATE / expected;
  let best = 0;
  let bestLag = 0;
  for (let lag = Math.floor(period * 0.9); lag <= Math.ceil(period * 1.1); lag++) {
    let sum = 0;
    for (let i = 0; i < window; i++) sum += samples[start + i] * samples[start + i + lag];
    if (sum > best) [best, bestLag] = [sum, lag];
  }
  // Interpolation parabolique autour du pic pour une précision sous l'échantillon
  const at = (lag: number) => {
    let sum = 0;
    for (let i = 0; i < window; i++) sum += samples[start + i] * samples[start + i + lag];
    return sum;
  };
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

  it('durée = extinction demandée, et le son s’éteint', () => {
    const samples = pluck(220, RATE, TONE, seeded());
    expect(samples.length).toBe(RATE * 2);
    const start = rms(samples, 0, RATE * 0.1);
    const end = rms(samples, samples.length - RATE * 0.1, samples.length);
    expect(end / start).toBeLessThan(0.01);
  });

  it('jamais de saturation', () => {
    const samples = pluck(110, RATE, TONE, seeded());
    expect(Math.max(...samples.map(Math.abs))).toBeLessThanOrEqual(1);
  });

  it('même bruit, même son', () => {
    expect(pluck(330, RATE, TONE, seeded(7))).toEqual(pluck(330, RATE, TONE, seeded(7)));
  });
});
