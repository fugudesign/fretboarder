import { installPlatform } from './install';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0';

const env = (userAgent: string, maxTouchPoints = 5, standalone = false) => ({
  userAgent,
  maxTouchPoints,
  standalone,
});

describe('installPlatform', () => {
  it('iPhone et iPad (qui se présente comme un Mac tactile) : iOS', () => {
    expect(installPlatform(env(IPHONE))).toBe('ios');
    expect(installPlatform(env(IPAD))).toBe('ios');
  });

  it('Android', () => {
    expect(installPlatform(env(ANDROID))).toBe('android');
  });

  it('Mac sans écran tactile : rien', () => {
    expect(installPlatform(env(IPAD, 0))).toBeNull();
  });

  it('app déjà installée : rien', () => {
    expect(installPlatform(env(IPHONE, 5, true))).toBeNull();
    expect(installPlatform(env(ANDROID, 5, true))).toBeNull();
  });
});
