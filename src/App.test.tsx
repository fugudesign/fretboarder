import { fireEvent, render, screen } from '@testing-library/react';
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

const NOTES = '.viewer button[data-fret]';
const OPEN = '.viewer button[data-fret="0"]';
const FRETTED = '.viewer button[data-in-mode="true"]:not([data-fret="0"])';

describe('App (rendu)', () => {
  beforeEach(() => localStorage.clear());

  it('affiche le manche avec les réglages par défaut (guitare, C chromatique)', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll(OPEN)).toHaveLength(6);
    // Chromatique : toutes les frettes (20) + corde à vide sur chaque corde
    expect(container.querySelectorAll(NOTES)).toHaveLength(6 * 21);
  });

  it('n’affiche que les notes du mode choisi', () => {
    localStorage.setItem('app-user-tonic', JSON.stringify('A'));
    localStorage.setItem('app-user-mode', JSON.stringify('minorPentatonic'));
    const { container } = render(<App />);
    const fretted = noteLabels(container, FRETTED);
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
    const open = Array.from(container.querySelectorAll<HTMLElement>(OPEN)).map(
      (el) => el.dataset.note
    );
    expect(open).toEqual(['D3', 'A3', 'D4', 'F#4', 'B4', 'D5']);
    expect(JSON.parse(localStorage.getItem('app-user-tunings') ?? '{}')).toEqual({
      lapsteel: 'D6',
    });
  });

  it('accordage par défaut de l’instrument si rien n’est enregistré', () => {
    localStorage.setItem('app-user-guitar-type', JSON.stringify('ukulele'));
    const { container } = render(<App />);
    expect(noteLabels(container, OPEN)).toEqual(['G', 'C', 'E', 'A']);
  });

  it('corde à vide hors de la gamme : affichée sans couleur de degré', () => {
    localStorage.setItem('app-user-mode', JSON.stringify('majorPentatonic'));
    const { container } = render(<App />);
    // Accordage standard, C pentatonique majeure : le si (B) n'est pas dans la gamme
    const b = container.querySelector<HTMLElement>('.viewer button[data-note="B3"][data-fret="0"]');
    expect(b?.dataset.inMode).toBe('false');
    expect(b?.style.getPropertyValue('--note-bg')).toBe('');
  });

  it('gaucher : le manche passe en miroir, et le choix est gardé', () => {
    const { container, unmount } = render(<App />);
    const openX = () => parseFloat(container.querySelector<HTMLElement>(OPEN)?.style.left ?? '');
    expect(openX()).toBeLessThan(50);
    fireEvent.change(screen.getByLabelText('Orientation'), { target: { value: 'left' } });
    expect(openX()).toBeGreaterThan(50);
    unmount();
    expect(JSON.parse(localStorage.getItem('app-user-lefty') ?? 'false')).toBe(true);
  });

  it('la palette change la couleur des pastilles', () => {
    const { container } = render(<App />);
    // C chromatique : la quinte (G) sur la corde de sol à vide
    const g = () =>
      container
        .querySelector<HTMLElement>('.viewer button[data-note="G3"][data-fret="0"]')
        ?.style.getPropertyValue('--note-bg');
    expect(g()).toBe('#4A90E2');
    fireEvent.change(screen.getByLabelText('Note colors'), { target: { value: 'degree' } });
    expect(g()).toBe('#62B85A');
  });

  it('bois et espacement des frettes : appliqués au manche', () => {
    const { container } = render(<App />);
    fireEvent.change(screen.getByLabelText('Wood'), { target: { value: 'maple' } });
    expect(container.querySelector<HTMLElement>('.viewer')?.dataset.wood).toBe('maple');
    const fretGaps = () => {
      const x = Array.from(container.querySelectorAll<HTMLElement>('.viewer div[data-fret]')).map(
        (el) => parseFloat(el.style.left)
      );
      return [x[1] - x[0], x[20] - x[19]];
    };
    const [first, last] = fretGaps();
    expect(first).toBeGreaterThan(last * 2);
    fireEvent.change(screen.getByLabelText('Fret spacing'), { target: { value: 'regular' } });
    const [a, b] = fretGaps();
    expect(a).toBeCloseTo(b);
  });
});
