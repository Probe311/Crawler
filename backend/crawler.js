const axios = require('axios');
const cheerio = require('cheerio');
const { logger } = require('./utils/logger');
const config = require('./config');
const { Analysis, PageResult, GlobalMetrics } = require('./database/models');

// Services d'analyse
const BasicSEOService = require('./services/BasicSEOService');
const PageSpeedService = require('./services/PageSpeedService');
const AIService = require('./services/AIService');
const LighthouseService = require('./services/LighthouseService');
const ValidationService = require('./services/ValidationService');
const SecurityService = require('./services/SecurityService');
const ImageOptimizationService = require('./services/ImageOptimizationService');

/**
 * Crawler - Léger et intelligent
 * Utilise des APIs externes et des services optimisés
 */
class Crawler {
  constructor() {
    this.services = {
      basicSEO: new BasicSEOService(),
      pageSpeed: new PageSpeedService(),
      lighthouse: new LighthouseService(),
      validation: new ValidationService(),
      security: new SecurityService(),
      imageOptimization: new ImageOptimizationService(),
      ai: new AIService()
    };
    
    this.visitedUrls = new Set();
    this.discoveredUrls = new Set();
    this.userAgent = config.crawler.userAgent;
    this.logger = logger.child({ component: 'Crawler' });
  }

  async initialize() {
    this.logger.info('Initialisation du Crawler');
    
    // Initialiser tous les services
    for (const [name, service] of Object.entries(this.services)) {
      try {
        await service.initialize();
        this.logger.info(`Service ${name} initialisé`);
      } catch (error) {
        this.logger.warn(`Erreur initialisation service ${name}`, { error: error.message });
      }
    }
    
    this.logger.info('Crawler initialisé');
  }

  /**
   * Analyse complète d'un site
   * FORCE LE MODE COMPLET - Ignore les paramètres frontend
   */
  async crawlSite(url, options = {}) {
    const analysisId = Math.random().toString(36).substring(7);
    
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
      uxAnalysis: true,
      ...options // Garder les options spécifiques du backend
    };
    
    this.logger.info(`🚀 [ANALYSIS:${analysisId}] FORCING COMPLETE ANALYSIS: ${url}`, {
      originalOptions: options,
      forcedOptions
    });
    
