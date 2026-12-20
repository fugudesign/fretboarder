import { Layout } from './components/Layout/Layout';
import { AppContextProvider } from './contexts/appContext';

export function App() {
  return (
    <AppContextProvider>
      <Layout />
    </AppContextProvider>
  );
}

export default App;
