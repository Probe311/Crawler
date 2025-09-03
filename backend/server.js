const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const Joi = require('joi');

// Configuration et services
const config = require('./config');
const { logger, logRequest } = require('./utils/logger');
const { initializeDatabase, closeDatabase } = require('./database/models');
const Crawler = require('./crawler');

// Initialisation du serveur
const app = express();
const crawler = new Crawler();

// Middleware de sécurité
app.use(helmet(config.security.helmet));

// CORS
app.use(cors(config.security.cors));

// Compression
app.use(compression());

// Rate limiting
const limiter = rateLimit(config.security.rateLimit);
app.use('/api/', limiter);

// Logging
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(logRequest);

// Parsing JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Validation des schémas
const schemas = {
  crawl: Joi.object({
    url: Joi.string().uri().required(),
    maxPages: Joi.number().integer().min(1).max(100).default(25),
    mode: Joi.string().valid('quick', 'standard', 'complete').default('standard'),
    options: Joi.object().default({})
  }),
  
  analyzePage: Joi.object({
    url: Joi.string().uri().required(),
    options: Joi.object().default({})
  })
};

// Middleware de validation
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }
    next();
  };
};

// Routes de santé
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Route racine
app.get('/', (req, res) => {
  res.json({
    name: 'SEO Crawler',
    version: '1.0.0',
    description: 'Crawler SEO léger et intelligent',
    endpoints: {
      health: '/health',
      crawl: '/api/crawl',
      analyzePage: '/api/analyze-page',
      analyses: '/api/analyses',
      stats: '/api/stats',
      services: '/api/services/status'
    }
  });
});

// API Routes

/**
 * POST /api/crawl
 * Analyse complète d'un site
 * FORCE LE MODE COMPLET - Ignore les paramètres frontend
 */
