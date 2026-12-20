import {
  createContext,
  Dispatch,
  PropsWithChildren,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import { DisplayMode, DisplayModes, displayModes } from 'src/config/displayModes';
import { Interval, Mode, modeOf } from 'src/config/modes';
import necks, { neckTypes } from 'src/config/necks';
import { BaseNote } from 'src/config/notes';
import { PORTRAIT_QUERY, useMediaQuery } from 'src/hooks/useMediaQuery';
import { useStorage } from 'src/hooks/useStorage';
import { scaleOf } from 'src/lib/music';
import { Theme, Wood, woodOf } from 'src/config/neckSettings';
import { Palette } from 'src/lib/colors';
import { NeckLayout, neckLayout, Spacing } from 'src/lib/neck';
import { Language, Wording, wordings } from 'src/config/wording';
import { browserLanguage } from 'src/lib/language';

export type AppContextType = {
  // Neck
  type: NeckType;
  setType: Dispatch<SetStateAction<NeckType>>;
  config: NeckConfig;
  layout: NeckLayout;
  // Rendu du manche
  lefty: boolean;
  setLefty: Dispatch<SetStateAction<boolean>>;
  wood: Wood;
  setWood: Dispatch<SetStateAction<Wood>>;
  spacing: Spacing;
  setSpacing: Dispatch<SetStateAction<Spacing>>;
  palette: Palette;
  setPalette: Dispatch<SetStateAction<Palette>>;
  // Cadre
  theme: Theme;
  setTheme: Dispatch<SetStateAction<Theme>>;
  language: Language;
  setLanguage: Dispatch<SetStateAction<Language>>;
  /** Libellés de l'interface dans la langue choisie. */
  wording: Wording;
  /** Curseurs Longueur et Largeur du manche, en %. */
  neckLength: number;
  setNeckLength: Dispatch<SetStateAction<number>>;
  neckWidth: number;
  setNeckWidth: Dispatch<SetStateAction<number>>;
  /** Volet tonique / gamme déplié (desktop). */
  drawerOpen: boolean;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
  // Tunnings
  tunings: Tunings;
  tuning: Tuning;
  setTuning: (tuning: Tuning) => void;
  // Tonic
  tonic: BaseNote | '';
  setTonic: Dispatch<SetStateAction<BaseNote | ''>>;
  // Display mode
  displayModes: DisplayModes;
  displayMode: DisplayMode | '';
  setDisplayMode: Dispatch<SetStateAction<DisplayMode | ''>>;
  // Mode
  mode: Mode | '';
  setMode: Dispatch<SetStateAction<Mode | ''>>;
  modeNotes: BaseNote[];
  modeIntervals: Interval[];
};

/** Accordage choisi par instrument (clé dans `NeckConfig.tunings`). */
type TuningIds = Partial<Record<NeckType, string>>;

/** Reprend les anciennes clés `app-user-<instrument>-tuning` (objet Tuning complet). */
const migrateLegacyTunings = (): TuningIds =>
  neckTypes.reduce<TuningIds>((ids, type) => {
    const legacyKey = `app-user-${type}-tuning`;
    try {
      const legacy = JSON.parse(localStorage.getItem(legacyKey) ?? 'null') as Tuning | null;
      const { tunings } = necks[type];
      const id = legacy && Object.keys(tunings).find((k) => tunings[k].name === legacy.name);
      if (id) ids[type] = id;
    } catch {
      // ancienne valeur illisible : ignorée
    }
    return ids;
  }, {});

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppContextProvider = ({ children }: PropsWithChildren) => {
  const [type, setType] = useStorage<NeckType>('app-user-guitar-type', 'guitar');
  const config = necks[type];
  const [tuningIds, setTuningIds] = useStorage<TuningIds>('app-user-tunings', migrateLegacyTunings);
  const [tonic, setTonic] = useStorage<BaseNote | ''>('app-user-tonic', 'C');
  const [storedMode, setMode] = useStorage<Mode | ''>('app-user-mode', 'chromatic');
  const mode = modeOf(storedMode);
  const [displayMode, setDisplayMode] = useStorage<DisplayMode | ''>(
    'app-user-display-mode',
    'note'
  );

  const [lefty, setLefty] = useStorage<boolean>('app-user-lefty', false);
  const [storedWood, setWood] = useStorage<Wood>('app-user-wood', 'dark');
  const wood = woodOf(storedWood);
  const [spacing, setSpacing] = useStorage<Spacing>('app-user-spacing', 'realistic');
  const [palette, setPalette] = useStorage<Palette>('app-user-palette', 'tension');

  const [theme, setTheme] = useStorage<Theme>('app-user-theme', 'dark');
  const [storedLanguage, setLanguage] = useStorage<Language>('app-user-language', () =>
    browserLanguage()
  );
  // Valeur stockée inconnue : anglais
  const language: Language = storedLanguage in wordings ? storedLanguage : 'en';
  const wording = wordings[language];
  const [neckLength, setNeckLength] = useStorage<number>('app-user-neck-length', 100);
  const [neckWidth, setNeckWidth] = useStorage<number>('app-user-neck-width', 100);
  const [drawerOpen, setDrawerOpen] = useStorage<boolean>('app-user-drawer', true);

  // Variables CSS du thème : src/theme.css
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const { tunings } = config;
  const tuning = tunings[tuningIds[type] ?? ''] ?? tunings[config.defaults.tuning];
  const setTuning = useCallback(
    (t: Tuning) => {
      const id = Object.keys(tunings).find((k) => tunings[k].name === t.name);
      if (id) setTuningIds((ids) => ({ ...ids, [type]: id }));
    },
    [tunings, type, setTuningIds]
  );

  const strings = tuning.notes.length;
  // Manche vertical en portrait, sous le point d'arrêt desktop (docs/specs/refonte-ui.md)
  const vertical = useMediaQuery(PORTRAIT_QUERY);
  const layout = useMemo(
    () =>
      neckLayout({
        frets: config.frets.count,
        strings,
        markers: config.markers.numbers,
        onFret: config.onFret,
        spacing,
        lefty,
        vertical,
      }),
    [config, strings, spacing, lefty, vertical]
  );

  const scale = useMemo(() => (tonic && mode ? scaleOf(tonic, mode) : []), [tonic, mode]);
  const modeNotes = useMemo(() => scale.map((d) => d.note), [scale]);
  const modeIntervals = useMemo(() => scale.map((d) => d.interval), [scale]);

  return (
    <AppContext.Provider
      value={{
        type,
        setType,
        config,
        layout,
        lefty,
        setLefty,
        wood,
        setWood,
        spacing,
        setSpacing,
        palette,
        setPalette,
        theme,
        setTheme,
        language,
        setLanguage,
        wording,
        neckLength,
        setNeckLength,
        neckWidth,
        setNeckWidth,
        drawerOpen,
        setDrawerOpen,
        tuning,
        setTuning,
        tunings,
        tonic,
        setTonic,
        mode,
        setMode,
        modeNotes,
        modeIntervals,
        displayModes,
        displayMode,
        setDisplayMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error(`useAppContext must be used within a AppContextProvider.`);
  }
  return context;
};
