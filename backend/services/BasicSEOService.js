const BaseService = require('./BaseService');
const axios = require('axios');
const cheerio = require('cheerio');
const config = require('../config');

class BasicSEOService extends BaseService {
  constructor() {
    super('basic-seo', { enabled: true });
    this.userAgent = config.crawler.userAgent;
  }

  async _initialize() {
    this.logger.info('Service SEO basique amélioré initialisé');
  }

  async _analyze(url, options = {}) {
    const startTime = Date.now();
    
    try {
      const response = await axios.get(url, {
        timeout: config.crawler.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive'
        }
      });

      const html = response.data;
      const $ = cheerio.load(html);
      const loadTime = Date.now() - startTime;

      const seoAnalysis = this._analyzeSEO($, url);
      const headingsAnalysis = this._analyzeHeadings($);
      const linksAnalysis = this._analyzeLinks($, url);
      const contentAnalysis = this._analyzeContentQuality($);
      
      const score = this._calculateScore(seoAnalysis, headingsAnalysis, linksAnalysis, contentAnalysis);

      return {
        score,
        seo: seoAnalysis,
        headings: headingsAnalysis,
        links: linksAnalysis,
        content: contentAnalysis,
        loadTime,
        statusCode: response.status,
        url: response.request.res.responseUrl || url
      };

    } catch (error) {
      throw new Error(`Erreur analyse SEO: ${error.message}`);
    }
  }

  _analyzeSEO($, url) {
    const analysis = {
      title: {
        present: false,
        content: '',
        length: 0,
        score: 0,
        issues: []
      },
      description: {
        present: false,
        content: '',
        length: 0,
        score: 0,
        issues: []
      },
      keywords: {
        present: false,
        content: '',
        score: 0
      },
      canonical: {
        present: false,
        content: '',
        score: 0,
        issues: []
      },
      robots: {
        present: false,
        content: '',
        score: 0
      },
      hreflang: {
        present: false,
        tags: [],
        score: 0
      },
      schema: {
        present: false,
        types: [],
        score: 0
      }
    };

    const title = $('title').first().text().trim();
    if (title) {
      analysis.title.present = true;
      analysis.title.content = title;
      analysis.title.length = title.length;
      analysis.title.score = this._scoreTitle(title);
      
      if (title.length < 30) {
        analysis.title.issues.push(`Titre trop court (${title.length}/30 caractères minimum)`);
      } else if (title.length > 60) {
        analysis.title.issues.push(`Titre trop long (${title.length}/60 caractères maximum)`);
      }
    } else {
      analysis.title.issues.push('Balise title manquante');
    }

    const description = $('meta[name="description"]').attr('content') || '';
    if (description) {
      analysis.description.present = true;
      analysis.description.content = description;
      analysis.description.length = description.length;
      analysis.description.score = this._scoreDescription(description);
      
      if (description.length < 120) {
        analysis.description.issues.push(`Description trop courte (${description.length}/120 caractères minimum)`);
      } else if (description.length > 160) {
        analysis.description.issues.push(`Description trop longue (${description.length}/160 caractères maximum)`);
      }
    } else {
      analysis.description.issues.push('Meta description manquante');
    }

    const keywords = $('meta[name="keywords"]').attr('content') || '';
    if (keywords) {
      analysis.keywords.present = true;
      analysis.keywords.content = keywords;
      analysis.keywords.score = 50;
    }

    const canonical = $('link[rel="canonical"]').attr('href') || '';
    if (canonical) {
      analysis.canonical.present = true;
      analysis.canonical.content = canonical;
      analysis.canonical.score = 100;
      
      if (canonical !== url) {
        analysis.canonical.issues.push('URL canonique différente de l\'URL actuelle');
      }
    } else {
      analysis.canonical.issues.push('Balise canonical manquante');
    }

    const robots = $('meta[name="robots"]').attr('content') || '';
    if (robots) {
      analysis.robots.present = true;
      analysis.robots.content = robots;
      analysis.robots.score = 100;
    }

    const hreflangTags = $('link[rel="alternate"][hreflang]');
    if (hreflangTags.length > 0) {
      analysis.hreflang.present = true;
      analysis.hreflang.score = 100;
      
      hreflangTags.each((i, el) => {
        const hreflang = $(el).attr('hreflang');
        const href = $(el).attr('href');
        analysis.hreflang.tags.push({ hreflang, href });
      });
    }

    const schemaScripts = $('script[type="application/ld+json"]');
    if (schemaScripts.length > 0) {
      analysis.schema.present = true;
      analysis.schema.score = 100;
      
      schemaScripts.each((i, el) => {
        try {
          const schemaData = JSON.parse($(el).html());
          if (schemaData['@type']) {
            analysis.schema.types.push(schemaData['@type']);
          }
        } catch (e) {
        }
      });
    }

    return analysis;
  }

  _analyzeHeadings($) {
    const analysis = {
      h1: { count: 0, content: [], score: 0, issues: [] },
      h2: { count: 0, content: [], score: 0, issues: [] },
      h3: { count: 0, content: [], score: 0, issues: [] },
      h4: { count: 0, content: [], score: 0, issues: [] },
      h5: { count: 0, content: [], score: 0, issues: [] },
      h6: { count: 0, content: [], score: 0, issues: [] },
      hierarchy: { score: 0, issues: [] },
      totalScore: 0
    };

    for (let i = 1; i <= 6; i++) {
      const headings = $(`h${i}`);
      analysis[`h${i}`].count = headings.length;
      
      headings.each((j, el) => {
        const text = $(el).text().trim();
        if (text) {
          analysis[`h${i}`].content.push({
            text: text,
            length: text.length,
            wordCount: text.split(' ').length
          });
        }
      });

      if (i === 1) {
        if (analysis.h1.count === 0) {
          analysis.h1.issues.push('Aucun H1 trouvé');
          analysis.h1.score = 0;
        } else if (analysis.h1.count === 1) {
          analysis.h1.score = 100;
          const h1Content = analysis.h1.content[0];
          if (h1Content.length < 20) {
            analysis.h1.issues.push('H1 trop court');
            analysis.h1.score = 70;
          } else if (h1Content.length > 70) {
            analysis.h1.issues.push('H1 trop long');
            analysis.h1.score = 80;
          }
        } else {
          analysis.h1.issues.push(`Plusieurs H1 trouvés (${analysis.h1.count})`);
          analysis.h1.score = 30;
        }
      } else {
        if (analysis[`h${i}`].count > 0) {
          analysis[`h${i}`].score = Math.min(100, 50 + (analysis[`h${i}`].count * 10));
          
          analysis[`h${i}`].content.forEach((content, index) => {
            if (content.length < 10) {
              analysis[`h${i}`].issues.push(`H${i} #${index + 1} trop court`);
            } else if (content.length > 100) {
              analysis[`h${i}`].issues.push(`H${i} #${index + 1} trop long`);
            }
          });
        } else {
          analysis[`h${i}`].score = 0;
        }
      }
    }

    this._checkHeadingHierarchy(analysis);

    const scores = [
      analysis.h1.score,
      analysis.h2.score,
      analysis.h3.score,
      analysis.h4.score,
      analysis.h5.score,
      analysis.h6.score,
      analysis.hierarchy.score
    ].filter(score => score > 0);

    analysis.totalScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    return analysis;
  }

  _checkHeadingHierarchy(analysis) {
    const issues = [];
    let score = 100;

    if (analysis.h1.count === 0) {
      issues.push('Structure invalide : aucun H1');
      score -= 30;
    }

    if (analysis.h1.count > 1) {
      issues.push('Structure invalide : plusieurs H1');
      score -= 20;
    }

    let previousLevel = 0;
    for (let i = 1; i <= 6; i++) {
      if (analysis[`h${i}`].count > 0) {
        if (previousLevel === 0) {
          previousLevel = i;
        } else if (i > previousLevel + 1) {
          issues.push(`Saut de niveau détecté : H${previousLevel} → H${i}`);
          score -= 10;
        }
        previousLevel = i;
      }
    }

    if (analysis.h1.count === 1 && analysis.h2.count > 0) {
      const ratio = analysis.h2.count / analysis.h1.count;
      if (ratio > 10) {
        issues.push('Trop de H2 par rapport au H1');
        score -= 15;
      }
    }

    analysis.hierarchy.score = Math.max(0, score);
    analysis.hierarchy.issues = issues;
  }

  _analyzeLinks($, baseUrl) {
    const analysis = {
      internal: {
        count: 0,
        urls: [],
        score: 0,
        issues: []
      },
      external: {
        count: 0,
        urls: [],
        score: 0,
        issues: []
      },
      broken: {
        count: 0,
        urls: [],
        score: 0
      },
      total: 0,
      totalScore: 0
    };

    try {
      const baseUrlObj = new URL(baseUrl);
      const links = $('a[href]');
      analysis.total = links.length;

      links.each((i, el) => {
        const href = $(el).attr('href');
        const text = $(el).text().trim();
        const title = $(el).attr('title') || '';

        if (href) {
          try {
            const linkUrl = new URL(href, baseUrl);
            const linkData = {
              url: linkUrl.href,
              text: text,
              title: title,
              length: text.length
            };

            if (linkUrl.hostname === baseUrlObj.hostname) {
              analysis.internal.count++;
              analysis.internal.urls.push(linkData);
            } else {
              analysis.external.count++;
              analysis.external.urls.push(linkData);
            }

            if (text.length < 3) {
              analysis.internal.issues.push(`Lien interne avec texte trop court: "${text}"`);
            } else if (text.length > 100) {
              analysis.internal.issues.push(`Lien interne avec texte trop long: "${text.substring(0, 50)}..."`);
            }

          } catch (e) {
            analysis.broken.count++;
            analysis.broken.urls.push({ url: href, error: e.message });
          }
        }
      });

      if (analysis.internal.count > 0) {
        analysis.internal.score = Math.min(100, 50 + (analysis.internal.count * 2));
      }
      if (analysis.external.count > 0) {
        analysis.external.score = Math.min(100, 30 + (analysis.external.count * 3));
      }
      if (analysis.broken.count > 0) {
        analysis.broken.score = Math.max(0, 100 - (analysis.broken.count * 10));
      }

      const scores = [
        analysis.internal.score,
        analysis.external.score,
        analysis.broken.score
      ].filter(score => score > 0);

      analysis.totalScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    } catch (error) {
      analysis.internal.issues.push(`Erreur analyse liens: ${error.message}`);
    }

    return analysis;
  }

  _analyzeContentQuality($) {
    const analysis = {
      textContent: {
        length: 0,
        wordCount: 0,
        characterCount: 0,
        paragraphCount: 0,
        sentenceCount: 0,
        score: 0,
        issues: []
      },
      readability: {
        score: 0,
        issues: [],
        metrics: {
          averageSentenceLength: 0,
          averageWordLength: 0,
          paragraphDensity: 0
        }
      },
      keywords: {
        density: {},
        score: 0,
        issues: []
      },
      totalScore: 0
    };

    const bodyText = $('body').clone().find('script, style, nav, footer, header, aside').remove().end().text();
    const cleanText = bodyText.replace(/\s+/g, ' ').trim();
    
    analysis.textContent.length = cleanText.length;
    analysis.textContent.characterCount = cleanText.length;
    analysis.textContent.wordCount = cleanText.split(' ').filter(word => word.length > 0).length;

    const paragraphs = $('p');
    analysis.textContent.paragraphCount = paragraphs.length;

    const sentences = cleanText.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
    analysis.textContent.sentenceCount = sentences.length;

    if (analysis.textContent.sentenceCount > 0) {
      analysis.readability.metrics.averageSentenceLength = Math.round(analysis.textContent.wordCount / analysis.textContent.sentenceCount);
    }
    if (analysis.textContent.wordCount > 0) {
      analysis.readability.metrics.averageWordLength = Math.round(analysis.textContent.characterCount / analysis.textContent.wordCount);
    }
    if (analysis.textContent.wordCount > 0) {
      analysis.readability.metrics.paragraphDensity = Math.round((analysis.textContent.paragraphCount / analysis.textContent.wordCount) * 1000);
    }

    if (analysis.textContent.wordCount < 100) {
      analysis.textContent.score = 20;
      analysis.textContent.issues.push('Contenu trop court (moins de 100 mots)');
    } else if (analysis.textContent.wordCount < 300) {
      analysis.textContent.score = 60;
      analysis.textContent.issues.push('Contenu court (moins de 300 mots recommandés)');
    } else if (analysis.textContent.wordCount < 1000) {
      analysis.textContent.score = 80;
    } else {
      analysis.textContent.score = 100;
    }

    if (analysis.readability.metrics.averageSentenceLength > 25) {
      analysis.readability.issues.push('Phrases trop longues');
    }
    if (analysis.readability.metrics.averageWordLength > 6) {
      analysis.readability.issues.push('Mots trop longs en moyenne');
    }
    if (analysis.textContent.paragraphCount < 3) {
      analysis.readability.issues.push('Pas assez de paragraphes');
    }

    analysis.readability.score = Math.max(0, 100 - (analysis.readability.issues.length * 15));

    const words = cleanText.toLowerCase().match(/\b\w+\b/g) || [];
    const wordCount = {};
    
    words.forEach(word => {
      if (word.length > 2) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });

    const sortedWords = Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 15);

    analysis.keywords.density = sortedWords.reduce((acc, [word, count]) => {
      const percentage = Math.round((count / words.length) * 100 * 100) / 100;
      acc[word] = {
        count,
        percentage,
        status: percentage > 5 ? 'trop élevé' : percentage > 1 ? 'optimal' : 'faible'
      };
      
      if (percentage > 5) {
        analysis.keywords.issues.push(`Densité excessive pour "${word}": ${percentage}%`);
      }
      
      return acc;
    }, {});

    analysis.keywords.score = Math.max(0, 100 - (analysis.keywords.issues.length * 10));

    const scores = [
      analysis.textContent.score,
      analysis.readability.score,
      analysis.keywords.score
    ].filter(score => score > 0);

    analysis.totalScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    return analysis;
  }

  _scoreTitle(title) {
    let score = 0;
    
    if (title.length >= 30) score += 30;
    if (title.length <= 60) score += 30;
    if (title.length >= 45 && title.length <= 55) score += 40;
    
    return score;
  }

  _scoreDescription(description) {
    let score = 0;
    
    if (description.length >= 120) score += 30;
    if (description.length <= 160) score += 30;
    if (description.length >= 140 && description.length <= 150) score += 40;
    
    return score;
  }

  _calculateScore(seoAnalysis, headingsAnalysis, linksAnalysis, contentAnalysis) {
    const scores = [];
    
    if (seoAnalysis.title.score > 0) scores.push(seoAnalysis.title.score);
    if (seoAnalysis.description.score > 0) scores.push(seoAnalysis.description.score);
    if (seoAnalysis.canonical.score > 0) scores.push(seoAnalysis.canonical.score);
    
    if (headingsAnalysis.totalScore > 0) scores.push(headingsAnalysis.totalScore);
    
    if (linksAnalysis.totalScore > 0) scores.push(linksAnalysis.totalScore);
    
    if (contentAnalysis.totalScore > 0) scores.push(contentAnalysis.totalScore);
    
    return scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  }
}

module.exports = BasicSEOService;
