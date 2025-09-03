const BaseService = require('./BaseService');
const { generateText } = require('ai');
const { google } = require('@ai-sdk/google');
const { mistral } = require('@ai-sdk/mistral');
const { openrouter } = require('@openrouter/ai-sdk-provider');
const { Groq } = require('groq-sdk');
const config = require('../config');

/**
 * Service IA intelligent
 * Utilise plusieurs providers IA avec fallback automatique
 */
class AIService extends BaseService {
  constructor() {
    super('ai', { enabled: true });
    
    this.providers = {
      mistral: {
        name: 'Mistral',
        enabled: !!config.ai.mistral,
        client: null
      },
      gemini: {
        name: 'Google Gemini',
        enabled: !!config.ai.gemini,
        client: null
      },
      groq: {
        name: 'Groq',
        enabled: !!config.ai.groq,
        client: null
      },
      openrouter: {
        name: 'OpenRouter',
        enabled: !!config.ai.openrouter,
        client: null
      }
    };
    
    this.currentProvider = null;
    this.fallbackOrder = ['mistral', 'gemini', 'groq', 'openrouter'];
  }

  async _initialize() {
    // Initialiser les providers disponibles
    for (const [key, provider] of Object.entries(this.providers)) {
      if (provider.enabled) {
        try {
          await this._initializeProvider(key, provider);
          this.logger.info(`Provider ${provider.name} initialisé`);
        } catch (error) {
          this.logger.warn(`Erreur initialisation provider ${provider.name}`, { error: error.message });
          provider.enabled = false;
        }
      }
    }

    // Sélectionner le premier provider disponible
    this.currentProvider = this.fallbackOrder.find(key => this.providers[key].enabled);
    
    if (!this.currentProvider) {
      throw new Error('Aucun provider IA disponible');
    }

    this.logger.info('Service IA initialisé', { 
      currentProvider: this.providers[this.currentProvider].name,
      availableProviders: Object.entries(this.providers)
        .filter(([, p]) => p.enabled)
        .map(([key]) => key)
    });
  }

  async _initializeProvider(key, provider) {
    switch (key) {
      case 'mistral':
        provider.client = mistral(config.ai.mistral);
        break;
      case 'gemini':
        provider.client = google(config.ai.gemini);
        break;
      case 'groq':
        provider.client = new Groq({
          apiKey: config.ai.groq
        });
        break;
      case 'openrouter':
        provider.client = openrouter(config.ai.openrouter);
        break;
    }
  }

  async _analyze(url, options = {}) {
    const { content, seoData, performanceData } = options;
    
    if (!content) {
      throw new Error('Contenu requis pour l\'analyse IA');
    }

    const analysis = {
      contentQuality: await this._analyzeContentQuality(content),
      seoOptimization: await this._analyzeSEOOptimization(content, seoData),
      userExperience: await this._analyzeUserExperience(content, performanceData),
      recommendations: await this._generateRecommendations(content, seoData, performanceData)
    };

    return analysis;
  }

  async _analyzeContentQuality(content) {
    const prompt = `
    Analyse la qualité du contenu suivant et donne un score de 0 à 100 avec des explications détaillées.
    
    Critères d'évaluation :
    - Clarté et lisibilité
    - Structure et organisation
    - Pertinence et valeur ajoutée
    - Longueur appropriée
    - Ton et style appropriés
    
    Contenu à analyser :
    ${content.substring(0, 2000)}
    
    Réponds au format JSON :
    {
      "score": 85,
      "evaluation": "Le contenu est bien structuré et informatif...",
      "strengths": ["Clarté du message", "Structure logique"],
      "weaknesses": ["Manque d'exemples concrets"],
      "suggestions": ["Ajouter des exemples pratiques"]
    }
    `;

    const response = await this._callAI(prompt);
    return this._parseAIResponse(response, 'contentQuality');
  }

