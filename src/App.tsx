import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Layout } from './components/Layout/Layout';
import { AppContextProvider } from './contexts/appContext';

/** Transitoire : garde les composants MUI en sombre jusqu'au retrait de MUI (lot 5 de la refonte). */
const muiTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#827717' },
    background: { default: 'var(--bg)' },
  },
  typography: { fontFamily: 'inherit' },
});

export function App() {
  return (
    <AppContextProvider>
      <ThemeProvider theme={muiTheme}>
        <Layout />
      </ThemeProvider>
    </AppContextProvider>
  );
}

export default App;
