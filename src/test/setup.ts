/*
 * Environnement des tests (jsdom).
 *
 * - matchMedia : absent de jsdom ; évalue les `min-width` sur window.innerWidth (1024 par défaut,
 *   donc le cadre desktop). Un test passe en mobile avec `window.innerWidth = 800`.
 * - <dialog> : showModal / close manquent à jsdom.
 */
window.matchMedia = (query: string) => {
  const min = /min-width:\s*(\d+)px/.exec(query);
  const max = /max-width:\s*(\d+)px/.exec(query);
  const w = window.innerWidth;
  const matches = (!min || w >= Number(min[1])) && (!max || w <= Number(max[1]));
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
