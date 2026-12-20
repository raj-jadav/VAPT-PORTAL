import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0f1629',
            color: '#e2e8f0',
            border: '1px solid #1e2d4a',
            borderRadius: '8px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#00ff88', secondary: '#0f1629' } },
          error: { iconTheme: { primary: '#ff6b6b', secondary: '#0f1629' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
