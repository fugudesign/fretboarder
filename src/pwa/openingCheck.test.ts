import { reload } from './launch';
import {
  checkAtOpening,
  CHECK_TIMEOUT_MS,
  INSTALL_TIMEOUT_MS,
  SHOW_DELAY_MS,
  type Versions,
} from './openingCheck';

vi.mock('./launch', () => ({ reload: vi.fn() }));

class FakeWorker extends EventTarget {
  constructor(public state: ServiceWorkerState = 'installing') {
    super();
  }
  become(state: ServiceWorkerState) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

const step = () => document.documentElement.dataset.update;

function registration(opts: { found?: FakeWorker; updateMs?: number; already?: FakeWorker } = {}) {
  const reg = {
    installing: (opts.already ?? null) as FakeWorker | null,
    waiting: null,
    update: vi.fn(
      () =>
        new Promise<void>((resolve) =>
          setTimeout(() => {
            if (opts.found) reg.installing = opts.found;
            resolve();
          }, opts.updateMs ?? 0)
        )
    ),
  };
  return reg as unknown as ServiceWorkerRegistration & { update: ReturnType<typeof vi.fn> };
}

describe('checkAtOpening', () => {
  let versions: Versions;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(reload).mockClear();
    delete document.documentElement.dataset.update;
    versions = { updated: false, checking: false };
  });
  afterEach(() => vi.useRealTimers());

  it('ends quietly when there is nothing new and the network answers quickly', async () => {
    const check = checkAtOpening(registration({ updateMs: 100 }), versions);
    expect(step()).toBe('pending');
    await vi.advanceTimersByTimeAsync(100);
    await check;
    expect(step()).toBeUndefined();
    expect(versions.checking).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('shows the check only after the delay', async () => {
    void checkAtOpening(registration({ updateMs: 2000 }), versions);
    await vi.advanceTimersByTimeAsync(SHOW_DELAY_MS - 1);
    expect(step()).toBe('pending');
    await vi.advanceTimersByTimeAsync(1);
    expect(step()).toBe('checking');
  });

  it('gives way after the check timeout when nothing is found', async () => {
    void checkAtOpening(registration({ updateMs: 10000 }), versions);
    await vi.advanceTimersByTimeAsync(CHECK_TIMEOUT_MS);
    expect(step()).toBeUndefined();
    expect(versions.checking).toBe(false);
  });

  it('waits for a new version to take over, then reloads', async () => {
    const worker = new FakeWorker();
    void checkAtOpening(registration({ found: worker, updateMs: 500 }), versions);
    await vi.advanceTimersByTimeAsync(500);
    expect(step()).toBe('installing');
    // bien au-delà des 4 s de recherche : l'installation est attendue
    await vi.advanceTimersByTimeAsync(10000);
    expect(step()).toBe('installing');
    worker.become('activated');
    expect(reload).toHaveBeenCalledOnce();
    expect(versions.updated).toBe(true);
  });

  it('follows a version the browser is already installing, without asking again', async () => {
    const worker = new FakeWorker();
    const reg = registration({ already: worker });
    void checkAtOpening(reg, versions);
    await vi.advanceTimersByTimeAsync(0);
    expect(reg.update).not.toHaveBeenCalled();
    worker.become('activated');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('keeps the version on screen when the install fails', async () => {
    const worker = new FakeWorker();
    void checkAtOpening(registration({ found: worker }), versions);
    await vi.advanceTimersByTimeAsync(0);
    worker.become('redundant');
    expect(step()).toBeUndefined();
    expect(reload).not.toHaveBeenCalled();
  });

  it('gives way after the install timeout when the install stalls', async () => {
    void checkAtOpening(registration({ found: new FakeWorker() }), versions);
    await vi.advanceTimersByTimeAsync(INSTALL_TIMEOUT_MS);
    expect(step()).toBeUndefined();
    expect(reload).not.toHaveBeenCalled();
  });

  it('reloads at once when a new version took over while the page could not reload', async () => {
    versions.updated = true;
    await checkAtOpening(registration(), versions);
    expect(step()).toBe('installing');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('gives way when the check fails', async () => {
    const reg = registration();
    reg.update.mockRejectedValueOnce(new Error('offline'));
    await checkAtOpening(reg, versions);
    expect(step()).toBeUndefined();
  });
});
