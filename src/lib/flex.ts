/**
 * `flex-grow` à donner à un élément pour qu'il atteigne `target` px, les `count - 1` autres
 * gardant `flex-grow: 1` (tous en `flex-basis: 0`) dans `total` px partagés. `fixed` : padding et
 * bordure de chaque élément, hors de la place répartie.
 * `null` si c'est impossible (cible plus large que la place, ou élément seul).
 */
export const growToFit = (
  target: number,
  total: number,
  count: number,
  fixed = 0
): number | null => {
  const shared = total - count * fixed;
  const own = target - fixed;
  return count > 1 && own < shared ? (own * (count - 1)) / (shared - own) : null;
};
