import { FC } from 'react';
import { DESKTOP_QUERY, useMediaQuery } from 'src/hooks/useMediaQuery';
import DesktopLayout from '../Desktop/DesktopLayout';
import { LegacyLayout } from './LegacyLayout';

export const Layout: FC = () =>
  useMediaQuery(DESKTOP_QUERY) ? <DesktopLayout /> : <LegacyLayout />;
