const BaseService = require('./BaseService');
const axios = require('axios');
const dns = require('dns').promises;
const config = require('../config');

/**
 * Service de sécurité - Analyse des en-têtes et vulnérabilités
 * Vérifie la sécurité du site web
 */
class SecurityService extends BaseService {
  constructor() {
    super('security', { enabled: true });
  }

  async _initialize() {
    this.logger.info('Service de sécurité initialisé');
  }

  async _analyze(url, options = {}) {
    const startTime = Date.now();
    
    try {
      const urlObj = new URL(url);
      
      // Analyses parallèles
      const [
        headersAnalysis,
        sslAnalysis,
        dnsAnalysis,
        vulnerabilityScan
      ] = await Promise.all([
        this._analyzeSecurityHeaders(url),
        this._analyzeSSL(url),
        this._analyzeDNS(urlObj.hostname),
        this._scanVulnerabilities(url)
      ]);

      const duration = Date.now() - startTime;

      return {
        headers: headersAnalysis,
        ssl: sslAnalysis,
        dns: dnsAnalysis,
        vulnerabilities: vulnerabilityScan,
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      throw new Error(`Erreur analyse sécurité: ${error.message}`);
    }
  }

  async _analyzeSecurityHeaders(url) {
    const analysis = {
      score: 0,
      headers: {},
      recommendations: [],
      issues: []
    };

    try {
      const response = await axios.get(url, {
        timeout: config.crawler.timeout,
        headers: {
          'User-Agent': config.crawler.userAgent
        },
        maxRedirects: 5
      });

      const headers = response.headers;
      const securityHeaders = {
        'Strict-Transport-Security': 'HSTS',
        'X-Content-Type-Options': 'X-Content-Type-Options',
        'X-Frame-Options': 'X-Frame-Options',
        'X-XSS-Protection': 'X-XSS-Protection',
        'Referrer-Policy': 'Referrer-Policy',
        'Content-Security-Policy': 'CSP',
        'Permissions-Policy': 'Permissions-Policy',
        'Cross-Origin-Embedder-Policy': 'COEP',
        'Cross-Origin-Opener-Policy': 'COOP',
        'Cross-Origin-Resource-Policy': 'CORP'
      };

      let score = 0;
      const maxScore = Object.keys(securityHeaders).length;

      Object.entries(securityHeaders).forEach(([headerName, headerKey]) => {
        const headerValue = headers[headerName.toLowerCase()];
        
        if (headerValue) {
          analysis.headers[headerKey] = {
            present: true,
            value: headerValue,
            score: this._evaluateHeader(headerKey, headerValue)
          };
          score += analysis.headers[headerKey].score;
        } else {
          analysis.headers[headerKey] = {
            present: false,
            value: null,
            score: 0
          };
          analysis.issues.push(`En-tête de sécurité manquant: ${headerName}`);
        }
      });

      // Évaluer les en-têtes spécifiques
      this._evaluateSpecificHeaders(analysis, headers);

      analysis.score = (score / maxScore) * 100;

      // Recommandations
      if (!analysis.headers.HSTS.present) {
        analysis.recommendations.push('Ajouter l\'en-tête Strict-Transport-Security pour forcer HTTPS');
      }

      if (!analysis.headers['X-Content-Type-Options'].present) {
        analysis.recommendations.push('Ajouter l\'en-tête X-Content-Type-Options: nosniff');
      }

      if (!analysis.headers['X-Frame-Options'].present) {
        analysis.recommendations.push('Ajouter l\'en-tête X-Frame-Options pour prévenir le clickjacking');
      }

      if (!analysis.headers.CSP.present) {
        analysis.recommendations.push('Implémenter une Content Security Policy');
      }

      if (analysis.score < 70) {
        analysis.recommendations.push('Améliorer la configuration des en-têtes de sécurité');
      }

    } catch (error) {
      analysis.issues.push(`Erreur analyse en-têtes: ${error.message}`);
    }

    return analysis;
  }

  _evaluateHeader(headerKey, value) {
    switch (headerKey) {
      case 'HSTS':
        return value.includes('max-age=') ? 1 : 0.5;
      case 'X-Content-Type-Options':
        return value === 'nosniff' ? 1 : 0;
      case 'X-Frame-Options':
        return ['DENY', 'SAMEORIGIN'].includes(value) ? 1 : 0;
      case 'X-XSS-Protection':
        return value === '1; mode=block' ? 1 : 0.5;
      case 'CSP':
        return value.length > 10 ? 1 : 0.5;
      default:
        return value ? 1 : 0;
    }
  }

  _evaluateSpecificHeaders(analysis, headers) {
    // Évaluer HSTS
    if (analysis.headers.HSTS.present) {
      const hstsValue = analysis.headers.HSTS.value;
      if (hstsValue.includes('max-age=31536000')) {
        analysis.headers.HSTS.strong = true;
      } else {
        analysis.issues.push('HSTS max-age trop faible, recommander 31536000 (1 an)');
      }
    }

    // Évaluer CSP
    if (analysis.headers.CSP.present) {
      const cspValue = analysis.headers.CSP.value;
      if (!cspValue.includes("'unsafe-inline'") && !cspValue.includes("'unsafe-eval'")) {
        analysis.headers.CSP.strong = true;
      } else {
        analysis.issues.push('CSP contient des directives unsafe, à éviter');
      }
    }
  }

  async _analyzeSSL(url) {
    const analysis = {
      score: 0,
      valid: false,
      certificate: {},
      issues: [],
      recommendations: []
    };

    try {
      const urlObj = new URL(url);
      if (urlObj.protocol !== 'https:') {
        analysis.issues.push('Le site n\'utilise pas HTTPS');
        analysis.recommendations.push('Migrer vers HTTPS pour la sécurité');
        return analysis;
      }

      // Vérifier la validité du certificat via une requête HTTPS
      const response = await axios.get(url, {
        timeout: config.crawler.timeout,
        headers: {
          'User-Agent': config.crawler.userAgent
        },
        validateStatus: () => true // Accepter tous les codes de statut
      });

      analysis.valid = true;
      analysis.score = 100;

      // Informations sur le certificat (basiques)
      analysis.certificate = {
        protocol: 'HTTPS',
        statusCode: response.status,
        secure: true
      };

      // Vérifications supplémentaires
      if (response.status >= 400) {
        analysis.issues.push(`Erreur HTTP: ${response.status}`);
        analysis.score -= 20;
      }

    } catch (error) {
      analysis.issues.push(`Erreur SSL: ${error.message}`);
      analysis.score = 0;
    }

    return analysis;
  }

  async _analyzeDNS(hostname) {
    const analysis = {
      score: 0,
      records: {},
      issues: [],
      recommendations: []
    };

    try {
      // Résolution DNS
      const [aRecords, mxRecords, txtRecords, nsRecords] = await Promise.all([
        dns.resolve4(hostname).catch(() => []),
        dns.resolveMx(hostname).catch(() => []),
        dns.resolveTxt(hostname).catch(() => []),
        dns.resolveNs(hostname).catch(() => [])
      ]);

      analysis.records = {
        A: aRecords,
        MX: mxRecords,
        TXT: txtRecords,
        NS: nsRecords
      };

      let score = 0;

      // Vérifier les enregistrements A
      if (aRecords.length > 0) {
        score += 25;
      } else {
        analysis.issues.push('Aucun enregistrement A trouvé');
      }

      // Vérifier les enregistrements MX
      if (mxRecords.length > 0) {
        score += 25;
      } else {
        analysis.issues.push('Aucun enregistrement MX trouvé');
      }

      // Vérifier les enregistrements NS
      if (nsRecords.length > 0) {
        score += 25;
      } else {
        analysis.issues.push('Aucun enregistrement NS trouvé');
      }

      // Vérifier les enregistrements TXT (SPF, DMARC, etc.)
      const hasSPF = txtRecords.some(record => 
        record.some(txt => txt.includes('v=spf1'))
      );
      const hasDMARC = txtRecords.some(record => 
        record.some(txt => txt.includes('v=DMARC1'))
      );

      if (hasSPF) {
        score += 12.5;
      } else {
        analysis.issues.push('Enregistrement SPF manquant');
        analysis.recommendations.push('Ajouter un enregistrement SPF pour l\'email');
      }

      if (hasDMARC) {
        score += 12.5;
      } else {
        analysis.issues.push('Enregistrement DMARC manquant');
        analysis.recommendations.push('Ajouter un enregistrement DMARC pour l\'email');
      }

      analysis.score = score;

    } catch (error) {
      analysis.issues.push(`Erreur DNS: ${error.message}`);
    }

    return analysis;
  }

  async _scanVulnerabilities(url) {
    const analysis = {
      score: 100,
      vulnerabilities: [],
      recommendations: []
    };

    try {
      const urlObj = new URL(url);
      
      // Vérifications de base
      const checks = [
        this._checkDirectoryTraversal(url),
        this._checkSQLInjection(url),
        this._checkXSS(url),
        this._checkOpenRedirect(url)
      ];

      const results = await Promise.all(checks);

      results.forEach(result => {
        if (result.vulnerable) {
          analysis.vulnerabilities.push(result);
          analysis.score -= 25;
        }
      });

      // Recommandations générales
      if (analysis.score < 100) {
        analysis.recommendations.push('Effectuer un audit de sécurité complet');
        analysis.recommendations.push('Implémenter une validation d\'entrée stricte');
        analysis.recommendations.push('Utiliser des outils de sécurité automatisés');
      }

    } catch (error) {
      analysis.vulnerabilities.push({
        type: 'scan_error',
        description: `Erreur scan vulnérabilités: ${error.message}`,
        vulnerable: false
      });
    }

    return analysis;
  }

  async _checkDirectoryTraversal(url) {
    const testPaths = ['../../../etc/passwd', '..\\..\\..\\windows\\system32\\drivers\\etc\\hosts'];
    
    for (const path of testPaths) {
      try {
        const testUrl = `${url}/${path}`;
        const response = await axios.get(testUrl, {
          timeout: 5000,
          validateStatus: () => true
        });
        
        if (response.status === 200 && response.data.includes('root:')) {
          return {
            type: 'directory_traversal',
            description: 'Vulnérabilité de traversée de répertoire détectée',
            vulnerable: true,
            path: path
          };
        }
      } catch (error) {
        // Ignorer les erreurs de timeout
      }
    }
    
    return { vulnerable: false };
  }

  async _checkSQLInjection(url) {
    const testParams = ["' OR '1'='1", "'; DROP TABLE users; --"];
    
    for (const param of testParams) {
      try {
        const testUrl = `${url}?id=${encodeURIComponent(param)}`;
        const response = await axios.get(testUrl, {
          timeout: 5000,
          validateStatus: () => true
        });
        
        if (response.data.includes('SQL') || response.data.includes('mysql') || response.data.includes('error')) {
          return {
            type: 'sql_injection',
            description: 'Vulnérabilité SQL injection potentielle',
            vulnerable: true,
            param: param
          };
        }
      } catch (error) {
        // Ignorer les erreurs
      }
    }
    
    return { vulnerable: false };
  }

  async _checkXSS(url) {
    const testScript = '<script>alert("XSS")</script>';
    
    try {
      const testUrl = `${url}?q=${encodeURIComponent(testScript)}`;
      const response = await axios.get(testUrl, {
        timeout: 5000,
        validateStatus: () => true
      });
      
      if (response.data.includes(testScript)) {
        return {
          type: 'xss',
          description: 'Vulnérabilité XSS potentielle',
          vulnerable: true,
          script: testScript
        };
      }
    } catch (error) {
      // Ignorer les erreurs
    }
    
    return { vulnerable: false };
  }

  async _checkOpenRedirect(url) {
    const testRedirect = 'https://evil.com';
    
    try {
      const testUrl = `${url}?redirect=${encodeURIComponent(testRedirect)}`;
      const response = await axios.get(testUrl, {
        timeout: 5000,
        validateStatus: () => true,
        maxRedirects: 0
      });
      
      if (response.headers.location && response.headers.location.includes('evil.com')) {
        return {
          type: 'open_redirect',
          description: 'Vulnérabilité de redirection ouverte',
          vulnerable: true,
          redirect: testRedirect
        };
      }
    } catch (error) {
      // Ignorer les erreurs
    }
    
    return { vulnerable: false };
  }
}

module.exports = SecurityService;
