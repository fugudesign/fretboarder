import * as ReactDOM from 'react-dom/client';

import { StrictMode } from 'react';
import App from './App';
import { land } from './pwa/launch';
import { registerServiceWorker } from './pwa/register';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);

land();
if (import.meta.env.PROD) registerServiceWorker();
