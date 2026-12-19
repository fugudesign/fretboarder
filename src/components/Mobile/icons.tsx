import { FC, ReactNode } from 'react';
import { GearIcon, Icon } from '../Desktop/icons';

/** Panneaux de la barre mobile (docs/specs/refonte-ui.md, mise en page mobile). */
export type Panel = 'tools' | 'instrument' | 'scale' | 'legend' | 'display' | 'settings';
export const panels: Panel[] = ['tools', 'instrument', 'scale', 'legend', 'display', 'settings'];

const panelPaths: Record<Exclude<Panel, 'settings'>, ReactNode> = {
  tools: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </>
  ),
  // Guitare : caisse en 8 (deux cercles unis), rosace, manche et tête, à 45°
  instrument: (
    <>
      <path d="M7.95 12.02A3.2 3.2 0 1 1 11.98 16.05A4.5 4.5 0 1 1 7.95 12.02Z" />
      <circle cx="8" cy="16" r="1.3" />
      <path d="M12.6 11.4L18.4 5.6" />
      <rect x="18" y="2.2" width="3" height="4.6" rx="1" transform="rotate(45 19.5 4.5)" />
    </>
  ),
  scale: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  legend: (
    <>
      <circle cx="6" cy="7" r="2" />
      <circle cx="6" cy="12" r="2" />
      <circle cx="6" cy="17" r="2" />
      <path d="M11 7h8M11 12h8M11 17h6" />
    </>
  ),
  display: (
    <>
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
};

export const PanelIcon: FC<{ panel: Panel }> = ({ panel }) =>
  panel === 'settings' ? (
    <GearIcon />
  ) : (
    <Icon size={22} stroke={1.7}>
      {panelPaths[panel]}
    </Icon>
  );

export const FullscreenIcon: FC<{ exit?: boolean }> = ({ exit }) => (
  <Icon size={18} stroke={1.9}>
    <path
      d={exit ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'}
    />
  </Icon>
);
