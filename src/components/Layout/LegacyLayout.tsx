import { useMediaQuery, useTheme } from '@mui/material';

import Container from '@mui/material/Container';
import Box from '@mui/system/Box';
import Grid from '@mui/system/Unstable_Grid';
import clsx from 'clsx';
import { FC } from 'react';
import BottomNav from '../BottomNav/BottomNav';
import Navbar from '../Navbar/Navbar';
import ScaleSchema from '../ScaleSchema/ScaleSchema';
import Viewer from '../Viewer/Viewer';
import DisplayModeControl from '../controls/DisplayModeControl';
import NeckSettingsControl from '../controls/NeckSettingsControl';
import { useAppContext } from 'src/contexts/appContext';
import sx from './Layout.styles';

/** Cadre actuel, gardé sous 1024 px jusqu'au cadre mobile (lot 4 de docs/specs/refonte-ui.md). */
export const LegacyLayout: FC = () => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.up('sm'));
  const isMd = useMediaQuery(theme.breakpoints.up('md'));
  const { lefty } = useAppContext();

  return (
    <Box sx={sx.root}>
      <Navbar />
      <Container maxWidth="xl">
        <Grid container spacing={2} marginBottom={isMd ? 8 : 2}>
          <Grid xs={12}>
            <Container maxWidth="lg">
              <Grid
                xs={12}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
                padding={0}
              >
                <NeckSettingsControl />
                <DisplayModeControl />
              </Grid>
            </Container>
          </Grid>
          <Grid xs={12} display="flex" justifyContent="center">
            <Box className={clsx('scroller', { lefty })}>
              <Box className={clsx('viewerAdapt', { isSm, isMd })} sx={sx.mobileAdapt}>
                <Viewer />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
      <Container maxWidth="lg">
        <Grid container spacing={2} marginTop={isMd ? 5 : 3}>
          <Grid xs={12} display="flex">
            <Box className={clsx('scaleSchemaAdapt', { isSm, isMd })} sx={sx.mobileAdapt}>
              <ScaleSchema />
            </Box>
          </Grid>
        </Grid>
      </Container>
      <BottomNav />
    </Box>
  );
};