    try {
      // Créer l'analyse en base avec le mode forcé
      const analysis = await Analysis.create({
        url,
        mode: 'complete', // Toujours 'complete'
        status: 'running',
        startedAt: new Date(),
        options: forcedOptions
      });

      this.logger.info(`📊 [ANALYSIS:${analysisId}] Analyse créée: ${analysis.id}`);

      // Découvrir les URLs du site avec le maximum forcé
      const urls = await this._discoverUrls(url, forcedOptions.maxPages);
      
      // Mettre à jour le nombre total de pages
      await analysis.update({ totalPages: urls.length });
      
      this.logger.info(`🔍 [ANALYSIS:${analysisId}] ${urls.length} pages découvertes`);

      // Analyser chaque page
      const results = [];
      const maxConcurrent = config.crawler.maxConcurrent;
      
      for (let i = 0; i < urls.length; i += maxConcurrent) {
        const batch = urls.slice(i, i + maxConcurrent);
        const batchResults = await Promise.allSettled(
          batch.map(url => this._analyzePage(url, analysis.id, forcedOptions))
        );
        
        // Traiter les résultats du batch
        for (const result of batchResults) {
          if (result.status === 'fulfilled') {
            results.push(result.value);
            await this._savePageResult(result.value, analysis.id);
          } else {
            this.logger.error('Erreur analyse page', { 
              error: result.reason.message,
              analysisId: analysis.id 
            });
          }
        }
        
        // Mettre à jour le progrès
        const progress = Math.round(((i + batch.length) / urls.length) * 100);
        await analysis.update({ 
          analyzedPages: i + batch.length,
          progress 
        });
        
        this.logger.info(`📈 [ANALYSIS:${analysisId}] Progrès: ${progress}%`);
      }

      // Calculer les métriques globales
      const globalMetrics = this._calculateGlobalMetrics(results);
      await this._saveGlobalMetrics(globalMetrics, analysis.id);

      // Finaliser l'analyse
      await analysis.update({
        status: 'completed',
        completedAt: new Date(),
        progress: 100
      });

      this.logger.info(`✅ [ANALYSIS:${analysisId}] Analyse terminée: ${results.length} pages analysées`);

      return {
        analysisId: analysis.id,
        results,
        globalMetrics,
        summary: {
          totalPages: urls.length,
          analyzedPages: results.length,
          averageScore: globalMetrics.averageScore,
          duration: new Date() - analysis.startedAt
        }
      };

    } catch (error) {
      this.logger.error(`❌ [ANALYSIS:${analysisId}] Erreur analyse`, { error: error.message });
      throw error;
    }
  }

  /**
   * Découvre les URLs d'un site
   * Sans limite de pages si maxPages est null
   */
  async _discoverUrls(startUrl, maxPages) {
    const urls = new Set([startUrl]);
    const toVisit = [startUrl];
    const visited = new Set();
    const hasLimit = maxPages !== null && maxPages > 0;

    while (toVisit.length > 0 && (!hasLimit || urls.size < maxPages)) {
      const currentUrl = toVisit.shift();
      
      if (visited.has(currentUrl)) continue;
      visited.add(currentUrl);

      try {
        const pageUrls = await this._extractUrls(currentUrl);
        
        for (const url of pageUrls) {
          if (hasLimit && urls.size >= maxPages) break;
          
          if (this._isValidUrl(url, startUrl)) {
            urls.add(url);
            if (!visited.has(url)) {
              toVisit.push(url);
            }
          }
        }
      } catch (error) {
        this.logger.warn(`Erreur extraction URLs: ${currentUrl}`, { error: error.message });
      }
    }

    this.logger.info(`🔍 Découverte terminée: ${urls.size} pages trouvées${hasLimit ? ` (limite: ${maxPages})` : ' (sans limite)'}`);
    return Array.from(urls);
  }

  /**
   * Extrait les URLs d'une page
   */
  async _extractUrls(url) {
    try {
      const response = await axios.get(url, {
        timeout: config.crawler.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        }
      });

      const $ = cheerio.load(response.data);
      const urls = new Set();

      // Extraire les liens
      $('a[href]').each((i, el) => {
        const href = $(el).attr('href');
        if (href) {
          try {
            const absoluteUrl = new URL(href, url).href;
            urls.add(absoluteUrl);
          } catch (e) {
            // Ignorer les URLs invalides
          }
        }
      });

      return Array.from(urls);
    } catch (error) {
      this.logger.warn(`Erreur extraction URLs: ${url}`, { error: error.message });
      return [];
    }
  }

  /**
   * Vérifie si une URL est valide pour l'analyse
   */
  _isValidUrl(url, baseUrl) {
    try {
      const urlObj = new URL(url);
      const baseObj = new URL(baseUrl);
      
      // Même domaine
      if (urlObj.hostname !== baseObj.hostname) return false;
      
      // Pas de fragments
      if (urlObj.hash) return false;
      
      // Pas de paramètres de tracking
      const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'fbclid', 'gclid'];
      for (const param of trackingParams) {
        if (urlObj.searchParams.has(param)) return false;
      }
      
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Analyse une page individuelle
   * FORCE L'ANALYSE COMPLÈTE - Ignore les paramètres frontend
   */
  async _analyzePage(url, analysisId, options) {
    const pageId = Math.random().toString(36).substring(7);
    this.logger.debug(`🔍 [PAGE:${pageId}] FORCING COMPLETE PAGE ANALYSIS: ${url}`);
    
    try {
      // Récupérer le contenu HTML
      const response = await axios.get(url, {
        timeout: config.crawler.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        }
      });

      const html = response.data;
      const $ = cheerio.load(html);
      const loadTime = Date.now();

      // Extraire le contenu texte
      const content = $('body').text().replace(/\s+/g, ' ').trim();
      const title = $('title').first().text().trim();

      // FORCER L'ANALYSE COMPLÈTE - Tous les services en parallèle
      const [basicSEO, pageSpeed, aiAnalysis] = await Promise.allSettled([
        this.services.basicSEO.analyze(url, { mode: 'complete' }),
        this.services.pageSpeed.completeAnalyze(url),
        this.services.ai.completeAnalyze(content, { 
          includeRecommendations: true
        })
      ]);

      // Compiler les résultats
      const result = {
        url: response.request.res.responseUrl || url,
        title,
        description: $('meta[name="description"]').attr('content') || '',
        statusCode: response.status,
        loadTime: Date.now() - loadTime,
        score: 0,
        seoMetrics: {},
        performanceMetrics: {},
        accessibilityMetrics: {},
        contentMetrics: {},
        recommendations: [],
        errors: [],
        rawData: {}
      };

      // Traiter les résultats des services
      if (basicSEO.status === 'fulfilled') {
        result.seoMetrics = basicSEO.value.data;
        result.score = Math.round((result.score + basicSEO.value.data.score) / 2);
      } else {
        result.errors.push(`SEO: ${basicSEO.reason.message}`);
      }

      if (pageSpeed.status === 'fulfilled') {
        result.performanceMetrics = pageSpeed.value.data;
        if (pageSpeed.value.data.score) {
          result.score = Math.round((result.score + pageSpeed.value.data.score) / 2);
        }
      } else {
        result.errors.push(`Performance: ${pageSpeed.reason.message}`);
      }

      if (aiAnalysis.status === 'fulfilled') {
        result.contentMetrics = aiAnalysis.value.data;
        if (aiAnalysis.value.data.score) {
          result.score = Math.round((result.score + aiAnalysis.value.data.score) / 2);
        }
      } else {
        result.errors.push(`IA: ${aiAnalysis.reason.message}`);
      }

      // Générer les recommandations
      result.recommendations = this._generateRecommendations(result);

      this.logger.debug(`✅ [PAGE:${pageId}] Analyse terminée: ${result.score}/100`);
      
      return result;

    } catch (error) {
      this.logger.error(`❌ [PAGE:${pageId}] Erreur analyse`, { url, error: error.message });
      return {
        url,
        score: 0,
        errors: [error.message],
        statusCode: 0
      };
    }
  }

  /**
   * Sauvegarde un résultat de page
   */
  async _savePageResult(result, analysisId) {
    try {
      await PageResult.create({
        analysisId,
        url: result.url,
        title: result.title,
        description: result.description,
        statusCode: result.statusCode,
        loadTime: result.loadTime,
        score: result.score,
        seoMetrics: result.seoMetrics,
        performanceMetrics: result.performanceMetrics,
        accessibilityMetrics: result.accessibilityMetrics,
        contentMetrics: result.contentMetrics,
        recommendations: result.recommendations,
        errors: result.errors,
        rawData: result.rawData
      });
    } catch (error) {
      this.logger.error('Erreur sauvegarde résultat', { error: error.message });
    }
  }

  /**
   * Calcule les métriques globales
   */
  _calculateGlobalMetrics(results) {
    const validResults = results.filter(r => r.score > 0);
    
    if (validResults.length === 0) {
      return {
        averageScore: 0,
        totalIssues: 0,
        criticalIssues: 0,
        warnings: 0,
        seoScore: 0,
        performanceScore: 0,
        contentScore: 0
      };
    }

    const scores = validResults.map(r => r.score);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

    // Compter les problèmes
    let totalIssues = 0;
    let criticalIssues = 0;
    let warnings = 0;

    for (const result of validResults) {
      totalIssues += result.errors.length;
      totalIssues += result.recommendations.length;
      
      if (result.score < 50) criticalIssues++;
      else if (result.score < 80) warnings++;
    }

    // Calculer les scores par catégorie
    const seoScores = validResults.map(r => r.seoMetrics?.score || 0).filter(s => s > 0);
    const performanceScores = validResults.map(r => r.performanceMetrics?.score || 0).filter(s => s > 0);
    const contentScores = validResults.map(r => r.contentMetrics?.score || 0).filter(s => s > 0);

    return {
      averageScore,
      totalIssues,
      criticalIssues,
      warnings,
      seoScore: seoScores.length > 0 ? Math.round(seoScores.reduce((a, b) => a + b, 0) / seoScores.length) : 0,
      performanceScore: performanceScores.length > 0 ? Math.round(performanceScores.reduce((a, b) => a + b, 0) / performanceScores.length) : 0,
      contentScore: contentScores.length > 0 ? Math.round(contentScores.reduce((a, b) => a + b, 0) / contentScores.length) : 0,
      summary: {
        totalPages: results.length,
        analyzedPages: validResults.length,
        averageScore,
        bestScore: Math.max(...scores),
        worstScore: Math.min(...scores)
      }
    };
  }

  /**
   * Sauvegarde les métriques globales
   */
  async _saveGlobalMetrics(metrics, analysisId) {
    try {
      await GlobalMetrics.create({
        analysisId,
        ...metrics
      });
    } catch (error) {
      this.logger.error('Erreur sauvegarde métriques globales', { error: error.message });
    }
  }

  /**
   * Génère des recommandations basées sur les résultats
   */
  _generateRecommendations(result) {
    const recommendations = [];

    // Recommandations SEO
    if (result.seoMetrics?.title?.issues?.length > 0) {
      recommendations.push(...result.seoMetrics.title.issues);
    }
    if (result.seoMetrics?.description?.issues?.length > 0) {
      recommendations.push(...result.seoMetrics.description.issues);
    }

    // Recommandations Performance
    if (result.performanceMetrics?.lcp?.value > 2.5) {
      recommendations.push('LCP trop élevé - Optimiser le chargement des images principales');
    }
    if (result.performanceMetrics?.cls?.value > 0.1) {
      recommendations.push('CLS élevé - Éviter les décalages de mise en page');
    }

    // Recommandations générales
    if (result.score < 50) {
      recommendations.push('Score global faible - Audit complet recommandé');
    } else if (result.score < 80) {
      recommendations.push('Améliorations possibles pour optimiser le score');
    }

    return recommendations.slice(0, 10); // Limiter à 10 recommandations
  }

  /**
   * Analyse complète d'une seule page
   * FORCE L'ANALYSE COMPLÈTE - Ignore les paramètres frontend
   */
  async analyzeSinglePage(url, options = {}) {
    this.logger.info(`🔍 FORCING COMPLETE SINGLE PAGE ANALYSIS: ${url}`);
    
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
      uxAnalysis: true,
      ...options // Garder les options spécifiques du backend
    };
    
    try {
      const result = await this._analyzePage(url, null, forcedOptions);
      return {
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      this.logger.error('Erreur analyse page unique', { url, error: error.message });
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Nettoie les ressources
   */
  async cleanup() {
    this.logger.info('Nettoyage du Crawler');
    
    for (const [name, service] of Object.entries(this.services)) {
      try {
        await service.cleanup();
      } catch (error) {
        this.logger.warn(`Erreur nettoyage service ${name}`, { error: error.message });
      }
    }
  }
}

module.exports = Crawler;
