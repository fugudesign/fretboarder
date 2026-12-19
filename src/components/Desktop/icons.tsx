import { FC, ReactNode } from 'react';

export type Tab = 'neck' | 'chords' | 'progressions' | 'harmony' | 'tuner';
export const tabs: Tab[] = ['neck', 'chords', 'progressions', 'harmony', 'tuner'];

export const Icon: FC<{ size: number; stroke?: number; children: ReactNode }> = ({
  size,
  stroke = 1.8,
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const tabPaths: Record<Tab, ReactNode> = {
  neck: <path d="M3 8h18M3 12h18M3 16h18M8 5v14M14 5v14" />,
  chords: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <circle cx="9.5" cy="9" r="1.6" />
      <circle cx="14.5" cy="14" r="1.6" />
    </>
  ),
  progressions: (
    <>
      <path d="M4 6h9M4 12h16M4 18h6" />
      <circle cx="17" cy="6" r="2" />
    </>
  ),
  harmony: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="4" r="1.6" />
      <path d="M12 12l5-3" />
    </>
  ),
  tuner: (
    <>
      <path d="M4 17a8 8 0 0 1 16 0" />
      <path d="M12 17l4-6" />
    </>
  ),
};

export const TabIcon: FC<{ tab: Tab }> = ({ tab }) => <Icon size={18}>{tabPaths[tab]}</Icon>;

export const GearIcon: FC = () => (
  <Icon size={22} stroke={1.7}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Icon>
);

export const CloseIcon: FC = () => (
  <Icon size={16} stroke={2}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
