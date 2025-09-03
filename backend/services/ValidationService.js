const BaseService = require('./BaseService');
const htmlValidator = require('html-validator');
const cssValidator = require('css-validator');
const jsBeautify = require('js-beautify');
const htmlMinifier = require('html-minifier');
const cssMinify = require('css-minify');
const UglifyJS = require('uglify-js');
const axios = require('axios');
const cheerio = require('cheerio');
const config = require('../config');

/**
 * Service de validation - HTML, CSS, JS
 * Vérifie la qualité et l'optimisation du code
 */
class ValidationService extends BaseService {
  constructor() {
    super('validation', { enabled: true });
  }

  async _initialize() {
    this.logger.info('Service de validation initialisé');
  }

  async _analyze(url, options = {}) {
    const startTime = Date.now();
    
    try {
      // Récupérer le contenu de la page
      const response = await axios.get(url, {
        timeout: config.crawler.timeout,
        headers: {
          'User-Agent': config.crawler.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive'
        }
      });

      const html = response.data;
      const $ = cheerio.load(html);

      // Analyses parallèles
      const [
        htmlValidation,
        cssValidation,
        jsValidation,
        optimizationAnalysis
      ] = await Promise.all([
        this._validateHTML(html),
        this._validateCSS($),
        this._validateJavaScript($),
        this._analyzeOptimization(html, $)
      ]);

      const duration = Date.now() - startTime;

      return {
        html: htmlValidation,
        css: cssValidation,
        javascript: jsValidation,
        optimization: optimizationAnalysis,
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      throw new Error(`Erreur validation: ${error.message}`);
    }
  }

  async _validateHTML(html) {
    try {
      const options = {
        data: html,
        format: 'text',
        ignore: ['warning']
      };

      const result = await htmlValidator(options);
      
      const errors = [];
      const warnings = [];
      
      if (result.includes('Error:')) {
        const lines = result.split('\n');
        lines.forEach(line => {
          if (line.includes('Error:')) {
            errors.push(line.replace('Error:', '').trim());
          } else if (line.includes('Warning:')) {
            warnings.push(line.replace('Warning:', '').trim());
          }
        });
      }

      return {
        valid: errors.length === 0,
        errors,
        warnings,
        totalIssues: errors.length + warnings.length
      };

    } catch (error) {
      return {
        valid: false,
        errors: [`Erreur validation HTML: ${error.message}`],
        warnings: [],
        totalIssues: 1
      };
    }
  }

  async _validateCSS($) {
    const cssResults = [];
    const externalCSS = [];
    const inlineCSS = [];

    // CSS externe
    $('link[rel="stylesheet"]').each((i, elem) => {
      const href = $(elem).attr('href');
      if (href) {
        externalCSS.push(href);
      }
    });

    // CSS inline
    $('style').each((i, elem) => {
      const css = $(elem).html();
      if (css) {
        inlineCSS.push(css);
      }
    });

    // Valider CSS inline
    for (const css of inlineCSS) {
      try {
        const result = await cssValidator.validate(css);
        cssResults.push({
          type: 'inline',
          valid: result.valid,
          errors: result.errors || [],
          warnings: result.warnings || []
        });
      } catch (error) {
        cssResults.push({
          type: 'inline',
          valid: false,
          errors: [error.message],
          warnings: []
        });
      }
    }

    // Valider CSS externe (premier fichier seulement pour éviter les timeouts)
    if (externalCSS.length > 0) {
      try {
        const firstCSS = externalCSS[0];
        const cssResponse = await axios.get(firstCSS, { timeout: 10000 });
        const result = await cssValidator.validate(cssResponse.data);
        cssResults.push({
          type: 'external',
          url: firstCSS,
          valid: result.valid,
          errors: result.errors || [],
          warnings: result.warnings || []
        });
      } catch (error) {
        cssResults.push({
          type: 'external',
          url: externalCSS[0],
          valid: false,
          errors: [error.message],
          warnings: []
        });
      }
    }

    const totalErrors = cssResults.reduce((sum, r) => sum + r.errors.length, 0);
    const totalWarnings = cssResults.reduce((sum, r) => sum + r.warnings.length, 0);

    return {
      valid: totalErrors === 0,
      results: cssResults,
      externalFiles: externalCSS.length,
      inlineBlocks: inlineCSS.length,
      totalErrors,
      totalWarnings,
      totalIssues: totalErrors + totalWarnings
    };
  }

  async _validateJavaScript($) {
    const jsResults = [];
    const externalJS = [];
    const inlineJS = [];

    // JavaScript externe
    $('script[src]').each((i, elem) => {
      const src = $(elem).attr('src');
      if (src) {
        externalJS.push(src);
      }
    });

    // JavaScript inline
    $('script:not([src])').each((i, elem) => {
      const js = $(elem).html();
      if (js) {
        inlineJS.push(js);
      }
    });

    // Valider JavaScript inline
    for (const js of inlineJS) {
      try {
        const result = UglifyJS.minify(js, { 
          compress: false, 
          mangle: false 
        });
        
        jsResults.push({
          type: 'inline',
          valid: !result.error,
          errors: result.error ? [result.error.message] : [],
          warnings: []
        });
      } catch (error) {
        jsResults.push({
          type: 'inline',
          valid: false,
          errors: [error.message],
          warnings: []
        });
      }
    }

    // Valider JavaScript externe (premier fichier seulement)
    if (externalJS.length > 0) {
      try {
        const firstJS = externalJS[0];
        const jsResponse = await axios.get(firstJS, { timeout: 10000 });
        const result = UglifyJS.minify(jsResponse.data, { 
          compress: false, 
          mangle: false 
        });
        
        jsResults.push({
          type: 'external',
          url: firstJS,
          valid: !result.error,
          errors: result.error ? [result.error.message] : [],
          warnings: []
        });
      } catch (error) {
        jsResults.push({
          type: 'external',
          url: externalJS[0],
          valid: false,
          errors: [error.message],
          warnings: []
        });
      }
    }

    const totalErrors = jsResults.reduce((sum, r) => sum + r.errors.length, 0);
    const totalWarnings = jsResults.reduce((sum, r) => sum + r.warnings.length, 0);

    return {
      valid: totalErrors === 0,
      results: jsResults,
      externalFiles: externalJS.length,
      inlineBlocks: inlineJS.length,
      totalErrors,
      totalWarnings,
      totalIssues: totalErrors + totalWarnings
    };
  }

  async _analyzeOptimization(html, $) {
    const analysis = {
      htmlSize: {
        original: html.length,
        minified: 0,
        savings: 0
      },
      cssSize: {
        total: 0,
        minified: 0,
        savings: 0
      },
      jsSize: {
        total: 0,
        minified: 0,
        savings: 0
      },
      recommendations: []
    };

    try {
      // Optimisation HTML
      const minifiedHTML = htmlMinifier.minify(html, {
        collapseWhitespace: true,
        removeComments: true,
        removeEmptyAttributes: true,
        removeEmptyElements: true,
        removeOptionalTags: true,
        removeRedundantAttributes: true,
        removeScriptTypeAttributes: true,
        removeStyleLinkTypeAttributes: true,
        useShortDoctype: true
      });

      analysis.htmlSize.minified = minifiedHTML.length;
      analysis.htmlSize.savings = ((html.length - minifiedHTML.length) / html.length) * 100;

      // Optimisation CSS
      const cssBlocks = [];
      $('style').each((i, elem) => {
        const css = $(elem).html();
        if (css) {
          cssBlocks.push(css);
          analysis.cssSize.total += css.length;
        }
      });

      for (const css of cssBlocks) {
        try {
          const minifiedCSS = cssMinify(css);
          analysis.cssSize.minified += minifiedCSS.length;
        } catch (error) {
          analysis.cssSize.minified += css.length;
        }
      }

      if (analysis.cssSize.total > 0) {
        analysis.cssSize.savings = ((analysis.cssSize.total - analysis.cssSize.minified) / analysis.cssSize.total) * 100;
      }

      // Optimisation JavaScript
      const jsBlocks = [];
      $('script:not([src])').each((i, elem) => {
        const js = $(elem).html();
        if (js) {
          jsBlocks.push(js);
          analysis.jsSize.total += js.length;
        }
      });

      for (const js of jsBlocks) {
        try {
          const result = UglifyJS.minify(js, { 
            compress: true, 
            mangle: true 
          });
          analysis.jsSize.minified += result.code.length;
        } catch (error) {
          analysis.jsSize.minified += js.length;
        }
      }

      if (analysis.jsSize.total > 0) {
        analysis.jsSize.savings = ((analysis.jsSize.total - analysis.jsSize.minified) / analysis.jsSize.total) * 100;
      }

      // Recommandations
      if (analysis.htmlSize.savings > 10) {
        analysis.recommendations.push(`Minifier le HTML pour économiser ${analysis.htmlSize.savings.toFixed(1)}%`);
      }

      if (analysis.cssSize.savings > 15) {
        analysis.recommendations.push(`Minifier le CSS pour économiser ${analysis.cssSize.savings.toFixed(1)}%`);
      }

      if (analysis.jsSize.savings > 20) {
        analysis.recommendations.push(`Minifier le JavaScript pour économiser ${analysis.jsSize.savings.toFixed(1)}%`);
      }

      if (analysis.htmlSize.original > 50000) {
        analysis.recommendations.push('Le HTML est volumineux, considérer la pagination ou la lazy loading');
      }

      if ($('script[src]').length > 10) {
        analysis.recommendations.push('Trop de fichiers JavaScript externes, considérer le bundling');
      }

      if ($('link[rel="stylesheet"]').length > 5) {
        analysis.recommendations.push('Trop de fichiers CSS externes, considérer le bundling');
      }

    } catch (error) {
      analysis.recommendations.push(`Erreur analyse optimisation: ${error.message}`);
    }

    return analysis;
  }
}

module.exports = ValidationService;
