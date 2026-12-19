/*
 * Environnement des tests (jsdom).
 *
 * - matchMedia : absent de jsdom ; évalue `min-width` / `max-width` sur window.innerWidth (1024 par
 *   défaut, donc le cadre desktop) et `orientation` sur innerWidth / innerHeight. Un test passe en
 *   mobile paysage avec `window.innerWidth = 800`, en portrait avec innerWidth 390, innerHeight 844.
 * - <dialog> : showModal / close manquent à jsdom.
 */
window.matchMedia = (query: string) => {
  const min = /min-width:\s*(\d+)px/.exec(query);
  const max = /max-width:\s*(\d+)px/.exec(query);
  const orientation = /orientation:\s*(portrait|landscape)/.exec(query);
  const w = window.innerWidth;
  const portrait = window.innerHeight >= w;
  const matches =
    (!min || w >= Number(min[1])) &&
    (!max || w <= Number(max[1])) &&
    (!orientation || (orientation[1] === 'portrait') === portrait);
  return {
    matches,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  };
};

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
