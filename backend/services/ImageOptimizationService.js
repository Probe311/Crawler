const BaseService = require('./BaseService');
const axios = require('axios');
const cheerio = require('cheerio');
const imageSize = require('image-size');
const sharp = require('sharp');
const webpConverter = require('webp-converter');
const config = require('../config');

/**
 * Service d'optimisation d'images
 * Analyse et optimise les images du site
 */
class ImageOptimizationService extends BaseService {
  constructor() {
    super('image-optimization', { enabled: true });
  }

  async _initialize() {
    this.logger.info('Service d\'optimisation d\'images initialisé');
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
      const baseUrl = new URL(url);

      // Extraire toutes les images
      const images = this._extractImages($, baseUrl);
      
      // Analyser les images (limiter à 10 pour éviter les timeouts)
      const imageAnalysis = await this._analyzeImages(images.slice(0, 10));
      
      // Calculer les statistiques globales
      const statistics = this._calculateStatistics(imageAnalysis);
      
      // Générer les recommandations
      const recommendations = this._generateRecommendations(statistics, imageAnalysis);

      const duration = Date.now() - startTime;

      return {
        images: imageAnalysis,
        statistics,
        recommendations,
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      throw new Error(`Erreur analyse images: ${error.message}`);
    }
  }

  _extractImages($, baseUrl) {
    const images = [];
    
    // Images avec src
    $('img[src]').each((i, elem) => {
      const src = $(elem).attr('src');
      const alt = $(elem).attr('alt') || '';
      const width = $(elem).attr('width');
      const height = $(elem).attr('height');
      const loading = $(elem).attr('loading');
      
      if (src) {
        const absoluteUrl = this._resolveUrl(src, baseUrl);
        images.push({
          type: 'img',
          src: absoluteUrl,
          alt,
          width: width ? parseInt(width) : null,
          height: height ? parseInt(height) : null,
          loading: loading || 'eager',
          element: elem
        });
      }
    });

    // Images avec srcset
    $('img[srcset]').each((i, elem) => {
      const srcset = $(elem).attr('srcset');
      const sizes = $(elem).attr('sizes');
      const alt = $(elem).attr('alt') || '';
      
      if (srcset) {
        const srcsetUrls = this._parseSrcset(srcset, baseUrl);
        images.push({
          type: 'img-srcset',
          srcset: srcsetUrls,
          sizes,
          alt,
          element: elem
        });
      }
    });

    // Images de fond CSS
    $('*').each((i, elem) => {
      const style = $(elem).attr('style');
      if (style && style.includes('background-image')) {
        const match = style.match(/background-image:\s*url\(['"]?([^'"]+)['"]?\)/);
        if (match) {
          const bgUrl = this._resolveUrl(match[1], baseUrl);
          images.push({
            type: 'background',
            src: bgUrl,
            element: elem
          });
        }
      }
    });

    return images;
  }

