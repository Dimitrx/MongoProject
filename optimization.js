// optimization.js - Exemples d'optimisation des requêtes
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.set('strictQuery', false);

const Post = require('./models/Post');
const User = require('./models/User');
const Comment = require('./models/Comment');
const Category = require('./models/Category');

// Cache simple en mémoire
const CachedPost = {
  cache: new Map(),
  
  async findById(id) {
    if (this.cache.has(id)) {
      console.log(' Cache hit');
      return this.cache.get(id);
    }
    
    console.log(' Cache miss');
    const post = await Post.findById(id)
      .populate('author category')
      .lean();
    
    this.cache.set(id, post);
    setTimeout(() => this.cache.delete(id), 60000); // Expire après 1 minute
    
    return post;
  }
};

// Requête NON optimisée: charge tout en mémoire
const slowQuery = async () => {
  console.log('\n REQUÊTE NON OPTIMISÉE (Lente):');
  console.time('Requête non optimisée');
  
  const posts = await Post.find({})
    .populate('author')
    .populate('category')
    .populate('comments');
  
  // Filtrer côté JavaScript (très lent!)
  const filtered = posts.filter(p => p.viewCount > 100);
  
  console.timeEnd('Requête non optimisée');
  console.log('Documents chargés:', posts.length);
  console.log('Documents filtrés:', filtered.length);
  
  return filtered;
};

// Requête OPTIMISÉE: filtre à la BD
const optimizedQuery = async () => {
  console.log('\n REQUÊTE OPTIMISÉE (Rapide):');
  console.time('Requête optimisée');
  
  const posts = await Post.find({ viewCount: { $gt: 100 } })
    .select('title excerpt author viewCount createdAt')
    .populate('author', 'username avatar')
    .lean()
    .limit(50);
  
  console.timeEnd('Requête optimisée');
  console.log('Documents retournés:', posts.length);
  
  return posts;
};

// Affichage de posts (utiliser lean)
const getPostsForDisplay = async () => {
  console.log('\n Requête pour affichage (avec lean):');
  console.time('Affichage posts');
  
  const posts = await Post.find({ status: 'published' })
    .select('title excerpt author viewCount createdAt')
    .populate('author', 'username avatar')
    .sort('-createdAt')
    .limit(20)
    .lean(); // Important: retourne des objets JS simples
  
  console.timeEnd('Affichage posts');
  console.log('Posts chargés:', posts.length);
  
  return posts;
};

// Requête pour édition (ne pas utiliser lean)
const getPostForEditing = async (id) => {
  console.log('\n Requête pour édition (sans lean):');
  console.time('Édition post');
  
  const post = await Post.findById(id)
    .populate('author category');
  
  console.timeEnd('Édition post');
  
  return post;
};

// Utiliser where() pour filtrer côté BD
const filterWithWhere = async () => {
  console.log('\n Filtrage avec where:');
  console.time('Filtrage with where');
  
  const posts = await Post.find()
    .where('status').equals('published')
    .where('viewCount').gt(100)
    .sort('-createdAt')
    .limit(30);
  
  console.timeEnd('Filtrage with where');
  console.log('Documents retournés:', posts.length);
  
  return posts;
};

// Pagination correcte
const getPaginatedPosts = async (page = 1, pageSize = 10) => {
  console.log('\n Pagination optimisée:');
  console.time('Pagination');
  
  const skip = (page - 1) * pageSize;
  
  const [posts, total] = await Promise.all([
    Post.find({ status: 'published' })
      .select('title excerpt author viewCount')
      .populate('author', 'username')
      .sort('-createdAt')
      .skip(skip)
      .limit(pageSize)
      .lean(),
    Post.countDocuments({ status: 'published' })
  ]);
  
  console.timeEnd('Pagination');
  
  return {
    data: posts,
    pagination: {
      page,
      pageSize,
      total,
      pages: Math.ceil(total / pageSize)
    }
  };
};

// Agrégation optimisée
const aggregationOptimized = async () => {
  console.log('\n Agrégation optimisée:');
  console.time('Agrégation');
  
  const stats = await Post.aggregate([
    { $match: { status: 'published' } },
    {
      $group: {
        _id: '$author',
        totalPosts: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        avgViews: { $avg: '$viewCount' }
      }
    },
    { $sort: { totalViews: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'authorInfo'
      }
    },
    { $unwind: '$authorInfo' },
    {
      $project: {
        _id: 0,
        author: '$authorInfo.username',
        totalPosts: 1,
        totalViews: 1,
        avgViews: { $round: ['$avgViews', 2] }
      }
    }
  ]);
  
  console.timeEnd('Agrégation');
  console.log('Résultats:', stats.length);
  
  return stats;
};

// Fonction de test
const runOptimizationTests = async () => {
  try {
    console.log('Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté\n');
    console.log('='.repeat(60));
    
    await getPostsForDisplay();
    await getPaginatedPosts(1, 10);
    await filterWithWhere();
    await aggregationOptimized();
    
    console.log('\n' + '='.repeat(60));
    console.log('\n CONSEILS D\'OPTIMISATION:');
    console.log('1. Utiliser lean() pour les lectures pures');
    console.log('2. Utiliser select() pour limiter les champs');
    console.log('3. Filtrer à la BD, pas en JavaScript');
    console.log('4. Utiliser where() pour les filtres complexes');
    console.log('5. Paginer les résultats');
    console.log('6. Utiliser les index appropriés');
    console.log('7. Minimiser les populate()');
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exit(1);
  }
};

// Export des fonctions
module.exports = {
  CachedPost,
  slowQuery,
  optimizedQuery,
  getPostsForDisplay,
  getPostForEditing,
  filterWithWhere,
  getPaginatedPosts,
  aggregationOptimized
};

// Exécuter les tests si lancé directement
if (require.main === module) {
  runOptimizationTests();
}
