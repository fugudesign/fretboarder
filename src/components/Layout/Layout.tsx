import { FC } from 'react';
import { DESKTOP_QUERY, useMediaQuery } from 'src/hooks/useMediaQuery';
import DesktopLayout from '../Desktop/DesktopLayout';
import MobileLayout from '../Mobile/MobileLayout';

export const Layout: FC = () =>
  useMediaQuery(DESKTOP_QUERY) ? <DesktopLayout /> : <MobileLayout />;
