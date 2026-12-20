import necks from 'src/config/necks';
import { Note } from 'src/config/notes';
import { frequencyOf } from 'src/lib/music';
import { pluck } from 'src/lib/pluck';

type Voice = { source: AudioBufferSourceNode; gain: GainNode };

let context: AudioContext | undefined;
let output: AudioNode;
const buffers = new Map<string, AudioBuffer>();
/** Entrée de la caisse de chaque instrument : filtres en cloche chaînés vers le compresseur. */
const bodies = new Map<NeckType, AudioNode>();
/** Une voix par corde : une nouvelle note coupe la précédente, comme sur l'instrument. */
const voices = new Map<number, Voice>();

/** Contexte créé au premier son (les navigateurs l'exigent après un geste), relancé s'il dort. */
const audio = (): AudioContext => {
  if (!context) {
    // iPhone en mode silencieux : jouer quand même, c'est un geste volontaire
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    context = new AudioContext();
    const compressor = context.createDynamicsCompressor();
    compressor.connect(context.destination);
    output = compressor;
  }
  // `suspended`, ou `interrupted` sur iOS après un appel ou un changement d'app
  if (context.state !== 'running') context.resume().catch(() => {});
  return context;
};

/** Caisse de l'instrument, créée une fois : l'entrée de sa chaîne de résonances. */
const bodyFor = (ctx: AudioContext, type: NeckType): AudioNode => {
  let input = bodies.get(type);
  if (!input) {
    const filters = necks[type].sound.body.map(({ frequency, gain, q }) => {
      const filter = ctx.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = frequency;
      filter.gain.value = gain;
      filter.Q.value = q;
      return filter;
    });
    // Voix → première cloche → … → dernière cloche → compresseur
    filters.reduceRight<AudioNode>((next, filter) => filter.connect(next), output);
    input = filters[0] ?? output;
    bodies.set(type, input);
  }
  return input;
};

const bufferFor = (ctx: AudioContext, note: Note, type: NeckType): AudioBuffer => {
  const key = `${type}:${note}`;
  let buffer = buffers.get(key);
  if (!buffer) {
    const samples = pluck(frequencyOf(note), ctx.sampleRate, necks[type].sound);
    buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    buffer.copyToChannel(samples, 0);
    buffers.set(key, buffer);
  }
  return buffer;
};

/**
 * Joue `note` sur la corde `string` de l'instrument `type`. `when` (horloge audio,
 * `AudioContext.currentTime`) programme le départ : prêt pour jouer gammes et accords (docs/specs/son.md).
 */
export const play = (note: Note, string: number, type: NeckType, when?: number): void => {
  const ctx = audio();
  const start = Math.max(when ?? 0, ctx.currentTime);

  const previous = voices.get(string);
  if (previous) {
    // Fondu de 30 ms plutôt qu'une coupure sèche (clic)
    previous.gain.gain.setTargetAtTime(0, start, 0.01);
    previous.source.stop(start + 0.05);
  }

  const source = ctx.createBufferSource();
  source.buffer = bufferFor(ctx, note, type);
  const gain = ctx.createGain();
  // Marge pour les cloches de la caisse, qui ajoutent du gain
  gain.gain.value = 0.45;
  source.connect(gain).connect(bodyFor(ctx, type));
  source.start(start);

  const voice = { source, gain };
  voices.set(string, voice);
  source.onended = () => {
    gain.disconnect();
    if (voices.get(string) === voice) voices.delete(string);
  };
};
