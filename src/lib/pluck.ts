/**
 * Timbre d'une corde : `decay` en secondes (extinction à -60 dB des notes graves), `brightness` de 0
 * (sombre) à 1, `pick` position du médiator en fraction de corde depuis le chevalet (0,1 à 0,5).
 */
export type PluckTone = { decay: number; brightness: number; pick: number };

/** Sous cette fréquence, la note dure `decay` ; au-dessus, elle s'éteint plus vite, comme une corde. */
const REFERENCE_HZ = 110;

/** Durée d'extinction d'une note : les aigus s'éteignent plus vite que les graves. */
export const decayAt = (frequency: number, decay: number): number =>
  decay * Math.min(1, (REFERENCE_HZ / frequency) ** 0.4);

/**
 * Corde pincée (Karplus-Strong) : un bruit bref tourne dans une ligne de retard d'une période,
 * moyenné à chaque tour, ce qui éteint les aigus d'abord, comme une vraie corde. Un passe-tout
 * règle la fraction de période restante, pour que les notes aiguës restent justes.
 * `random` est injectable pour des tests déterministes.
 */
export const pluck = (
  frequency: number,
  sampleRate: number,
  { decay, brightness, pick }: PluckTone,
  random: () => number = Math.random
): Float32Array<ArrayBuffer> => {
  // Boucle = ligne de N échantillons − ½ (moyenne avec l'échantillon suivant) + passe-tout de
  // retard d ∈ [1, 2), plage où il reste précis et stable
  const period = sampleRate / frequency;
  const size = Math.max(2, Math.floor(period - 0.5));
  // Borné pour les fréquences extrêmes (période sous 2,5 échantillons) : stable, à défaut de juste
  const delay = Math.min(1.99, Math.max(1, period + 0.5 - size));
  const allpass = (1 - delay) / (1 + delay);
  // Perte par tour : l'amplitude atteint 1/1000 au bout de la durée d'extinction de la note
  const duration = decayAt(frequency, decay);
  const loss = 0.001 ** (1 / (duration * frequency));

  // Excitation : bruit adouci selon la brillance, ramené à une crête de 0,9
  const line = new Float32Array(size);
  let smooth = 0;
  for (let i = 0; i < size; i++) {
    smooth += Math.max(0.05, brightness) * (random() * 2 - 1 - smooth);
    line[i] = smooth;
  }
  // Position du médiator : retrancher l'onde décalée de `pick` × corde efface les harmoniques qui
  // ont un nœud à cet endroit (au milieu, les paires), comme sur la corde réelle
  const offset = Math.max(1, Math.round(pick * size));
  const raw = line.slice();
  for (let i = 0; i < size; i++) line[i] = raw[i] - raw[(i - offset + size) % size];
  const mean = line.reduce((sum, v) => sum + v, 0) / size;
  const peak = line.reduce((max, v) => Math.max(max, Math.abs(v - mean)), 0) || 1;
  for (let i = 0; i < size; i++) line[i] = ((line[i] - mean) / peak) * 0.9;

  const out = new Float32Array(Math.ceil(sampleRate * duration));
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
