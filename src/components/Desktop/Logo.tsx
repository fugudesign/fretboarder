import { FC } from 'react';

/** Le picto « le o » : le médiator en contre-forme du o de Circular Black (docs/specs/refonte-ui.md). */
const Logo: FC<{ size?: number; className?: string }> = ({ size = 36, className }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 48 48"
    role="img"
    aria-label="FretBoarder"
  >
    <rect width="48" height="48" rx="10.8" fill="var(--olive)" />
    <path
      fill="var(--cream)"
      fillRule="evenodd"
      d="M24.0 11.27C16.83 11.27 11.22 16.54 11.22 23.99C11.22 31.45 16.83 36.77 24.0 36.77C31.20 36.77 36.77 31.45 36.77 23.99C36.77 16.54 31.20 11.27 24.0 11.27Z M24.0 31.0 C22.7 31.0 20.7 27.1 18.8 24.0 C17.5 21.5 18.3 18.2 24.0 18.2 C29.7 18.2 30.5 21.5 29.2 24.0 C27.3 27.1 25.3 31.0 24.0 31.0Z"
    />
  </svg>
);

export default Logo;
