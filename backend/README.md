# SEO Crawler Backend

Backend léger et intelligent pour l'analyse SEO de sites web, enrichi avec des outils open source gratuits.

## 🚀 Fonctionnalités

### Services d'analyse intégrés

#### 1. **SEO Basique** (`BasicSEOService`)
- Analyse des balises meta (title, description, keywords)
- Vérification des en-têtes (h1-h6)
- Analyse des liens internes et externes
- Évaluation de la qualité du contenu
- Score SEO global

#### 2. **Performance** (`PageSpeedService` + `LighthouseService`)
- **Google PageSpeed Insights** : Métriques de performance via API officielle
- **Lighthouse local** : Audit complet de performance, accessibilité, bonnes pratiques et SEO
- Core Web Vitals (LCP, FID, CLS, FCP, TTI, TBT)
- Recommandations d'optimisation

#### 3. **Validation de code** (`ValidationService`)
- **Validation HTML** : Vérification de la conformité HTML
- **Validation CSS** : Analyse de la syntaxe CSS
- **Validation JavaScript** : Vérification de la syntaxe JS
- **Optimisation** : Minification et recommandations de compression
- Analyse de la taille des fichiers

#### 4. **Sécurité** (`SecurityService`)
- **En-têtes de sécurité** : HSTS, CSP, X-Frame-Options, etc.
- **Analyse SSL/TLS** : Vérification des certificats
- **Configuration DNS** : SPF, DMARC, MX, A records
- **Scan de vulnérabilités** : Tests basiques de sécurité
- Recommandations de sécurité

#### 5. **Optimisation d'images** (`ImageOptimizationService`)
- **Analyse des formats** : JPEG, PNG, WebP, GIF, SVG
- **Optimisation automatique** : Compression et redimensionnement
- **Lazy loading** : Détection et recommandations
- **Attributs alt** : Vérification de l'accessibilité
- Statistiques et économies potentielles

#### 6. **Intelligence Artificielle** (`AIService`)
- **Analyse de contenu** : Qualité et pertinence
- **Recommandations personnalisées** : Basées sur l'IA
- **Multi-providers** : Mistral, Gemini, Groq, OpenRouter
- **Analyse sémantique** : Compréhension du contexte

## 🛠️ Installation

```bash
# Installer les dépendances
npm install

# Configuration des variables d'environnement
cp .env.example .env
```

## ⚙️ Configuration

### Variables d'environnement requises

```env
# Serveur
PORT=3002
NODE_ENV=production
CORS_ORIGIN=crawler.julienvaissier.fr

# Base de données
DB_HOST=localhost
DB_NAME=crawler
DB_USER=root
DB_PASSWORD=
DB_PORT=3306

# Clés API IA
MISTRAL_API_KEY=your_mistral_key
GEMINI_API_KEY=your_gemini_key
GROQ_API_KEY=your_groq_key
OPENROUTER_API_KEY=your_openrouter_key

# Services externes (optionnels)
GOOGLE_PAGESPEED_API_KEY=your_pagespeed_key
GOOGLE_SEARCH_CONSOLE_SERVICE_ACCOUNT=your_service_account
CLARITY_PROJECT_ID=your_clarity_project
CLARITY_API_KEY=your_clarity_key
```

## 🚀 Démarrage

```bash
# Mode développement
npm run dev

# Mode production
npm start

# Tests
npm test

# Linting
npm run lint
```

## 📊 API Endpoints

### Analyse complète d'un site
```http
POST /api/crawl
Content-Type: application/json

{
  "url": "https://example.com",
  "maxPages": 50,
  "mode": "complete"
}
```

### Analyse d'une page unique
```http
POST /api/analyze-page
Content-Type: application/json

{
  "url": "https://example.com/page",
  "options": {
    "lighthouse": true,
    "security": true,
    "images": true
  }
}
```

### Liste des analyses
```http
GET /api/analyses?page=1&limit=20
```

### Détails d'une analyse
```http
GET /api/analyses/:id
```

### Statistiques globales
```http
GET /api/stats
```

### Statut des services
```http
GET /api/services/status
```

## 🔧 Architecture

### Structure des services

