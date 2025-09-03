#!/usr/bin/env node

const app = require('./backend/server');
const config = require('./backend/config');

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log(`🚀 SEO Crawler API démarré sur le port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 CORS Origin: ${config.corsOrigin}`);
  console.log(`🛡️  Rate limiting activé: ${config.rateLimits.max} req/${config.rateLimits.windowMs/1000}s`);
});

// Gestion propre de l'arrêt du processus
process.on('SIGTERM', () => {
  console.log('🛑 Signal SIGTERM reçu, arrêt du serveur...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Signal SIGINT reçu, arrêt du serveur...');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Exception non capturée:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesse rejetée non gérée à', promise, 'raison:', reason);
  process.exit(1);
});
