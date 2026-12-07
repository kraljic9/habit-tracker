import { StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element #root not found');
}

const globalForRoot = globalThis as typeof globalThis & {
  __habitlyRoot__?: Root;
};

const root =
  globalForRoot.__habitlyRoot__ ??
  (globalForRoot.__habitlyRoot__ = createRoot(container));

root.render(
  <StrictMode>
    <App />
  </StrictMode>
);