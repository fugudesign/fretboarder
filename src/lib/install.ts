export type InstallPlatform = 'ios' | 'android';

type Env = { userAgent: string; maxTouchPoints: number; standalone: boolean };

/**
 * Plateforme dont on affiche les instructions d'installation ; `null` si l'app est déjà installée
 * ou hors mobile. L'iPad (iPadOS 13+) se présente comme un Mac : repéré par l'écran tactile.
 */
export const installPlatform = ({ userAgent, maxTouchPoints, standalone }: Env) => {
  if (standalone) return null;
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (/macintosh/.test(ua) && maxTouchPoints > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return null;
};
