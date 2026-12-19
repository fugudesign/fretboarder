import { useCallback, useSyncExternalStore } from 'react';

/** Vrai tant que la media query correspond ; faux sans `matchMedia`. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );
  const matches = () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  return useSyncExternalStore(subscribe, matches, () => false);
}

/** Point d'arrêt du cadre desktop (docs/specs/refonte-ui.md). */
export const DESKTOP_QUERY = '(min-width: 1024px)';

/** Mobile en portrait : le manche passe à la verticale. */
export const PORTRAIT_QUERY = '(max-width: 1023px) and (orientation: portrait)';
