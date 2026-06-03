import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import { App } from './App';
import { DBProvider } from './contexts/DBContext';
import { AuthProvider } from './contexts/AuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DBProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </DBProvider>
  </StrictMode>
);
