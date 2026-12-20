import { PointerEvent, useCallback, useRef } from 'react';
import { DRAG_SLOP, shouldDismiss } from 'src/lib/drag';

type Drag = { start: number; last: number; lastTime: number; velocity: number };

/**
 * Tirer une feuille vers le bas pour la fermer. `ref` va sur la feuille, `handlers` sur la zone de
 * prise ; la feuille suit le doigt, puis se ferme (`onDismiss`, la sortie repart de la position
 * atteinte) ou revient en place.
 * `dragged()` dit si l'appui qui vient de finir était un glissé, pour ignorer le clic qui suit.
 * `reset()` oublie la position où on l'a lâchée (feuille rouverte pendant sa sortie).
 */
export const useDragToDismiss = <T extends HTMLElement>(onDismiss: () => void) => {
  const sheet = useRef<T>(null);
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    // Capturé par l'élément touché, pas par la zone : le doigt peut en sortir sans lâcher la
    // feuille, et un simple toucher sur la poignée reste un clic sur elle
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { start: e.clientY, last: e.clientY, lastTime: e.timeStamp, velocity: 0 };
    moved.current = false;
  };

  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    const el = sheet.current;
    if (!d || !el) return;
    if (!moved.current) {
      if (Math.abs(e.clientY - d.start) < DRAG_SLOP) return;
      moved.current = true;
      el.style.transition = 'none';
    }
    const dt = e.timeStamp - d.lastTime;
    if (dt > 0) d.velocity = (e.clientY - d.last) / dt;
    d.last = e.clientY;
    d.lastTime = e.timeStamp;
    el.style.transform = `translateY(${Math.max(0, e.clientY - d.start)}px)`;
  };

  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current;
    const el = sheet.current;
    drag.current = null;
    if (!d || !el || !moved.current) return;
    const distance = Math.max(0, e.clientY - d.start);
    if (e.type === 'pointerup' && shouldDismiss(distance, d.velocity, el.offsetHeight)) {
      return onDismiss();
    }
    el.style.transition = 'transform 220ms cubic-bezier(0.32, 0.72, 0, 1)';
    el.style.transform = '';
  };

  const reset = useCallback(() => {
    if (sheet.current) sheet.current.style.transform = '';
  }, []);

  return {
    ref: sheet,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
    dragged: () => moved.current,
    reset,
  };
};