  _resolveUrl(url, baseUrl) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    } else if (url.startsWith('//')) {
      return `${baseUrl.protocol}${url}`;
    } else if (url.startsWith('/')) {
      return `${baseUrl.protocol}//${baseUrl.host}${url}`;
    } else {
      return `${baseUrl.protocol}//${baseUrl.host}${baseUrl.pathname.replace(/\/[^\/]*$/, '/')}${url}`;
    }
  }

  _parseSrcset(srcset, baseUrl) {
    const urls = [];
    const parts = srcset.split(',');
    
    parts.forEach(part => {
      const trimmed = part.trim();
      const spaceIndex = trimmed.lastIndexOf(' ');
      
      if (spaceIndex > 0) {
        const url = trimmed.substring(0, spaceIndex);
        const descriptor = trimmed.substring(spaceIndex + 1);
        urls.push({
          url: this._resolveUrl(url, baseUrl),
          descriptor
        });
      } else {
        urls.push({
          url: this._resolveUrl(trimmed, baseUrl),
          descriptor: null
        });
      }
    });
    
    return urls;
  }

  async _analyzeImages(images) {
    const analysis = [];
    
    for (const image of images) {
      try {
        const imageAnalysis = await this._analyzeSingleImage(image);
        analysis.push(imageAnalysis);
      } catch (error) {
        analysis.push({
          ...image,
          error: error.message,
          optimized: false
        });
      }
    }
    
    return analysis;
  }

  async _analyzeSingleImage(image) {
    const analysis = {
      ...image,
      size: null,
      dimensions: null,
      format: null,
      optimized: false,
      optimization: {},
      recommendations: []
    };

    try {
      // Récupérer l'image
      const response = await axios.get(image.src, {
        responseType: 'arraybuffer',
        timeout: 10000,
        headers: {
          'User-Agent': config.crawler.userAgent
        }
      });

      const buffer = Buffer.from(response.data);
      analysis.size = buffer.length;
      analysis.format = this._detectFormat(buffer);

      // Analyser les dimensions
      try {
        const dimensions = imageSize(buffer);
        analysis.dimensions = {
          width: dimensions.width,
          height: dimensions.height,
          aspectRatio: dimensions.width / dimensions.height
        };
      } catch (error) {
        analysis.dimensions = null;
      }

      // Analyser l'optimisation
      analysis.optimization = await this._analyzeOptimization(buffer, analysis);

      // Générer les recommandations
      analysis.recommendations = this._generateImageRecommendations(analysis);

      analysis.optimized = analysis.optimization.score >= 80;

    } catch (error) {
      analysis.error = error.message;
    }

    return analysis;
  }

  _detectFormat(buffer) {
    const header = buffer.slice(0, 8);
    
    if (header[0] === 0xFF && header[1] === 0xD8) return 'JPEG';
    if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47) return 'PNG';
    if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46) return 'GIF';
    if (header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46) return 'WEBP';
    if (header[0] === 0x3C && header[1] === 0x3F && header[2] === 0x78 && header[3] === 0x6D) return 'SVG';
    
    return 'UNKNOWN';
  }

  async _analyzeOptimization(buffer, analysis) {
    const optimization = {
      score: 0,
      issues: [],
      potentialSavings: 0,
      suggestions: []
    };

    try {
      // Vérifier la taille
      if (analysis.size > 500000) { // 500KB
        optimization.issues.push('Image trop volumineuse');
        optimization.score -= 20;
      } else if (analysis.size > 200000) { // 200KB
        optimization.issues.push('Image volumineuse');
        optimization.score -= 10;
      }

      // Vérifier le format
      if (analysis.format === 'JPEG') {
        optimization.score += 20;
        if (analysis.size > 100000) {
          optimization.suggestions.push('Optimiser le JPEG avec une qualité réduite');
        }
      } else if (analysis.format === 'PNG') {
        optimization.score += 15;
        if (analysis.size > 50000) {
          optimization.suggestions.push('Convertir en WebP pour une meilleure compression');
        }
      } else if (analysis.format === 'WEBP') {
        optimization.score += 25;
      } else if (analysis.format === 'GIF') {
        optimization.score += 10;
        optimization.suggestions.push('Considérer MP4 pour les animations');
      }

      // Vérifier les dimensions
      if (analysis.dimensions) {
        if (analysis.dimensions.width > 2000 || analysis.dimensions.height > 2000) {
          optimization.issues.push('Dimensions trop importantes');
          optimization.score -= 15;
          optimization.suggestions.push('Redimensionner l\'image');
        }

        if (analysis.dimensions.width < 100 || analysis.dimensions.height < 100) {
          optimization.issues.push('Dimensions trop petites');
          optimization.score -= 5;
        }
      }

      // Vérifier l'attribut alt
      if (!analysis.alt || analysis.alt.trim() === '') {
        optimization.issues.push('Attribut alt manquant');
        optimization.score -= 10;
      }

      // Vérifier le lazy loading
      if (analysis.loading !== 'lazy') {
        optimization.suggestions.push('Ajouter loading="lazy" pour les images non critiques');
      }

      // Calculer les économies potentielles
      if (analysis.format !== 'WEBP' && analysis.size > 50000) {
        optimization.potentialSavings = Math.round(analysis.size * 0.3); // 30% d'économie estimée
      }

      // Normaliser le score
      optimization.score = Math.max(0, Math.min(100, optimization.score + 50));

    } catch (error) {
      optimization.issues.push(`Erreur analyse optimisation: ${error.message}`);
    }

    return optimization;
  }

  _generateImageRecommendations(analysis) {
    const recommendations = [];

    if (analysis.error) {
      recommendations.push('Vérifier l\'URL de l\'image');
      return recommendations;
    }

    if (analysis.size > 500000) {
      recommendations.push('Compresser l\'image pour réduire la taille');
    }

    if (analysis.format === 'JPEG' && analysis.size > 100000) {
      recommendations.push('Optimiser le JPEG avec une qualité de 80-85%');
    }

    if (analysis.format === 'PNG' && analysis.size > 50000) {
      recommendations.push('Convertir en WebP pour une meilleure compression');
    }

    if (analysis.format === 'GIF') {
      recommendations.push('Considérer MP4 pour les animations');
    }

    if (!analysis.alt || analysis.alt.trim() === '') {
      recommendations.push('Ajouter un attribut alt descriptif');
    }

    if (analysis.loading !== 'lazy' && analysis.size > 100000) {
      recommendations.push('Ajouter loading="lazy" pour améliorer les performances');
    }

    if (analysis.dimensions && (analysis.dimensions.width > 2000 || analysis.dimensions.height > 2000)) {
      recommendations.push('Redimensionner l\'image aux dimensions d\'affichage');
    }

    return recommendations;
  }

  _calculateStatistics(imageAnalysis) {
    const stats = {
      totalImages: imageAnalysis.length,
      totalSize: 0,
      averageSize: 0,
      formats: {},
      optimizedCount: 0,
      issuesCount: 0,
      potentialSavings: 0
    };

    imageAnalysis.forEach(image => {
      if (image.size) {
        stats.totalSize += image.size;
      }

      if (image.format) {
        stats.formats[image.format] = (stats.formats[image.format] || 0) + 1;
      }

      if (image.optimized) {
        stats.optimizedCount++;
      }

      if (image.optimization && image.optimization.issues && image.optimization.issues.length > 0) {
        stats.issuesCount++;
      }

      if (image.optimization && image.optimization.potentialSavings) {
        stats.potentialSavings += image.optimization.potentialSavings;
      }
    });

    if (stats.totalImages > 0) {
      stats.averageSize = Math.round(stats.totalSize / stats.totalImages);
    }

    return stats;
  }

  _generateRecommendations(statistics, imageAnalysis) {
    const recommendations = [];

    if (statistics.totalSize > 5000000) { // 5MB
      recommendations.push('La taille totale des images est importante, optimiser les plus volumineuses');
    }

    if (statistics.averageSize > 200000) { // 200KB
      recommendations.push('La taille moyenne des images est élevée');
    }

    if (statistics.formats.JPEG && statistics.formats.JPEG > statistics.totalImages * 0.7) {
      recommendations.push('Trop d\'images JPEG, considérer WebP pour certaines');
    }

    if (statistics.formats.PNG && statistics.formats.PNG > statistics.totalImages * 0.3) {
      recommendations.push('Trop d\'images PNG, convertir en WebP quand possible');
    }

    if (statistics.optimizedCount < statistics.totalImages * 0.5) {
      recommendations.push('Moins de 50% des images sont optimisées');
    }

    if (statistics.potentialSavings > 1000000) { // 1MB
      recommendations.push(`Économie potentielle de ${Math.round(statistics.potentialSavings / 1024)}KB possible`);
    }

    if (statistics.issuesCount > statistics.totalImages * 0.3) {
      recommendations.push('Plus de 30% des images ont des problèmes d\'optimisation');
    }

    return recommendations;
  }
}

module.exports = ImageOptimizationService;