app.post('/api/crawl', validate(schemas.crawl), async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { url } = req.body;
    
         // FORCER L'ANALYSE COMPLÈTE - Ignorer les paramètres frontend
     const forcedOptions = {
       mode: 'complete',
       maxPages: null, // Pas de limite de pages
       includeSubdomains: true,
      imageAnalysis: true,
      accessibilityTest: true,
      lighthouseAudit: true,
      aiAnalysis: true,
      deepAnalysis: true,
      performanceAnalysis: true,
      seoAnalysis: true,
      contentAnalysis: true,
      uxAnalysis: true
    };
    
    logger.info('🚀 FORCING COMPLETE ANALYSIS', { 
      url, 
      originalParams: req.body,
      forcedOptions 
    });
    
    const result = await crawler.crawlSite(url, forcedOptions);
    
    const duration = Date.now() - startTime;
    
    res.json({
      success: true,
      data: result,
      meta: {
        duration,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Erreur analyse site', { error: error.message, duration });
    
    res.status(500).json({
      success: false,
      error: error.message,
      meta: {
        duration,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * POST /api/analyze-page
 * Analyse d'une page unique
 * FORCE L'ANALYSE COMPLÈTE - Ignore les paramètres frontend
 */
app.post('/api/analyze-page', validate(schemas.analyzePage), async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { url } = req.body;
    
    // FORCER L'ANALYSE COMPLÈTE - Ignorer les paramètres frontend
    const forcedOptions = {
      mode: 'complete',
      includeSubdomains: true,
      imageAnalysis: true,
      accessibilityTest: true,
      lighthouseAudit: true,
      aiAnalysis: true,
      deepAnalysis: true,
      performanceAnalysis: true,
      seoAnalysis: true,
      contentAnalysis: true,
      uxAnalysis: true
    };
    
    logger.info('🚀 FORCING COMPLETE PAGE ANALYSIS', { 
      url, 
      originalParams: req.body,
      forcedOptions 
    });
    
    const result = await crawler.analyzeSinglePage(url, forcedOptions);
    
    const duration = Date.now() - startTime;
    
    res.json({
      success: true,
      data: result.data,
      meta: {
        duration,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Erreur analyse page', { error: error.message, duration });
    
    res.status(500).json({
      success: false,
      error: error.message,
      meta: {
        duration,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * GET /api/analyses
 * Liste des analyses
 */
app.get('/api/analyses', async (req, res) => {
  try {
    const { Analysis } = require('./database/models');
    const { page = 1, limit = 20 } = req.query;
    
    const offset = (page - 1) * limit;
    
    const analyses = await Analysis.findAndCountAll({
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    res.json({
      success: true,
      data: {
        analyses: analyses.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: analyses.count,
          pages: Math.ceil(analyses.count / limit)
        }
      }
    });
    
  } catch (error) {
    logger.error('Erreur récupération analyses', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/analyses/:id
 * Détails d'une analyse
 */
app.get('/api/analyses/:id', async (req, res) => {
  try {
    const { Analysis, PageResult, GlobalMetrics } = require('./database/models');
    const { id } = req.params;
    
    const analysis = await Analysis.findByPk(id, {
      include: [
        {
          model: PageResult,
          as: 'pages',
          order: [['score', 'DESC']]
        },
        {
          model: GlobalMetrics,
          as: 'metrics'
        }
      ]
    });
    
    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analyse non trouvée'
      });
    }
    
    res.json({
      success: true,
      data: analysis
    });
    
  } catch (error) {
    logger.error('Erreur récupération analyse', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/stats
 * Statistiques globales
 */
app.get('/api/stats', async (req, res) => {
  try {
    const { Analysis, PageResult, GlobalMetrics } = require('./database/models');
    const { Op } = require('sequelize');
    
    // Statistiques de base
    const totalAnalyses = await Analysis.count();
    const completedAnalyses = await Analysis.count({ where: { status: 'completed' } });
    const runningAnalyses = await Analysis.count({ where: { status: 'running' } });
    const totalPages = await PageResult.count();
    
    // Score moyen
    const avgScoreResult = await GlobalMetrics.findOne({
      attributes: [[require('sequelize').fn('AVG', require('sequelize').col('averageScore')), 'avgScore']]
    });
    const averageScore = avgScoreResult ? Math.round(avgScoreResult.getDataValue('avgScore') * 100) / 100 : 0;
    
    // Taux de succès
    const successRate = totalAnalyses > 0 ? Math.round((completedAnalyses / totalAnalyses) * 100) : 0;
    
    // Problèmes
    const criticalIssues = await GlobalMetrics.sum('criticalIssues') || 0;
    const warnings = await GlobalMetrics.sum('warnings') || 0;
    
    res.json({
      success: true,
      data: {
        totalAnalyses,
        completedAnalyses,
        runningAnalyses,
        totalPages,
        averageScore,
        successRate,
        criticalIssues,
        warnings,
        lastUpdated: new Date().toISOString()
      }
    });
    
  } catch (error) {
    logger.error('Erreur récupération statistiques', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/services/status
 * Statut des services
 */
app.get('/api/services/status', async (req, res) => {
  try {
    const services = {};
    
    // Statut des services du crawler
    for (const [name, service] of Object.entries(crawler.services)) {
      services[name] = {
        enabled: service.enabled,
        available: service.isAvailable(),
        initialized: service.initialized
      };
      
      // Informations spéciales pour l'IA
      if (name === 'ai') {
        services[name].providers = service.getProvidersInfo();
      }
    }
    
    res.json({
      success: true,
      services,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Erreur statut services', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/crawl-simple
 * Version simplifiée du crawl pour le frontend
 */
app.post('/api/crawl-simple', validate(schemas.crawl), async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { url } = req.body;
    
    // Créer un ID de run unique
    const runId = require('uuid').v4();
    
    // Démarrer l'analyse en arrière-plan
    crawler.crawlSite(url, { mode: 'complete' })
      .then(result => {
        logger.info('✅ Analyse terminée avec succès', { runId, url });
      })
      .catch(error => {
        logger.error('❌ Erreur analyse', { runId, url, error: error.message });
      });
    
    const duration = Date.now() - startTime;
    
    res.json({
      success: true,
      runId,
      message: 'Analyse démarrée avec succès',
      meta: {
        duration,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Erreur lancement analyse', { error: error.message, duration });
    
    res.status(500).json({
      success: false,
      error: error.message,
      meta: {
        duration,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * GET /api/runs/:id
 * Statut d'un run d'analyse
 */
app.get('/api/runs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Pour l'instant, retourner un statut simulé
    // TODO: Implémenter la vraie gestion des runs
    const mockRun = {
      id,
      status: 'running',
      processedPages: Math.floor(Math.random() * 10) + 1,
      maxPages: 25,
      results: [],
      summary: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: mockRun
    });
    
  } catch (error) {
    logger.error('Erreur récupération run', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/runs/:id/continue
 * Continuer un run interrompu
 */
app.post('/api/runs/:id/continue', async (req, res) => {
  try {
    const { id } = req.params;
    
    // TODO: Implémenter la vraie continuation des runs
    logger.info('🔄 Continuation du run', { runId: id });
    
    res.json({
      success: true,
      message: 'Continuation du run lancée',
      runId: id
    });
    
  } catch (error) {
    logger.error('Erreur continuation run', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/results/:id
 * Détails d'un résultat
 */
app.get('/api/results/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // TODO: Implémenter la vraie récupération des résultats
    const mockResult = {
      id,
      url: 'https://example.com',
      score: 85,
      metrics: {
        performance: 90,
        accessibility: 85,
        seo: 80,
        bestPractices: 90
      },
      issues: [],
      recommendations: [],
      createdAt: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: mockResult
    });
    
  } catch (error) {
    logger.error('Erreur récupération résultat', { error: error.message });
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Gestion des erreurs 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint non trouvé',
    availableEndpoints: [
      'GET /health',
      'POST /api/crawl',
      'POST /api/analyze-page',
      'GET /api/analyses',
      'GET /api/analyses/:id',
      'GET /api/stats',
      'GET /api/services/status'
    ]
  });
});

// Gestion des erreurs globales
app.use((error, req, res, next) => {
  logger.error('Erreur serveur', { 
    error: error.message, 
    stack: error.stack,
    url: req.originalUrl,
    method: req.method
  });
  
  res.status(500).json({
    success: false,
    error: 'Erreur interne du serveur',
    message: config.nodeEnv === 'development' ? error.message : undefined
  });
});

// Initialisation et démarrage
async function startServer() {
  try {
    // Initialiser la base de données
    const dbInitialized = await initializeDatabase();
    if (!dbInitialized) {
      throw new Error('Impossible d\'initialiser la base de données');
    }
    
    // Initialiser le crawler
    await crawler.initialize();
    
    // Démarrer le serveur
    const server = app.listen(config.port, () => {
      logger.info('🚀 Serveur démarré', {
        port: config.port,
        environment: config.nodeEnv,
        version: '1.0.0'
      });
      
      console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    SEO Crawler                               ║
║                    Léger et Intelligent                      ║
╠══════════════════════════════════════════════════════════════╣
║  🌐 Serveur: http://localhost:${config.port}                    ║
║  📊 Santé: http://localhost:${config.port}/health              ║
║  🔧 API: http://localhost:${config.port}/api/                  ║
║  📈 Version: 1.0.0                                           ║
║  🌍 Environnement: ${config.nodeEnv}                          ║
╚══════════════════════════════════════════════════════════════╝
      `);
    });
    
    // Gestion de l'arrêt propre
    const gracefulShutdown = async (signal) => {
      logger.info(`Signal ${signal} reçu, arrêt en cours...`);
      
      server.close(async () => {
        logger.info('Serveur HTTP fermé');
        
        try {
          await crawler.cleanup();
          await closeDatabase();
          logger.info('Arrêt propre terminé');
          process.exit(0);
        } catch (error) {
          logger.error('Erreur lors de l\'arrêt', { error: error.message });
          process.exit(1);
        }
      });
    };
    
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    logger.error('Erreur démarrage serveur', { error: error.message });
    process.exit(1);
  }
}

// Démarrer le serveur
startServer();
