const { logger } = require('../utils/logger');

class BaseService {
  constructor(name, config = {}) {
    this.name = name;
    this.config = config;
    this.enabled = config.enabled !== false;
    this.initialized = false;
    this.logger = logger.child({ service: name });
  }


  async initialize() {
    if (this.initialized) {
      return true;
    }

    try {
      await this._initialize();
      this.initialized = true;
      this.logger.info('Service initialisé', { service: this.name });
      return true;
    } catch (error) {
      this.logger.error('Erreur d\'initialisation', { 
        service: this.name, 
        error: error.message 
      });
      throw error;
    }
  }

  async _initialize() {
    // À implémenter dans les classes enfants
  }

  isAvailable() {
    return this.enabled && this.initialized;
  }


  async analyze(url, options = {}) {
    if (!this.isAvailable()) {
      throw new Error(`Service ${this.name} non disponible`);
    }

    const startTime = Date.now();
    
    try {
      this.logger.debug('Début analyse', { 
        service: this.name, 
        url, 
        options 
      });

      const result = await this._analyze(url, options);
      
      const duration = Date.now() - startTime;
      this.logger.debug('Analyse terminée', { 
        service: this.name, 
        url, 
        duration: `${duration}ms` 
      });

      return {
        success: true,
        data: result,
        duration,
        service: this.name,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Erreur analyse', { 
        service: this.name, 
        url, 
        error: error.message,
        duration: `${duration}ms` 
      });

      return {
        success: false,
        error: error.message,
        duration,
        service: this.name,
        timestamp: new Date().toISOString()
      };
    }
  }

  async _analyze(url, options) {
    throw new Error('Méthode _analyze doit être implémentée');
  }

  /**
   * Nettoie les ressources du service
   */
  async cleanup() {
    try {
      await this._cleanup();
      this.initialized = false;
      this.logger.info('Service nettoyé', { service: this.name });
    } catch (error) {
      this.logger.error('Erreur nettoyage', { 
        service: this.name, 
        error: error.message 
      });
    }
  }

  /**
   * Méthode à implémenter dans les classes enfants
   */
  async _cleanup() {
    // À implémenter dans les classes enfants si nécessaire
  }

  /**
   * Retourne les informations du service
   */
  getInfo() {
    return {
      name: this.name,
      enabled: this.enabled,
      initialized: this.initialized,
      available: this.isAvailable()
    };
  }
}

module.exports = BaseService;
