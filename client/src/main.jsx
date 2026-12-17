import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { Provider } from 'react-redux';
import store from './app/store';
import { Toaster } from 'react-hot-toast';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <UserProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--color-paper-2)',
                color: 'var(--color-ink)',
                border: '1px solid var(--color-rule-2)',
                borderRadius: '10px',
                padding: '12px 16px',
                fontSize: '0.875rem',
                fontFamily: 'var(--font-body)',
              },
              duration: 3000,
            }}
          />
        </UserProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
