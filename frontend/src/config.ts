// Configuration des URLs d'API selon l'environnement
const config = {
  // URL de base de l'API
  API_BASE_URL: process.env.NODE_ENV === 'production' 
    ? '/api'  // En production, l'API est servie sur le même domaine avec le préfixe /api
    : 'http://localhost:10000/api', // En développement local
  
  // URLs spécifiques des endpoints
  endpoints: {
    crawl: '/crawl',
    aiStatus: '/ai-status',
    analyzePage: '/analyze-page',
    export: '/export',
    health: '/health'
  }
};

// Helper pour construire l'URL complète d'un endpoint
export const getApiUrl = (endpoint: keyof typeof config.endpoints): string => {
  return `${config.API_BASE_URL}${config.endpoints[endpoint]}`;
};

export default config;
