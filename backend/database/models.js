const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config');

// Initialisation de Sequelize
const sequelize = new Sequelize(
  config.database.name,
  config.database.user,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: config.database.dialect,
    logging: false, // Désactiver les logs SQL
    pool: config.database.pool,
    define: {
      timestamps: true,
      underscored: true
    }
  }
);

// Modèle pour les analyses
const Analysis = sequelize.define('Analysis', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      isUrl: true
    }
  },
  mode: {
    type: DataTypes.ENUM('quick', 'standard', 'complete'),
    defaultValue: 'standard'
  },
  status: {
    type: DataTypes.ENUM('pending', 'running', 'completed', 'failed', 'paused'),
    defaultValue: 'pending'
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    }
  },
  totalPages: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  analyzedPages: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  startedAt: {
    type: DataTypes.DATE
  },
  completedAt: {
    type: DataTypes.DATE
  },
  errorMessage: {
    type: DataTypes.TEXT
  },
  options: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'analyses',
  indexes: [
    {
      fields: ['url']
    },
    {
      fields: ['status']
    },
    {
      fields: ['created_at']
    }
  ]
});

// Modèle pour les résultats de pages
const PageResult = sequelize.define('PageResult', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  analysisId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'analyses',
      key: 'id'
    }
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  title: {
    type: DataTypes.STRING(200)
  },
  description: {
    type: DataTypes.TEXT
  },
  statusCode: {
    type: DataTypes.INTEGER
  },
  loadTime: {
    type: DataTypes.INTEGER // en millisecondes
  },
  score: {
    type: DataTypes.DECIMAL(5, 2),
    validate: {
      min: 0,
      max: 100
    }
  },
  
  // Métriques SEO
  seoMetrics: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  
  // Métriques Performance
  performanceMetrics: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  
  // Métriques Accessibilité
  accessibilityMetrics: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  
  // Métriques Contenu
  contentMetrics: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  
  // Recommandations
  recommendations: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  
  // Erreurs
  errors: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  
  // Données brutes
  rawData: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'page_results',
  indexes: [
    {
      fields: ['analysis_id']
    },
    {
      fields: ['url']
    },
    {
      fields: ['score']
    }
  ]
});

// Modèle pour les métriques globales
const GlobalMetrics = sequelize.define('GlobalMetrics', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  analysisId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'analyses',
      key: 'id'
    }
  },
  averageScore: {
    type: DataTypes.DECIMAL(5, 2)
  },
  totalIssues: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  criticalIssues: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  warnings: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  seoScore: {
    type: DataTypes.DECIMAL(5, 2)
  },
  performanceScore: {
    type: DataTypes.DECIMAL(5, 2)
  },
  accessibilityScore: {
    type: DataTypes.DECIMAL(5, 2)
  },
  contentScore: {
    type: DataTypes.DECIMAL(5, 2)
  },
  summary: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'global_metrics',
  indexes: [
    {
      fields: ['analysis_id']
    }
  ]
});

// Modèle pour les configurations
const Configuration = sequelize.define('Configuration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  value: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  description: {
    type: DataTypes.STRING(500)
  }
}, {
  tableName: 'configurations',
  indexes: [
    {
      fields: ['key']
    }
  ]
});

// Définir les relations
Analysis.hasMany(PageResult, {
  foreignKey: 'analysisId',
  as: 'pages',
  onDelete: 'CASCADE'
});

PageResult.belongsTo(Analysis, {
  foreignKey: 'analysisId',
  as: 'analysis'
});

Analysis.hasOne(GlobalMetrics, {
  foreignKey: 'analysisId',
  as: 'metrics',
  onDelete: 'CASCADE'
});

GlobalMetrics.belongsTo(Analysis, {
  foreignKey: 'analysisId',
  as: 'analysis'
});

// Fonctions utilitaires
const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données établie');
    
    // Synchroniser les modèles
    await sequelize.sync({ alter: true });
    console.log('✅ Modèles synchronisés');
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion à la base de données:', error);
    return false;
  }
};

const closeDatabase = async () => {
  await sequelize.close();
};

module.exports = {
  sequelize,
  Analysis,
  PageResult,
  GlobalMetrics,
  Configuration,
  initializeDatabase,
  closeDatabase
};
