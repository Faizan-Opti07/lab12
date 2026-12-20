import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { CatalogProvider } from './context/CatalogContext';
import { StoreProvider } from './context/StoreContext';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CatalogProvider>
      <StoreProvider>
        <App />
      </StoreProvider>
    </CatalogProvider>
  </React.StrictMode>,
);
