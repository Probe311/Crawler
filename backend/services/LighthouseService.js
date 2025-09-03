const BaseService = require('./BaseService');
const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');
const config = require('../config');

/**
 * Service Lighthouse - Audit de performance local
 * Alternative gratuite à Google PageSpeed Insights
 */
class LighthouseService extends BaseService {
  constructor() {
    super('lighthouse', { enabled: true });
    this.chrome = null;
  }

  async _initialize() {
    this.logger.info('Service Lighthouse initialisé');
  }

  async _analyze(url, options = {}) {
    const startTime = Date.now();
    
    try {
      // Lancer Chrome
      this.chrome = await chromeLauncher.launch({
        chromeFlags: [
          '--headless',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ]
      });

      const lighthouseOptions = {
        port: this.chrome.port,
        output: 'json',
        onlyCategories: options.categories || ['performance', 'accessibility', 'best-practices', 'seo'],
        formFactor: options.formFactor || 'mobile', // mobile ou desktop
        throttling: options.throttling || {
          rttMs: 40,
          throughputKbps: 10240,
          cpuSlowdownMultiplier: 1,
          requestLatencyMs: 0,
          downloadThroughputKbps: 0,
          uploadThroughputKbps: 0
        },
        screenEmulation: {
          mobile: options.formFactor === 'mobile',
          width: options.formFactor === 'mobile' ? 375 : 1350,
          height: options.formFactor === 'mobile' ? 667 : 940,
          deviceScaleFactor: options.formFactor === 'mobile' ? 2 : 1,
          disabled: false
        },
        emulatedUserAgent: options.formFactor === 'mobile' 
          ? 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36'
          : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Safari/537.36'
      };

      this.logger.debug('Lancement audit Lighthouse', { url, options: lighthouseOptions });

      // Exécuter Lighthouse
      const results = await lighthouse(url, lighthouseOptions);

      // Fermer Chrome
      await this.chrome.kill();

      const duration = Date.now() - startTime;

      // Extraire les métriques principales
      const metrics = this._extractMetrics(results.lhr);
      
      // Extraire les audits
      const audits = this._extractAudits(results.lhr);
      
      // Calculer les scores
      const scores = this._extractScores(results.lhr);

      return {
        scores,
        metrics,
        audits,
        lighthouseVersion: results.lhr.lighthouseVersion,
        userAgent: results.lhr.userAgent,
        requestedUrl: results.lhr.requestedUrl,
        finalUrl: results.lhr.finalUrl,
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      if (this.chrome) {
        await this.chrome.kill();
      }
      throw new Error(`Erreur Lighthouse: ${error.message}`);
    }
  }

  _extractMetrics(lhr) {
    const metrics = {};
    
    // Core Web Vitals
    if (lhr.audits) {
      // Largest Contentful Paint
      if (lhr.audits['largest-contentful-paint']) {
        metrics.lcp = {
          value: lhr.audits['largest-contentful-paint'].numericValue / 1000,
          score: lhr.audits['largest-contentful-paint'].score
        };
      }

      // First Input Delay
      if (lhr.audits['max-potential-fid']) {
        metrics.fid = {
          value: lhr.audits['max-potential-fid'].numericValue,
          score: lhr.audits['max-potential-fid'].score
        };
      }

      // Cumulative Layout Shift
      if (lhr.audits['cumulative-layout-shift']) {
        metrics.cls = {
          value: lhr.audits['cumulative-layout-shift'].numericValue,
          score: lhr.audits['cumulative-layout-shift'].score
        };
      }

      // First Contentful Paint
      if (lhr.audits['first-contentful-paint']) {
        metrics.fcp = {
          value: lhr.audits['first-contentful-paint'].numericValue / 1000,
          score: lhr.audits['first-contentful-paint'].score
        };
      }

      // Speed Index
      if (lhr.audits['speed-index']) {
        metrics.speedIndex = {
          value: lhr.audits['speed-index'].numericValue / 1000,
          score: lhr.audits['speed-index'].score
        };
      }

      // Time to Interactive
      if (lhr.audits['interactive']) {
        metrics.tti = {
          value: lhr.audits['interactive'].numericValue / 1000,
          score: lhr.audits['interactive'].score
        };
      }

      // Total Blocking Time
      if (lhr.audits['total-blocking-time']) {
        metrics.tbt = {
          value: lhr.audits['total-blocking-time'].numericValue,
          score: lhr.audits['total-blocking-time'].score
        };
      }
    }

    return metrics;
  }

  _extractAudits(lhr) {
    const audits = {
      passed: [],
      failed: [],
      warnings: []
    };

    if (lhr.audits) {
      Object.values(lhr.audits).forEach(audit => {
        if (audit.score === null) return;

        const auditInfo = {
          id: audit.id,
          title: audit.title,
          description: audit.description,
          score: audit.score,
          displayValue: audit.displayValue,
          details: audit.details
        };

        if (audit.score >= 0.9) {
          audits.passed.push(auditInfo);
        } else if (audit.score >= 0.5) {
          audits.warnings.push(auditInfo);
        } else {
          audits.failed.push(auditInfo);
        }
      });
    }

    return audits;
  }

  _extractScores(lhr) {
    return {
      performance: lhr.categories?.performance?.score || 0,
      accessibility: lhr.categories?.accessibility?.score || 0,
      bestPractices: lhr.categories?.['best-practices']?.score || 0,
      seo: lhr.categories?.seo?.score || 0,
      progressiveWebApp: lhr.categories?.pwa?.score || 0
    };
  }

  async _cleanup() {
    if (this.chrome) {
      await this.chrome.kill();
    }
  }
}

module.exports = LighthouseService;
