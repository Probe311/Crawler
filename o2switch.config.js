// Configuration spécifique O2switch
module.exports = {
  // Configuration serveur
  port: 3002,
  nodeEnv: 'production',
  
  // Base de données MySQL O2switch
  database: {
    host: 'localhost',
    name: 'crawler',
    password: '49az2756RT893PMEX',
    user: 'julienv',
    port: 3306,
    dialect: 'mysql',
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  
  // CORS pour O2switch
  security: {
    cors: {
      origin: 'crawler.julienvaissier.fr',
      credentials: true
    }
  }
};