  async _analyzeSEOOptimization(content, seoData) {
    const prompt = `
    Analyse l'optimisation SEO du contenu suivant en tenant compte des données SEO fournies.
    
    Données SEO :
    - Titre: ${seoData?.title?.content || 'Non disponible'}
    - Description: ${seoData?.description?.content || 'Non disponible'}
    - Mots-clés: ${seoData?.keywords?.content || 'Non disponible'}
    
    Contenu à analyser :
    ${content.substring(0, 1500)}
    
    Critères d'évaluation :
    - Densité des mots-clés
    - Cohérence avec le titre et la description
    - Structure des headings
    - Qualité des liens internes
    - Optimisation pour les moteurs de recherche
    
    Réponds au format JSON :
    {
      "score": 78,
      "evaluation": "L'optimisation SEO est correcte mais peut être améliorée...",
      "keywordOptimization": "Bonne densité des mots-clés principaux",
      "contentRelevance": "Le contenu correspond bien au titre",
      "improvements": ["Ajouter plus de liens internes", "Optimiser les balises H2"]
    }
    `;

    const response = await this._callAI(prompt);
    return this._parseAIResponse(response, 'seoOptimization');
  }

  async _analyzeUserExperience(content, performanceData) {
    const prompt = `
    Analyse l'expérience utilisateur basée sur le contenu et les données de performance.
    
    Données de performance :
    - Temps de chargement: ${performanceData?.loadTime || 'Non disponible'}ms
    - Score performance: ${performanceData?.score || 'Non disponible'}
    
    Contenu à analyser :
    ${content.substring(0, 1000)}
    
    Critères d'évaluation :
    - Lisibilité et accessibilité
    - Navigation et structure
    - Engagement et conversion
    - Performance perçue
    - Accessibilité mobile
    
    Réponds au format JSON :
    {
      "score": 82,
      "evaluation": "L'expérience utilisateur est bonne avec quelques points d'amélioration...",
      "readability": "Texte facile à lire et comprendre",
      "navigation": "Structure claire et logique",
      "engagement": "Contenu engageant avec des CTA appropriés",
      "mobileExperience": "Adaptation mobile correcte",
      "suggestions": ["Améliorer les contrastes", "Ajouter des breadcrumbs"]
    }
    `;

    const response = await this._callAI(prompt);
    return this._parseAIResponse(response, 'userExperience');
  }

  async _generateRecommendations(content, seoData, performanceData) {
    const prompt = `
    Génère des recommandations concrètes et actionnables pour améliorer ce contenu web.
    
    Contexte :
    - Contenu: ${content.substring(0, 1000)}
    - Titre SEO: ${seoData?.title?.content || 'Non disponible'}
    - Score performance: ${performanceData?.score || 'Non disponible'}
    
    Génère des recommandations dans ces catégories :
    1. SEO Technique
    2. Contenu et Rédaction
    3. Performance et UX
    4. Accessibilité
    
    Réponds au format JSON :
    {
      "technical": [
        {"priority": "high", "action": "Optimiser la balise title", "impact": "Amélioration du CTR"}
      ],
      "content": [
        {"priority": "medium", "action": "Ajouter des sous-titres H2", "impact": "Meilleure lisibilité"}
      ],
      "performance": [
        {"priority": "high", "action": "Optimiser les images", "impact": "Réduction du temps de chargement"}
      ],
      "accessibility": [
        {"priority": "medium", "action": "Améliorer les contrastes", "impact": "Meilleure accessibilité"}
      ]
    }
    `;

    const response = await this._callAI(prompt);
    return this._parseAIResponse(response, 'recommendations');
  }

