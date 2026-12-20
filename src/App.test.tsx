import { fireEvent, render, screen, within } from '@testing-library/react';
import { play } from 'src/audio/player';
import App from './App';

// Web Audio est absent de jsdom : le lecteur est simulé
vi.mock('src/audio/player', () => ({ play: vi.fn() }));

// Plateforme d'installation : aucune par défaut (jsdom n'est ni iOS ni Android)
const install = vi.hoisted(() => ({ platform: null as 'ios' | 'android' | null }));
vi.mock('src/hooks/useInstallPrompt', () => ({ useInstallPrompt: () => install.platform }));
afterEach(() => {
  install.platform = null;
});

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
    window.innerHeight = 768;
  });

  it('affiche le manche avec les réglages par défaut (guitare, C chromatique)', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll(OPEN)).toHaveLength(6);
    // Chromatique : toutes les frettes (20) + corde à vide sur chaque corde
    expect(container.querySelectorAll(NOTES)).toHaveLength(6 * 21);
  });

  it('clic sur une pastille : la note jouée sur sa corde, avec le timbre de l’instrument', () => {
    localStorage.setItem('app-user-guitar-type', JSON.stringify('lapsteel'));
    const { container } = render(<App />);
    const open = container.querySelectorAll<HTMLButtonElement>(OPEN);
    fireEvent.click(open[1]);
    expect(play).toHaveBeenLastCalledWith('A2', 1, 'lapsteel');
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

  it('bandeau : chaque accordage affiche ses notes à vide', () => {
    render(<App />);
    const select = screen.getByLabelText<HTMLSelectElement>('Tuning');
    expect(select.options[0].text).toBe('Standard — E A D G B E');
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

  it('réglages : pas d’aide à l’installation hors mobile ou app installée', () => {
    render(<App />);
    openSettings();
    expect(screen.queryByText('Install the app')).toBeNull();
  });

  it('réglages : instructions d’installation iOS', () => {
    install.platform = 'ios';
    render(<App />);
    openSettings();
    const summary = screen.getByText('Install the app');
    const details = summary.closest('details');
    expect(details?.open).toBe(false);
    fireEvent.click(summary);
    expect(details?.open).toBe(true);
    expect(screen.getByText('Choose “Add to Home Screen”')).toBeTruthy();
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

  it('mode enregistré sous son ancienne orthographe : repris', () => {
    localStorage.setItem('app-user-mode', JSON.stringify('myxolidian'));
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('C Mixolydian');
  });

  it('bois enregistré sous son ancien nom : repris en teinte', () => {
    localStorage.setItem('app-user-wood', JSON.stringify('rosewood'));
    const { container } = render(<App />);
    expect(container.querySelector<HTMLElement>('.viewer')?.dataset.wood).toBe('medium');
  });
});

describe('App (langue)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.innerWidth = 1024;
    window.innerHeight = 768;
  });
  afterEach(() => vi.restoreAllMocks());

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;

  it('par défaut, la langue du navigateur : français', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('fr-FR');
    render(<App />);
    expect(title()).toBe('C Chromatique');
    expect(document.documentElement.lang).toBe('fr');
    expect(screen.getByRole('navigation', { name: 'Fonctions' })).toBeTruthy();
  });

  it('par défaut, anglais pour une autre langue', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE');
    render(<App />);
    expect(title()).toBe('C Chromatic');
    expect(document.documentElement.lang).toBe('en');
  });

  it('réglages : passage en français, et le choix est gardé', () => {
    render(<App />);
    openSettings();
    fireEvent.click(pick('Language', 'Français'));
    expect(title()).toBe('C Chromatique');
    expect(screen.getByRole('dialog', { name: 'Réglages' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('fr');
    expect(JSON.parse(localStorage.getItem('app-user-language') ?? '""')).toBe('fr');
  });

  it('langue enregistrée inconnue : anglais', () => {
    localStorage.setItem('app-user-language', JSON.stringify('xx'));
    render(<App />);
    expect(title()).toBe('C Chromatic');
    expect(document.documentElement.lang).toBe('en');
  });
});

describe('App mobile (rendu)', () => {
  beforeEach(() => {
    localStorage.clear();
    // Mobile paysage (src/test/setup.ts)
    window.innerWidth = 800;
    window.innerHeight = 400;
  });

  const bar = () => screen.getByRole('navigation', { name: 'Controls' });
  const openPanel = (name: string) => fireEvent.click(within(bar()).getByRole('button', { name }));

  it('en-tête : titre de la gamme, instrument · accordage, sans cadre desktop', () => {
    const { container } = render(<App />);
    expect(screen.queryByRole('navigation', { name: 'Features' })).toBeNull();
    const title = screen.getByRole('heading', { level: 1 }).textContent;
    expect(title).toContain('C Chromatic');
    expect(title).toContain('Guitar · ');
    expect(container.querySelectorAll(OPEN)).toHaveLength(6);
    expect(container.querySelector('.viewer [class*="vertical"]')).toBeNull();
  });

  it('chaque icône ouvre son panneau, et la referme', () => {
    render(<App />);
    for (const name of ['Tools', 'Instrument', 'Scale', 'Legend', 'Display', 'Settings']) {
      openPanel(name);
      expect(screen.getByRole('dialog', { name })).toBeTruthy();
      expect(within(bar()).getByRole('button', { name }).getAttribute('aria-expanded')).toBe(
        'true'
      );
    }
    openPanel('Settings');
    expect(screen.queryByRole('dialog')).toBeNull();
    openPanel('Legend');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('panneau Gamme : depuis le titre, tonique et gamme appliquées', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /C Chromatic/ }));
    fireEvent.click(pick('Tonic', 'D'));
    fireEvent.click(pick('Scale', 'Major Pentatonic'));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('D Major Pentatonic');
    expect(new Set(noteLabels(container, FRETTED))).toEqual(new Set(['D', 'E', 'F♯', 'A', 'B']));
  });

  it('panneau Instrument : instrument et orientation, rappelés sous le titre', () => {
    const { container } = render(<App />);
    openPanel('Instrument');
    fireEvent.click(pick('Instrument', 'Ukulele'));
    fireEvent.click(pick('Orientation', 'Left-handed'));
    expect(container.querySelectorAll(OPEN)).toHaveLength(4);
    const title = screen.getByRole('heading', { level: 1 }).textContent;
    expect(title).toContain('Ukulele');
    expect(title).toContain('Left-handed');
  });

  it('panneau Instrument : notes à vide sous chaque accordage', () => {
    render(<App />);
    openPanel('Instrument');
    const tunings = screen.getByRole('group', { name: 'Tuning' });
    expect(within(tunings).getByRole('button', { name: 'Drop D, D A D G B E' })).toBeTruthy();
  });

  it('panneau Légende : les degrés de la gamme', () => {
    localStorage.setItem('app-user-tonic', JSON.stringify('A'));
    localStorage.setItem('app-user-mode', JSON.stringify('minorPentatonic'));
    render(<App />);
    openPanel('Legend');
    const degrees = within(screen.getByRole('list', { name: 'Scale degrees' })).getAllByRole(
      'listitem'
    );
    expect(degrees.map((d) => d.textContent)).toEqual([
      'TATonic',
      'b3CMinor third',
      '4DPerfect fourth',
      '5EPerfect fifth',
      'b7GMinor seventh',
    ]);
  });

  it('panneau Affichage : intervalles et largeur du manche', () => {
    const { container } = render(<App />);
    openPanel('Display');
    fireEvent.click(pick('Show', 'Intervals'));
    expect(noteLabels(container, OPEN)).toEqual(['3', '6', '2', '5', '7', '3']);
    fireEvent.change(screen.getByRole('slider', { name: 'Neck width' }), {
      target: { value: '150' },
    });
    const scroller = screen.getByRole('region', { name: 'Neck' });
    expect(scroller.style.getPropertyValue('--string-gap')).toBe('54px');
  });

  it('Outils : fonctionnalité à venir, puis retour au manche', () => {
    const { container } = render(<App />);
    openPanel('Tools');
    fireEvent.click(screen.getByRole('button', { name: 'Chords' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('region', { name: 'Chords' })).toBeTruthy();
    expect(container.querySelector('.viewer')).toBeNull();
    openPanel('Tools');
    fireEvent.click(screen.getByRole('button', { name: 'Neck' }));
    expect(container.querySelector('.viewer')).toBeTruthy();
  });

  it('plein écran : titre et barre masqués, manche agrandi, bouton de sortie', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Neck in full screen' }));
    expect(screen.queryByRole('navigation', { name: 'Controls' })).toBeNull();
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    const scroller = screen.getByRole('region', { name: 'Neck' });
    expect(scroller.style.getPropertyValue('--string-gap')).toBe('46px');
    fireEvent.click(screen.getByRole('button', { name: 'Exit full screen' }));
    expect(bar()).toBeTruthy();
  });

  it('réglages : un panneau comme les autres, thème appliqué', () => {
    render(<App />);
    openPanel('Settings');
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy();
    fireEvent.click(pick('Theme', 'Light'));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('réglages : langue appliquée à la barre et aux panneaux', () => {
    render(<App />);
    openPanel('Settings');
    fireEvent.click(pick('Language', 'Français'));
    expect(screen.getByRole('dialog', { name: 'Réglages' })).toBeTruthy();
    const commandes = screen.getByRole('navigation', { name: 'Commandes' });
    expect(within(commandes).getByRole('button', { name: 'Gamme' })).toBeTruthy();
  });

  it('réglages : instructions d’installation Android, en français', () => {
    install.platform = 'android';
    localStorage.setItem('app-user-language', JSON.stringify('fr'));
    render(<App />);
    const bar = screen.getByRole('navigation', { name: 'Commandes' });
    fireEvent.click(within(bar).getByRole('button', { name: 'Réglages' }));
    expect(screen.getByText('Ouvrez le menu du navigateur (⋮)')).toBeTruthy();
  });

  it('portrait : manche vertical, plus d’écart entre les cordes', () => {
    window.innerWidth = 390;
    window.innerHeight = 844;
    const { container } = render(<App />);
    expect(container.querySelector('.viewer')?.className).toContain('vertical');
    const scroller = screen.getByRole('region', { name: 'Neck' });
    expect(scroller.style.getPropertyValue('--string-gap')).toBe('46px');
    expect(scroller.style.getPropertyValue('--neck-span')).toBe('1180px');
  });
});
