import { fireEvent, render, screen, within } from '@testing-library/react';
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

/** Bouton d'un choix segmenté (groupe `aria-pressed`). */
const pick = (group: string, option: string) =>
  within(screen.getByRole('group', { name: group })).getByRole('button', { name: option });

const openSettings = () => fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

const NOTES = '.viewer button[data-fret]';
const OPEN = '.viewer button[data-fret="0"]';
const FRETTED = '.viewer button[data-in-mode="true"]:not([data-fret="0"])';

describe('App (rendu)', () => {
  beforeEach(() => {
    localStorage.clear();
    // Cadre desktop (src/test/setup.ts)
    window.innerWidth = 1024;
  });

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

  it('légende : les degrés de la gamme à partir de la tonique', () => {
    localStorage.setItem('app-user-tonic', JSON.stringify('D'));
    localStorage.setItem('app-user-mode', JSON.stringify('majorPentatonic'));
    render(<App />);
    const legend = screen.getByRole('region', { name: 'Scale degrees' });
    const degrees = Array.from(legend.children).map((el) => el.textContent);
    expect(degrees).toEqual([
      'TDTonic',
      '2EMajor second',
      '3F♯Major third',
      '5APerfect fifth',
      '6BMajor sixth',
    ]);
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
    openSettings();
    fireEvent.click(pick('Note colors', 'By degree'));
    expect(g()).toBe('#62B85A');
  });

  it('bois et espacement des frettes : appliqués au manche', () => {
    const { container } = render(<App />);
    openSettings();
    fireEvent.click(pick('Wood', 'Light'));
    expect(container.querySelector<HTMLElement>('.viewer')?.dataset.wood).toBe('light');
    const fretGaps = () => {
      const x = Array.from(container.querySelectorAll<HTMLElement>('.viewer div[data-fret]')).map(
        (el) => parseFloat(el.style.left)
      );
      return [x[1] - x[0], x[20] - x[19]];
    };
    const [first, last] = fretGaps();
    expect(first).toBeGreaterThan(last * 2);
    fireEvent.click(pick('Fret spacing', 'Even'));
    const [a, b] = fretGaps();
    expect(a).toBeCloseTo(b);
  });

  it('bandeau : titre de la gamme, tonique et gamme choisies dans le volet', () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('C Chromatic');
    fireEvent.click(pick('Tonic', 'A'));
    fireEvent.change(screen.getByRole('combobox', { name: 'Scale' }), {
      target: { value: 'minorPentatonic' },
    });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('A Minor Pentatonic');
    expect(new Set(noteLabels(container, FRETTED))).toEqual(new Set(['A', 'C', 'D', 'E', 'G']));
  });

  it('bandeau : instrument et accordage', () => {
    const { container } = render(<App />);
    fireEvent.change(screen.getByLabelText('Instrument'), { target: { value: 'ukulele' } });
    expect(noteLabels(container, OPEN)).toEqual(['G', 'C', 'E', 'A']);
    fireEvent.change(screen.getByLabelText('Instrument'), { target: { value: 'lapsteel' } });
    fireEvent.change(screen.getByLabelText('Tuning'), { target: { value: 'D6' } });
    expect(JSON.parse(localStorage.getItem('app-user-tunings') ?? '{}')).toMatchObject({
      lapsteel: 'D6',
    });
  });

  it('volet : la poignée le replie, et le choix est gardé', () => {
    const { unmount } = render(<App />);
    const handle = screen.getByRole('button', { name: 'Collapse the scale settings' });
    fireEvent.click(handle);
    expect(screen.queryByRole('group', { name: 'Tonic' })).toBeNull();
    expect(handle.getAttribute('aria-expanded')).toBe('false');
    unmount();
    render(<App />);
    expect(screen.queryByRole('group', { name: 'Tonic' })).toBeNull();
  });

  it('notes ou intervalles', () => {
    const { container } = render(<App />);
    fireEvent.click(pick('Notes or intervals', 'Intervals'));
    const open = container.querySelector<HTMLElement>('.viewer button[data-note="E2"]');
    expect(open?.textContent).toBe('3');
  });

  it('curseur Largeur : écart entre les cordes', () => {
    render(<App />);
    const neck = screen.getByRole('region', { name: 'Neck' });
    expect(neck.style.getPropertyValue('--string-gap')).toBe('38px');
    fireEvent.change(screen.getByLabelText('Neck width'), { target: { value: '150' } });
    expect(neck.style.getPropertyValue('--string-gap')).toBe('57px');
    fireEvent.change(screen.getByLabelText('Neck length'), { target: { value: '200' } });
    expect(neck.style.getPropertyValue('--neck-length')).toBe('200%');
    expect(JSON.parse(localStorage.getItem('app-user-neck-width') ?? '0')).toBe(150);
  });

  it('réglages : thème clair', () => {
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');
    openSettings();
    fireEvent.click(pick('Theme', 'Light'));
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('onglet à venir : écran « bientôt », sans manche', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Chords' }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Chords');
    expect(screen.getByRole('region', { name: 'Chords' })).toBeTruthy();
    expect(container.querySelector('.viewer')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Neck' }));
    expect(container.querySelector('.viewer')).toBeTruthy();
  });

  it('sous 1024 px : l’ancien cadre, en attendant le cadre mobile', () => {
    window.innerWidth = 800;
    const { container } = render(<App />);
    expect(screen.queryByRole('navigation', { name: 'Features' })).toBeNull();
    expect(container.querySelectorAll(OPEN)).toHaveLength(6);
  });

  it('bois enregistré sous son ancien nom : repris en teinte', () => {
    localStorage.setItem('app-user-wood', JSON.stringify('rosewood'));
    const { container } = render(<App />);
    expect(container.querySelector<HTMLElement>('.viewer')?.dataset.wood).toBe('medium');
  });
});
