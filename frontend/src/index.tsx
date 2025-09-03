import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Initialiser les utilitaires de debugging
import { logger } from './utils/logger';
import fetchInterceptor from './utils/fetchInterceptor';

// Installer l'intercepteur fetch pour logger toutes les requêtes
fetchInterceptor.install();

// Configuration du logger pour l'environnement
if (process.env.NODE_ENV === 'development') {
  logger.info('INIT', '🔧 Mode développement - Logs détaillés activés');
  fetchInterceptor.configure({
    logRequests: true,
    logResponses: true,
    logErrors: true,
    logBodies: true,
    timeout: 1200000 // 2 minutes pour les analyses complètes
  });
} else {
  logger.info('INIT', '🚀 Mode production - Logs d\'erreur uniquement');
  fetchInterceptor.configure({
    logRequests: false,
    logResponses: false,
    logErrors: true,
    logBodies: false,
    timeout: 1200000 // 2 minutes pour les analyses complètes même en production
  });
}

// Logger les informations de l'environnement
logger.info('INIT', '🌍 Informations d\'environnement', {
  nodeEnv: process.env.NODE_ENV,
  userAgent: navigator.userAgent,
  url: window.location.href,
  timestamp: new Date().toISOString(),
  reactVersion: React.version
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
