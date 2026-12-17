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
});
