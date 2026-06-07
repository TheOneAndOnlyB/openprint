import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Entry point: mount the React application into #root. This file is
// intentionally tiny — the main UI is implemented in `App.tsx` and
// imported here so the bootstrapping is obvious at a glance.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
