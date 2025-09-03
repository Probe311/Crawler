const BaseService = require('./BaseService');
const axios = require('axios');
const config = require('../config');

/**
 * Service Google PageSpeed Insights
 * Utilise l'API officielle pour les métriques de performance
 */
class PageSpeedService extends BaseService {
  constructor() {
    super('pagespeed', {
      enabled: config.services.pageSpeed.enabled,
      apiKey: config.services.pageSpeed.apiKey
    });
    
    this.apiKey = config.services.pageSpeed.apiKey;
    this.baseUrl = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
  }

  async _initialize() {
    if (!this.apiKey) {
      throw new Error('Clé API Google PageSpeed manquante');
    }
    
    this.logger.info('Service PageSpeed initialisé', { 
      hasApiKey: !!this.apiKey 
    });
  }

  async _analyze(url, options = {}) {
    const params = {
      url: url,
      key: this.apiKey,
      strategy: options.strategy || 'mobile', // mobile ou desktop
      category: options.category || 'performance', // performance, accessibility, best-practices, seo
      locale: options.locale || 'fr',
      utm_source: 'seo-crawler'
    };

    // Ajouter des paramètres optionnels
    if (options.category) {
      params.category = options.category;
    }

    try {
      this.logger.debug('Requête PageSpeed API', { url, params: { ...params, key: '[HIDDEN]' } });
      
      const response = await axios.get(this.baseUrl, { 
        params,
        timeout: 30000
      });

      if (response.status !== 200) {
        throw new Error(`PageSpeed API retourne ${response.status}`);
      }

      const data = response.data;
      
      // Extraire les métriques principales
      const metrics = this._extractMetrics(data);
      
      // Extraire les audits
      const audits = this._extractAudits(data);
      
      // Calculer le score global
      const score = this._calculateScore(data);

      return {
        score,
        metrics,
        audits,
        lighthouseVersion: data.lighthouseResult?.lighthouseVersion,
        userAgent: data.lighthouseResult?.userAgent,
        requestedUrl: data.lighthouseResult?.requestedUrl,
        finalUrl: data.lighthouseResult?.finalUrl,
        rawData: data
      };

    } catch (error) {
      if (error.response) {
        // Erreur de l'API
        const errorMessage = error.response.data?.error?.message || error.message;
        throw new Error(`PageSpeed API Error: ${errorMessage}`);
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('PageSpeed API timeout');
      } else {
        throw new Error(`Erreur PageSpeed: ${error.message}`);
      }
    }
  }

  _extractMetrics(data) {
    const lighthouseResult = data.lighthouseResult;
    if (!lighthouseResult) return {};

    const metrics = {};
    
    // Core Web Vitals
    if (lighthouseResult.audits) {
      // Largest Contentful Paint
      if (lighthouseResult.audits['largest-contentful-paint']) {
        metrics.lcp = {
          value: lighthouseResult.audits['largest-contentful-paint'].numericValue / 1000, // Convertir en secondes
          score: lighthouseResult.audits['largest-contentful-paint'].score,
          displayValue: lighthouseResult.audits['largest-contentful-paint'].displayValue
        };
      }

      // First Input Delay
      if (lighthouseResult.audits['max-potential-fid']) {
        metrics.fid = {
          value: lighthouseResult.audits['max-potential-fid'].numericValue / 1000,
          score: lighthouseResult.audits['max-potential-fid'].score,
          displayValue: lighthouseResult.audits['max-potential-fid'].displayValue
        };
      }

      // Cumulative Layout Shift
      if (lighthouseResult.audits['cumulative-layout-shift']) {
        metrics.cls = {
          value: lighthouseResult.audits['cumulative-layout-shift'].numericValue,
          score: lighthouseResult.audits['cumulative-layout-shift'].score,
          displayValue: lighthouseResult.audits['cumulative-layout-shift'].displayValue
        };
      }

      // First Contentful Paint
      if (lighthouseResult.audits['first-contentful-paint']) {
        metrics.fcp = {
          value: lighthouseResult.audits['first-contentful-paint'].numericValue / 1000,
          score: lighthouseResult.audits['first-contentful-paint'].score,
          displayValue: lighthouseResult.audits['first-contentful-paint'].displayValue
        };
      }

      // Speed Index
      if (lighthouseResult.audits['speed-index']) {
        metrics.speedIndex = {
          value: lighthouseResult.audits['speed-index'].numericValue / 1000,
          score: lighthouseResult.audits['speed-index'].score,
          displayValue: lighthouseResult.audits['speed-index'].displayValue
        };
      }

      // Time to Interactive
      if (lighthouseResult.audits['interactive']) {
        metrics.tti = {
          value: lighthouseResult.audits['interactive'].numericValue / 1000,
          score: lighthouseResult.audits['interactive'].score,
          displayValue: lighthouseResult.audits['interactive'].displayValue
        };
      }

      // Total Blocking Time
      if (lighthouseResult.audits['total-blocking-time']) {
        metrics.tbt = {
          value: lighthouseResult.audits['total-blocking-time'].numericValue,
          score: lighthouseResult.audits['total-blocking-time'].score,
          displayValue: lighthouseResult.audits['total-blocking-time'].displayValue
        };
      }
    }

    return metrics;
  }

  _extractAudits(data) {
    const lighthouseResult = data.lighthouseResult;
    if (!lighthouseResult?.audits) return {};

    const audits = {
      passed: [],
      failed: [],
      warnings: []
    };

    for (const [key, audit] of Object.entries(lighthouseResult.audits)) {
      if (audit.score === null) continue;

      const auditInfo = {
        id: key,
        title: audit.title,
        description: audit.description,
        score: audit.score,
        displayValue: audit.displayValue,
        details: audit.details
      };

      if (audit.score === 1) {
        audits.passed.push(auditInfo);
      } else if (audit.score === 0) {
        audits.failed.push(auditInfo);
      } else {
        audits.warnings.push(auditInfo);
      }
    }

    return audits;
  }

  _calculateScore(data) {
    const lighthouseResult = data.lighthouseResult;
    if (!lighthouseResult?.categories?.performance?.score) {
      return null;
    }

    return Math.round(lighthouseResult.categories.performance.score * 100);
  }

  /**
   * Analyse rapide avec seulement les métriques essentielles
   */
  async quickAnalyze(url) {
    return this.analyze(url, { 
      strategy: 'mobile',
      category: 'performance'
    });
  }

  /**
   * Analyse complète avec toutes les catégories
   */
  async completeAnalyze(url) {
    const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
    const results = {};

    for (const category of categories) {
      try {
        const result = await this.analyze(url, { 
          strategy: 'mobile',
          category 
        });
        results[category] = result;
      } catch (error) {
        this.logger.warn(`Erreur analyse catégorie ${category}`, { 
          url, 
          error: error.message 
        });
        results[category] = { success: false, error: error.message };
      }
    }

    return results;
  }
}

module.exports = PageSpeedService;
