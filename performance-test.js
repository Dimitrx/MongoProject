const mongoose = require('mongoose');
const Post = require('./models/Post');
require('dotenv').config();

const testPerformance = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  console.log('🔍 Analyse des performances...\n');

  // Test 1 : Sans index vs Avec index
  console.time('Recherche sans index');
  const result1 = await Post.find({ tags: 'mongodb' }).explain('executionStats');
  console.timeEnd('Recherche sans index');
  console.log('Documents examinés:', result1.executionStats.totalDocsExamined);
  console.log('Documents retournés:', result1.executionStats.nReturned);

  // Test 2 : Recherche avec index de texte
  console.time('\nRecherche avec index texte');
  const result2 = await Post.find({ $text: { $search: 'mongodb aggregation' } }).explain('executionStats');
  console.timeEnd('Recherche avec index texte');
  console.log('Index utilisé:', result2.executionStats.executionStages.indexName);

  // Test 3 : Agrégation avec index
  console.time('\nAgrégation avec index');
  const result3 = await Post.aggregate([
    { $match: { status: 'published' } },
    { $sort: { viewCount: -1 } },
    { $limit: 10 }
  ]).explain('executionStats');
  console.timeEnd('Agrégation avec index');

  console.log('\n Index de la collection Posts:');
  const indexes = await Post.collection.getIndexes();
  console.table(indexes);
};

testPerformance().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});