// client/src/index.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './redux/store';
import App from './App';
import LoadingSpinner from './components/common/LoadingSpinner';

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <Provider store={store}>
    <PersistGate loading={<div className="flex h-screen items-center justify-center"><LoadingSpinner size={60} color="#DC2626" /></div>} persistor={persistor}>
      <App />
    </PersistGate>
  </Provider>
);