```
services/
├── BaseService.js           # Classe de base pour tous les services
├── BasicSEOService.js       # Analyse SEO basique
├── PageSpeedService.js      # Google PageSpeed Insights
├── LighthouseService.js     # Audit Lighthouse local
├── ValidationService.js     # Validation HTML/CSS/JS
├── SecurityService.js       # Analyse de sécurité
├── ImageOptimizationService.js # Optimisation d'images
└── AIService.js             # Intelligence artificielle
```

### Flux d'analyse

1. **Découverte d'URLs** : Crawling du site pour identifier toutes les pages
2. **Analyse parallèle** : Exécution simultanée des services d'analyse
3. **Agrégation** : Compilation des résultats de tous les services
4. **Stockage** : Sauvegarde en base de données
5. **Rapport** : Génération du rapport final

## 📈 Métriques et scores

### Scores par service

- **SEO Basique** : 0-100 (basé sur les bonnes pratiques SEO)
- **Performance** : 0-100 (Core Web Vitals et métriques Lighthouse)
- **Accessibilité** : 0-100 (WCAG guidelines)
- **Bonnes pratiques** : 0-100 (Web standards)
- **Sécurité** : 0-100 (En-têtes et vulnérabilités)
- **Optimisation** : 0-100 (Compression et optimisation)

### Calcul du score global

```javascript
const globalScore = (
  seoScore * 0.25 +
  performanceScore * 0.25 +
  accessibilityScore * 0.15 +
  securityScore * 0.15 +
  optimizationScore * 0.20
);
```

## 🔒 Sécurité

### Mesures implémentées

- **Helmet** : En-têtes de sécurité HTTP
- **CORS** : Configuration stricte des origines
- **Rate Limiting** : Limitation des requêtes par IP
- **Validation** : Validation Joi des entrées
- **Logging** : Traçabilité complète des actions
- **Compression** : Optimisation des réponses

### Bonnes pratiques

- Validation stricte des URLs d'entrée
- Timeout sur toutes les requêtes externes
- Gestion d'erreur robuste
- Logs sécurisés (pas de données sensibles)

## 📝 Logs

### Format des logs

```json
{
  "level": "info",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "component": "Crawler",
  "service": "lighthouse",
  "message": "Audit Lighthouse terminé",
  "url": "https://example.com",
  "duration": 15000
}
```

### Niveaux de log

- **error** : Erreurs critiques
- **warn** : Avertissements
- **info** : Informations générales
- **debug** : Détails de débogage

## 🧪 Tests

```bash
# Tests unitaires
npm test

# Tests d'intégration
npm run test:integration

# Couverture de code
npm run test:coverage
```

## 📦 Déploiement

### Prérequis serveur

- **Node.js** : >= 18.0.0
- **MySQL** : >= 8.0
- **Chrome** : Pour Lighthouse (headless)
- **RAM** : >= 2GB recommandé
- **CPU** : >= 2 cores

### Variables de production

```env
NODE_ENV=production
PORT=3002
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=info
```

## 🔄 Maintenance

### Tâches régulières

- **Nettoyage des logs** : Rotation automatique
- **Optimisation base** : Maintenance MySQL
- **Mise à jour dépendances** : Sécurité et performance
- **Monitoring** : Surveillance des services

### Monitoring recommandé

- **Uptime** : Disponibilité du service
- **Performance** : Temps de réponse des analyses
- **Erreurs** : Taux d'erreur des services
- **Ressources** : CPU, RAM, disque

## 🤝 Contribution

### Standards de code

- **ESLint** : Linting automatique
- **Prettier** : Formatage du code
- **Conventional Commits** : Messages de commit
- **Tests** : Couverture minimale 80%

### Processus

1. Fork du projet
2. Création d'une branche feature
3. Développement avec tests
4. Pull Request avec description
5. Review et merge

## 📄 Licence

MIT License - Voir le fichier LICENSE pour plus de détails.

## 🆘 Support

Pour toute question ou problème :

- **Issues GitHub** : Pour les bugs et demandes de fonctionnalités
- **Documentation** : Ce README et les commentaires de code
- **Logs** : Vérifier les logs pour diagnostiquer les problèmes

---

**SEO Crawler Backend** - Version 2.0.0  
Développé avec ❤️ pour l'optimisation web
