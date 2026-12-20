/** Timbre d'une corde : `decay` en secondes (extinction à -60 dB), `brightness` de 0 (sombre) à 1. */
export type PluckTone = { decay: number; brightness: number };

/**
 * Corde pincée (Karplus-Strong) : un bruit bref tourne dans une ligne de retard d'une période,
 * moyenné à chaque tour, ce qui éteint les aigus d'abord, comme une vraie corde. Un passe-tout
 * règle la fraction de période restante, pour que les notes aiguës restent justes.
 * `random` est injectable pour des tests déterministes.
 */
export const pluck = (
  frequency: number,
  sampleRate: number,
  { decay, brightness }: PluckTone,
  random: () => number = Math.random
): Float32Array<ArrayBuffer> => {
  // Boucle = ligne de N échantillons − ½ (moyenne avec l'échantillon suivant) + passe-tout de
  // retard d ∈ [1, 2), plage où il reste précis et stable
  const period = sampleRate / frequency;
  const size = Math.max(2, Math.floor(period - 0.5));
  const delay = period + 0.5 - size;
  const allpass = (1 - delay) / (1 + delay);
  // Perte par tour : l'amplitude atteint 1/1000 au bout de `decay` secondes
  const loss = 0.001 ** (1 / (decay * frequency));

  // Excitation : bruit adouci selon la brillance, ramené à une crête de 0,9
  const line = new Float32Array(size);
  let smooth = 0;
  for (let i = 0; i < size; i++) {
    smooth += Math.max(0.05, brightness) * (random() * 2 - 1 - smooth);
    line[i] = smooth;
  }
  const mean = line.reduce((sum, v) => sum + v, 0) / size;
  const peak = line.reduce((max, v) => Math.max(max, Math.abs(v - mean)), 0) || 1;
  for (let i = 0; i < size; i++) line[i] = ((line[i] - mean) / peak) * 0.9;

  const out = new Float32Array(Math.ceil(sampleRate * decay));
  let index = 0;
  let previousIn = 0;
  let previousOut = 0;
  for (let i = 0; i < out.length; i++) {
    const current = line[index];
    const next = line[(index + 1) % size];
    out[i] = current;
    const averaged = loss * 0.5 * (current + next);
    const tuned = allpass * averaged + previousIn - allpass * previousOut;
    previousIn = averaged;
    previousOut = tuned;
    line[index] = tuned;
    index = (index + 1) % size;
  }
  return out;
};
