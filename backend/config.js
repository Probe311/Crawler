require('dotenv').config();

const config = {
  // Configuration serveur
  port: process.env.PORT || 10000,
  nodeEnv: process.env.NODE_ENV || 'production',
  
  // Base de données
  database: {
    host: process.env.DB_HOST || 'localhost',
    name: process.env.DB_NAME || 'crawler',
    password: process.env.DB_PASSWORD || '',
    user: process.env.DB_USER || 'root',
    port: process.env.DB_PORT || 3306,
    dialect: process.env.NODE_ENV === 'development' ? 'sqlite' : 'mysql',
    storage: process.env.NODE_ENV === 'development' ? './database/crawler_dev.sqlite' : undefined,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  
  // Clés API IA
  ai: {
    mistral: process.env.MISTRAL_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    groq: process.env.GROQ_API_KEY,
    openrouter: process.env.OPENROUTER_API_KEY
  },
  
  // Services externes
  services: {
    // Google APIs
    pageSpeed: {
      apiKey: process.env.GOOGLE_PAGESPEED_API_KEY,
      enabled: !!process.env.GOOGLE_PAGESPEED_API_KEY
    },
    searchConsole: {
      serviceAccount: process.env.GOOGLE_SEARCH_CONSOLE_SERVICE_ACCOUNT,
      enabled: !!process.env.GOOGLE_SEARCH_CONSOLE_SERVICE_ACCOUNT
    },
    
    // Microsoft Clarity
    clarity: {
      projectId: process.env.CLARITY_PROJECT_ID,
      apiKey: process.env.CLARITY_API_KEY,
      enabled: !!(process.env.CLARITY_PROJECT_ID && process.env.CLARITY_API_KEY)
    }
  },
  
  // Configuration crawler
  crawler: {
    maxPages: process.env.CRAWLER_MAX_PAGES ? parseInt(process.env.CRAWLER_MAX_PAGES) : 50,
    maxConcurrent: 5,
    timeout: 30000,
    userAgent: 'SEO-Crawler/1.0',
    retryAttempts: 2,
    retryDelay: 1000,
    
    // Modes d'analyse
    modes: {
      quick: {
        maxPages: process.env.CRAWLER_MAX_PAGES ? parseInt(process.env.CRAWLER_MAX_PAGES) : 10,
        services: ['basic', 'performance', 'accessibility']
      },
      standard: {
        maxPages: process.env.CRAWLER_MAX_PAGES ? parseInt(process.env.CRAWLER_MAX_PAGES) : 25,
        services: ['basic', 'performance', 'accessibility', 'seo', 'content']
      },
      complete: {
        maxPages: process.env.CRAWLER_MAX_PAGES ? parseInt(process.env.CRAWLER_MAX_PAGES) : 50,
        services: ['basic', 'performance', 'accessibility', 'seo', 'content', 'advanced']
      }
    }
  },
  
  // Configuration SEO
  seo: {
    title: {
      minLength: 30,
      maxLength: 60,
      optimalLength: 50
    },
    description: {
      minLength: 120,
      maxLength: 160,
      optimalLength: 150
    },
    keywords: {
      maxDensity: 3.0,
      minOccurrences: 1
    }
  },
  
  // Configuration sécurité
  security: {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:10000',
      credentials: true
    },
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // 100 requêtes par fenêtre
    },
    helmet: {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"]
        }
      }
    }
  },
  
  // Configuration logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: 'json',
    transports: ['console', 'file']
  }
};

module.exports = config;
