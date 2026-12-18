import { GIVE_UP_MS, land, launch, launchScript, LAUNCHED, type LaunchPage } from './launch';

function page(overrides: Partial<LaunchPage> = {}): LaunchPage & { run: () => void } {
  const store = new Map<string, string>();
  let pending: (() => void) | null = null;
  return {
    root: document.createElement('html'),
    installed: true,
    session: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v) },
    online: true,
    controlled: true,
    later: (then) => (pending = then),
    run: () => pending?.(),
    ...overrides,
  };
}

describe('launch', () => {
  it('covers the installed app and holds it for the update check', () => {
    const p = page();
    launch(p, LAUNCHED, GIVE_UP_MS);
    expect(p.root.dataset.launch).toBe('');
    expect(p.root.dataset.update).toBe('pending');
  });

  it('shows nothing in a browser tab', () => {
    const p = page({ installed: false });
    launch(p, LAUNCHED, GIVE_UP_MS);
    expect('launch' in p.root.dataset).toBe(false);
  });

  it('shows once per tab', () => {
    const p = page();
    launch(p, LAUNCHED, GIVE_UP_MS);
    delete p.root.dataset.launch;
    launch(p, LAUNCHED, GIVE_UP_MS);
    expect('launch' in p.root.dataset).toBe(false);
  });

  it('does not wait for a check offline or at the first install', () => {
    for (const p of [page({ online: false }), page({ controlled: false })]) {
      launch(p, LAUNCHED, GIVE_UP_MS);
      expect(p.root.dataset.launch).toBe('');
      expect('update' in p.root.dataset).toBe(false);
    }
  });

  it('gives up after the deadline', () => {
    const p = page();
    launch(p, LAUNCHED, GIVE_UP_MS);
    p.run();
    expect('launch' in p.root.dataset).toBe(false);
    expect('update' in p.root.dataset).toBe(false);
  });

  it('serializes into a self-contained script', () => {
    const script = launchScript();
    expect(script).toContain(JSON.stringify(LAUNCHED));
    expect(() => new Function(script)).not.toThrow();
  });
});

describe('land', () => {
  it('lands at once when no check holds the launch', () => {
    const root = document.createElement('html');
    root.dataset.launch = '';
    land(root);
    expect('launch' in root.dataset).toBe(false);
  });

  it('waits for the update check to end', async () => {
    const root = document.createElement('html');
    root.dataset.launch = '';
    root.dataset.update = 'checking';
    land(root);
    expect(root.dataset.launch).toBe('');
    delete root.dataset.update;
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect('launch' in root.dataset).toBe(false);
  });
});
