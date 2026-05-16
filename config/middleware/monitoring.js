// middleware/monitoring.js - Système de monitoring des requêtes
const mongoose = require('mongoose');

// Middleware pour monitorer les requêtes lentes
const monitorQuery = function(next) {
  const start = Date.now();
  
  this.on('complete', function() {
    const duration = Date.now() - start;
    
    if (duration > 100) {
      console.warn(`⚠️ Requête lente (${duration}ms):`, {
        collection: this.mongooseCollection.name,
        operation: this.op,
        filter: this.getFilter(),
        duration: `${duration}ms`
      });
    }
  });
  
  next();
};

// Fonction pour obtenir les statistiques de la base de données
const getDatabaseStats = async () => {
  try {
    const stats = await mongoose.connection.db.stats();
    
    console.log('\n' + '='.repeat(60));
    console.log('STATISTIQUES MONGODB');
    console.log('='.repeat(60));
    console.log('Taille de la base:', (stats.dataSize / 1024 / 1024).toFixed(2), 'MB');
    console.log('Taille des index:', (stats.indexSize / 1024 / 1024).toFixed(2), 'MB');
    console.log('Nombre de collections:', stats.collections);
    console.log('Nombre d\'index total:', stats.indexes);
    
    // Stats détaillées par collection
    const collections = ['users', 'posts', 'comments', 'categories'];
    
    console.log('\nSTATISTIQUES PAR COLLECTION:');
    console.log('-'.repeat(60));
    
    for (const collName of collections) {
      try {
        const collStats = await mongoose.connection.db.collection(collName).stats();
        console.log(`\n${collName.toUpperCase()}:`);
        console.log(`  - Documents: ${collStats.count}`);
        console.log(`  - Taille moyenne: ${(collStats.avgObjSize / 1024).toFixed(2)} KB`);
        console.log(`  - Taille totale: ${(collStats.size / 1024 / 1024).toFixed(2)} MB`);
        console.log(`  - Index: ${collStats.nindexes}`);
      } catch (e) {
        console.log(`${collName}: Collection non trouvée`);
      }
    }
    
    console.log('\n' + '='.repeat(60) + '\n');
  } catch (error) {
    console.error('Erreur lors de la récupération des stats:', error.message);
  }
};

// Fonction pour monitorer les opérations
const startMonitoring = (db) => {
  console.log('Monitoring des requêtes MongoDB activé');
  
  // Afficher les stats toutes les minutes
  setInterval(async () => {
    await getDatabaseStats();
  }, 60000); // 60 secondes
};

// Fonction pour appliquer le monitoring à tous les schémas
const applyMonitoring = (schema) => {
  schema.pre('find', monitorQuery);
  schema.pre('findOne', monitorQuery);
  schema.pre('findOneAndUpdate', monitorQuery);
  schema.pre('findOneAndDelete', monitorQuery);
  schema.pre('updateOne', monitorQuery);
  schema.pre('deleteOne', monitorQuery);
};

module.exports = {
  monitorQuery,
  getDatabaseStats,
  startMonitoring,
  applyMonitoring
};
