import { render } from '@testing-library/react';
import App from './App';

// Tone.js a besoin de Web Audio, absent de jsdom
vi.mock('tone', () => ({
  PolySynth: class {
    toDestination = () => this;
    set = vi.fn();
    triggerAttackRelease = vi.fn();
  },
  Synth: class {},
  now: () => 0,
}));

const noteLabels = (root: HTMLElement, selector: string) =>
  Array.from(root.querySelectorAll(selector)).map((el) => el.textContent);

describe('App (rendu)', () => {
  beforeEach(() => localStorage.clear());

  it('affiche le manche avec les réglages par défaut (guitare, C chromatique)', () => {
    const { container } = render(<App />);
    const strings = container.querySelectorAll('.viewer .string:not(line)');
    expect(strings).toHaveLength(6);
    // Chromatique : toutes les frettes (20) + corde à vide sur chaque corde
    expect(container.querySelectorAll('.viewer .note')).toHaveLength(6 * 21);
  });

  it('n’affiche que les notes du mode choisi', () => {
    localStorage.setItem('app-user-tonic', JSON.stringify('A'));
    localStorage.setItem('app-user-mode', JSON.stringify('minorPentatonic'));
    const { container } = render(<App />);
    const fretted = noteLabels(container, '.viewer .note:not(.emptyString)');
    expect(new Set(fretted)).toEqual(new Set(['A', 'C', 'D', 'E', 'G']));
  });

  it('schéma des intervalles : notes de la gamme à partir de la tonique', () => {
    localStorage.setItem('app-user-tonic', JSON.stringify('D'));
    const { container } = render(<App />);
    const labels = noteLabels(container, '.scaleSchema .isText');
    expect(labels.slice(0, 3)).toEqual(['D', 'D♯', 'E']);
  });

  it('reprend l’accordage des anciennes versions, avec les notes à jour', () => {
    localStorage.setItem('app-user-guitar-type', JSON.stringify('lapsteel'));
    // Ancien format : objet complet, ici l'ancien D6 erroné
    localStorage.setItem(
      'app-user-lapsteel-tuning',
      JSON.stringify({ name: 'D6', notes: ['D3', 'A3', 'D3', 'F#3', 'B4', 'D4'] })
    );
    const { container } = render(<App />);
    const strings = Array.from(container.querySelectorAll('.viewer div.string')).map((el) => el.id);
    expect(strings).toEqual(['D3', 'A3', 'D4', 'F#4', 'B4', 'D5'].map((n, i) => `s${i}-${n}-line`));
    expect(JSON.parse(localStorage.getItem('app-user-tunings') ?? '{}')).toEqual({ lapsteel: 'D6' });
  });

  it('accordage par défaut de l’instrument si rien n’est enregistré', () => {
    localStorage.setItem('app-user-guitar-type', JSON.stringify('ukulele'));
    const { container } = render(<App />);
    expect(noteLabels(container, '.viewer .note.emptyString')).toEqual(['G', 'C', 'E', 'A']);
  });
});
