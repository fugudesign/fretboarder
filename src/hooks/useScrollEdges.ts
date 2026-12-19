import { RefObject, useCallback, useEffect, useState } from 'react';

export type ScrollEdges = { start: boolean; end: boolean };

/**
 * Bords d'un contenu cachés par le défilement, sur un axe : de quoi poser un fondu de chaque côté
 * concerné. Renvoie aussi la mise à jour, à appeler au défilement et après un changement de taille.
 */
export const useScrollEdges = (ref: RefObject<HTMLElement | null>, vertical = false) => {
  const [edges, setEdges] = useState<ScrollEdges>({ start: false, end: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const [pos, view, total] = vertical
      ? [el.scrollTop, el.clientHeight, el.scrollHeight]
      : [el.scrollLeft, el.clientWidth, el.scrollWidth];
    const start = pos > 1;
    const end = pos + view < total - 1;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, [ref, vertical]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [ref, update]);

  return [edges, update] as const;
};
