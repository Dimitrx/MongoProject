// Script complet de test des performances
const mongoose = require('mongoose');
require('dotenv').config();

const Post = require('./models/Post');
const User = require('./models/User');
const Comment = require('./models/Comment');
const Category = require('./models/Category');

async function testPerformance() {
  try {
    console.log('Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté\n');
    console.log('='.repeat(60) + '\n');

    // Test 1: Recherche sans index vs avec index
    console.log('TEST 1: Recherche par tags');
    console.log('-'.repeat(60));
    
    try {
      console.time('Recherche sans index');
      const result1 = await Post.find({ tags: 'mongodb' }).explain('executionStats');
      console.timeEnd('Recherche sans index');
      console.log('Documents examinés:', result1.executionStats.totalDocsExamined);
      console.log('Documents retournés:', result1.executionStats.nReturned);
      if (result1.executionStats.executionStages.stage !== 'COLLSCAN') {
        console.log('Index utilisé:', result1.executionStats.executionStages.indexName || 'Oui');
      } else {
        console.log('Pas d\'index utilisé (COLLSCAN)');
      }
    } catch (e) {
      console.log('Erreur:', e.message);
    }
    console.log('');

    // Test 2: Recherche avec index texte
    console.log('TEST 2: Recherche texte');
    console.log('-'.repeat(60));
    
    try {
      console.time('Recherche avec index texte');
      const result2 = await Post.find({ $text: { $search: 'mongodb' } }).explain('executionStats');
      console.timeEnd('Recherche avec index texte');
      console.log('Documents examinés:', result2.executionStats.totalDocsExamined);
      console.log('Documents retournés:', result2.executionStats.nReturned);
      console.log('Index utilisé:', result2.executionStats.executionStages.indexName);
    } catch (e) {
      console.log('Erreur:', e.message);
    }
    console.log('');

    // Test 3: Agrégation avec index
    console.log('TEST 3: Agrégation avec match et sort');
    console.log('-'.repeat(60));
    
    try {
      console.time('Agrégation');
      const result3 = await Post.aggregate([
        { $match: { status: 'published' } },
        { $sort: { viewCount: -1 } },
        { $limit: 10 }
      ]).explain('executionStats');
      console.timeEnd('Agrégation');
      console.log('Documents examinés:', result3.executionStats.totalDocsExamined);
      console.log('Documents retournés:', result3.executionStats.nReturned);
    } catch (e) {
      console.log('Erreur:', e.message);
    }
    console.log('');

    // Test 4: Requête avec populate vs lean
    console.log('TEST 4: Populate vs Lean');
    console.log('-'.repeat(60));
    
    console.time('Avec populate');
    const withPopulate = await Post.find({ status: 'published' })
      .populate('author')
      .populate('category')
      .limit(10);
    console.timeEnd('Avec populate');
    console.log('Documents retournés:', withPopulate.length);
    console.log('');

    console.time('Avec lean');
    const withLean = await Post.find({ status: 'published' })
      .populate('author', 'username email')
      .populate('category', 'name')
      .lean()
      .limit(10);
    console.timeEnd('Avec lean');
    console.log('Documents retournés:', withLean.length);
    console.log('');

    // Test 5: Requête non optimisée vs optimisée
    console.log('TEST 5: Requête non optimisée vs optimisée');
    console.log('-'.repeat(60));
    
    console.time('Non optimisée (charge tout)');
    const unoptimized = await Post.find({})
      .populate('author')
      .populate('category')
      .populate('comments');
    const filtered1 = unoptimized.filter(p => p.viewCount > 100);
    console.timeEnd('Non optimisée (charge tout)');
    console.log('Documents retournés après filtre:', filtered1.length);
    console.log('');

    console.time('Optimisée (filtre à la BD)');
    const optimized = await Post.find({ viewCount: { $gt: 100 } })
      .select('title excerpt author viewCount createdAt')
      .populate('author', 'username avatar')
      .lean();
    console.timeEnd('Optimisée (filtre à la BD)');
    console.log('Documents retournés:', optimized.length);
    console.log('');

    // Test 6: Index présents
    console.log('TEST 6: Index dans les collections');
    console.log('-'.repeat(60));
    
    const collections = [
      { model: Post, name: 'Post' },
      { model: User, name: 'User' },
      { model: Comment, name: 'Comment' },
      { model: Category, name: 'Category' }
    ];

    for (const col of collections) {
      try {
        const indexes = await col.model.collection.getIndexes();
        console.log(`\n${col.name}: ${Object.keys(indexes).length} index(es)`);
        Object.entries(indexes).forEach(([name, spec]) => {
          console.log(`  - ${name}`);
        });
      } catch (e) {
        console.log(`${col.name}: Erreur -`, e.message);
      }
    }
    console.log('\n');

    // Test 7: Statistiques MongoDB
    console.log('TEST 7: Statistiques MongoDB');
    console.log('-'.repeat(60));
    
    try {
      const stats = await mongoose.connection.db.stats();
      console.log('Taille base de données:', (stats.dataSize / 1024 / 1024).toFixed(2), 'MB');
      console.log('Taille des index:', (stats.indexSize / 1024 / 1024).toFixed(2), 'MB');
      console.log('Nombre de collections:', stats.collections);
      console.log('Nombre d\'index total:', stats.indexes);
    } catch (e) {
      console.log('Erreur:', e.message);
    }
    console.log('');

    // Test 8: Statistiques par collection
    console.log('TEST 8: Statistiques par collection');
    console.log('-'.repeat(60));
    
    for (const col of collections) {
      try {
        const collStats = await col.model.collection.stats();
        console.log(`\n${col.name}:`);
        console.log('  - Documents:', collStats.count);
        console.log('  - Taille moyenne:', (collStats.avgObjSize / 1024).toFixed(2), 'KB');
        console.log('  - Taille totale:', (collStats.size / 1024 / 1024).toFixed(2), 'MB');
        console.log('  - Index:', collStats.nindexes);
      } catch (e) {
        console.log(`${col.name}: Erreur -`, e.message);
      }
    }

    console.log('\n' + '='.repeat(60) + '\n');
    await mongoose.connection.close();
    console.log('Tests terminés');
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exit(1);
  }
}

testPerformance();