  async _callAI(prompt, retries = 2) {
    let lastError = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      const providerKey = this.currentProvider;
      const provider = this.providers[providerKey];

      try {
        this.logger.debug('Appel IA', { 
          provider: provider.name, 
          attempt: attempt + 1 
        });

        let response;
        
        if (providerKey === 'groq') {
          // Utiliser l'API Groq directement
          response = await provider.client.chat.completions.create({
            model: 'llama3-8b-8192',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 2000
          });
          return response.choices[0].message.content;
        } else {
          // Utiliser l'AI SDK
          response = await generateText({
            model: provider.client,
            prompt: prompt,
            temperature: 0.7,
            maxTokens: 2000
          });
          return response.text;
        }

      } catch (error) {
        lastError = error;
        this.logger.warn(`Erreur provider ${provider.name}`, { 
          error: error.message, 
          attempt: attempt + 1 
        });

        // Essayer le prochain provider
        const currentIndex = this.fallbackOrder.indexOf(providerKey);
        const nextProvider = this.fallbackOrder[currentIndex + 1];
        
        if (nextProvider && this.providers[nextProvider].enabled) {
          this.currentProvider = nextProvider;
          this.logger.info(`Basculement vers ${this.providers[nextProvider].name}`);
        } else if (attempt < retries) {
          // Attendre avant de réessayer
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
        }
      }
    }

    throw new Error(`Tous les providers IA ont échoué: ${lastError?.message}`);
  }

  _parseAIResponse(response, type) {
    try {
      // Essayer de parser la réponse JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Si pas de JSON, retourner la réponse brute
      return {
        rawResponse: response,
        parsed: false
      };
    } catch (error) {
      this.logger.warn('Erreur parsing réponse IA', { 
        type, 
        error: error.message,
        response: response.substring(0, 200)
      });
      
      return {
        rawResponse: response,
        parsed: false,
        error: error.message
      };
    }
  }

  /**
   * Analyse rapide avec IA
   */
  async quickAnalyze(content) {
    const prompt = `
    Donne une évaluation rapide (score 0-100) et 3 recommandations principales pour ce contenu web :
    
    ${content.substring(0, 1000)}
    
    Réponds au format JSON :
    {
      "score": 75,
      "summary": "Contenu correct avec quelques améliorations possibles",
      "topRecommendations": [
        "Optimiser le titre pour les mots-clés",
        "Ajouter des sous-titres pour la structure",
        "Améliorer la meta description"
      ]
    }
    `;

    const response = await this._callAI(prompt);
    return this._parseAIResponse(response, 'quickAnalysis');
  }

  /**
   * Analyse complète avec IA
   */
  async completeAnalyze(content, options = {}) {
    const prompt = `
    Analyse complète du contenu web suivant. Donne une évaluation détaillée au format JSON :
    
    ${content.substring(0, 2000)}
    
    Réponds au format JSON :
    {
      "contentQuality": {
        "score": 85,
        "readability": "excellent",
        "structure": "good",
        "engagement": "high"
      },
      "seoOptimization": {
        "score": 78,
        "keywordDensity": "optimal",
        "titleOptimization": "good",
        "metaDescription": "excellent"
      },
      "userExperience": {
        "score": 82,
        "clarity": "excellent",
        "navigation": "good",
        "callToAction": "excellent"
      },
      "recommendations": {
        "critical": [
          "Optimiser la densité de mots-clés"
        ],
        "important": [
          "Améliorer la structure des titres",
          "Ajouter plus de contenu multimédia"
        ],
        "minor": [
          "Vérifier les liens internes",
          "Optimiser les images"
        ]
      },
      "overallScore": 82
    }
    `;

    const response = await this._callAI(prompt);
    return this._parseAIResponse(response, 'completeAnalysis');
  }

  /**
   * Obtient les informations sur les providers disponibles
   */
  getProvidersInfo() {
    return {
      current: this.currentProvider,
      available: Object.entries(this.providers)
        .filter(([, p]) => p.enabled)
        .map(([key, p]) => ({
          key,
          name: p.name,
          status: 'available'
        })),
      total: Object.keys(this.providers).length
    };
  }
}

module.exports = AIService;
