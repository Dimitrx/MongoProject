// ============================================
// EXERCICES PRATIQUES MONGODB/MONGOOSE
// Focus sur les opérations MongoDB uniquement
// ============================================

const mongoose = require('mongoose');
require('dotenv').config();

// ==========================================
// CONNEXION À MONGODB
// ==========================================
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tp_blog');
    console.log(' MongoDB connecté');
  } catch (error) {
    console.error(' Erreur de connexion:', error.message);
    process.exit(1);
  }
};

// ==========================================
// PARTIE 1 : SCHÉMAS COMPLETS À IMPLÉMENTER
// ==========================================

//  EXERCICE 1.1 : Schéma User
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 30,
    match: /^[a-zA-Z0-9]+$/
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: String,
  lastName: String,
  age: {
    type: Number,
    min: 13,
    max: 120
  },
  bio: String,
  avatar: String,
  role: {
    type: String,
    enum: ['user', 'moderator', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date
}, {
  timestamps: true
});

// Ajouter la méthode virtuelle fullName
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ajouter la méthode d'instance updateLastLogin
userSchema.methods.updateLastLogin = async function() {
  this.lastLogin = new Date();
  return await this.save();
};

const User = mongoose.model('User', userSchema);

//  EXERCICE 1.2 : Schéma Post
const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 200
  },
  content: {
    type: String,
    required: true,
    minlength: 10
  },
  excerpt: String,
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  tags: [String],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  viewCount: {
    type: Number,
    default: 0
  },
  likes: [mongoose.Schema.Types.ObjectId],
  publishedAt: Date,
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const Post = mongoose.model('Post', postSchema);

//  EXERCICE 1.3 : Schéma Comment
const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    minlength: 1,
    maxlength: 5000
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  },
  likes: [mongoose.Schema.Types.ObjectId],
  isEdited: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const Comment = mongoose.model('Comment', commentSchema);

//  EXERCICE 1.4 : Schéma Category
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  slug: {
    type: String,
    unique: true
  },
  description: String,
  color: String,
  icon: String,
  postCount: {
    type: Number,
    default: 0
  }
});

const Category = mongoose.model('Category', categorySchema);

// ==========================================
// PARTIE 2 : OPÉRATIONS CRUD
// ==========================================

const crudOperations = {
  //  EXERCICE 2.1 : CREATE
  async createExamples() {
    console.log('\n CRÉATION DE DOCUMENTS\n');
    
    try {
      // 1. Créer un utilisateur simple
      const user1 = await User.create({
        username: 'johndoe',
        email: 'john@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        age: 28,
        bio: 'Développeur passionné',
        role: 'admin'
      });
      console.log(' Utilisateur créé:', user1.username);
      
      // 2. Créer plusieurs utilisateurs en une fois
      const users = await User.insertMany([
        {
          username: 'janesmith',
          email: 'jane@example.com',
          password: 'password123',
          firstName: 'Jane',
          lastName: 'Smith',
          age: 25
        },
        {
          username: 'bobwilson',
          email: 'bob@example.com',
          password: 'password123',
          firstName: 'Bob',
          lastName: 'Wilson',
          age: 35
        }
      ]);
      console.log(` ${users.length} utilisateurs créés`);
      
      // 3. Créer une catégorie
      const category = await Category.create({
        name: 'Technology',
        slug: 'technology',
        description: 'Articles sur la technologie',
        color: '#3B82F6',
        icon: ''
      });
      console.log(' Catégorie créée:', category.name);
      
      // 4. Créer un post avec références
      const post = await Post.create({
        title: 'Getting Started with MongoDB',
        content: 'MongoDB is a powerful NoSQL database that stores data in JSON-like documents...',
        excerpt: 'Introduction à MongoDB',
        author: user1._id,
        category: category._id,
        tags: ['mongodb', 'database', 'nosql'],
        status: 'published',
        featured: true
      });
      console.log(' Post créé:', post.title);
      
      // 5. Créer un commentaire sur le post
      const comment = await Comment.create({
        content: 'Excellent article ! Très utile pour débuter.',
        author: users[0]._id,
        post: post._id
      });
      console.log(' Commentaire créé');
      
      return { user1, users, category, post, comment };
    } catch (error) {
      console.error(' Erreur création:', error.message);
    }
  },
  
  //  EXERCICE 2.2 : READ
  async readExamples() {
    console.log('\n LECTURE DE DOCUMENTS\n');
    
    try {
      // 1. Trouver tous les utilisateurs
      const allUsers = await User.find();
      console.log(` Total utilisateurs: ${allUsers.length}`);
      
      // 2. Trouver un utilisateur par ID
      if (allUsers.length > 0) {
        const oneUser = await User.findById(allUsers[0]._id);
        console.log(' Utilisateur trouvé:', oneUser?.username);
      }
      
      // 3. Trouver avec conditions
      const activeUsers = await User.find({ isActive: true });
      console.log(` Utilisateurs actifs: ${activeUsers.length}`);
      
      // 4. Trouver avec opérateurs de comparaison
      const adults = await User.find({ age: { $gte: 18 } });
      console.log(` Adultes (>=18 ans): ${adults.length}`);
      
      // 5. Projection (sélection de champs)
      const userNames = await User.find({}, 'username email');
      console.log(' Projection appliquée, champs limités');
      
      // 6. Tri et limite
      const recentPosts = await Post.find()
        .sort({ createdAt: -1 })
        .limit(5);
      console.log(` ${recentPosts.length} posts récents`);
      
      // 7. Pagination
      const page = 1;
      const limit = 10;
      const paginatedPosts = await Post.find()
        .skip((page - 1) * limit)
        .limit(limit);
      console.log(` Page ${page} avec ${paginatedPosts.length} posts`);
      
      // 8. Compter les documents
      const postCount = await Post.countDocuments({ status: 'published' });
      console.log(` Posts publiés: ${postCount}`);
      
      // 9. Distinct values
      const allTags = await Post.distinct('tags');
      console.log(` Tags uniques trouvés: ${allTags.length}`);
      
      // 10. Exists
      const hasAvatar = await User.find({ avatar: { $exists: true } });
      console.log(` Utilisateurs avec avatar: ${hasAvatar.length}`);
      
      return { allUsers, recentPosts, paginatedPosts, postCount, allTags };
    } catch (error) {
      console.error(' Erreur lecture:', error.message);
    }
  },
  
  //  EXERCICE 2.3 : UPDATE
  async updateExamples() {
    console.log('\n  MISE À JOUR DE DOCUMENTS\n');
    
    try {
      // 1. UpdateOne
      const result1 = await User.updateOne(
        { username: 'johndoe' },
        { $set: { bio: 'Bio mise à jour' } }
      );
      console.log(`UpdateOne: ${result1.modifiedCount} document modifié`);
      
      // 2. UpdateMany
      const result2 = await User.updateMany(
        { role: 'user' },
        { $set: { isActive: true } }
      );
      console.log(`UpdateMany: ${result2.modifiedCount} utilisateurs modifiés`);
      
      // 3. FindByIdAndUpdate
      const allUsers = await User.find();
      if (allUsers.length > 0) {
        const updatedUser = await User.findByIdAndUpdate(
          allUsers[0]._id,
          { age: 30 },
          { new: true }
        );
        console.log('FindByIdAndUpdate:', updatedUser?.username);
      }
      
      // 4. FindOneAndUpdate avec upsert
      const category = await Category.findOneAndUpdate(
        { name: 'Design' },
        { 
          $set: { description: 'Articles sur le design' },
          $inc: { postCount: 1 }
        },
        { upsert: true, new: true }
      );
      console.log('FindOneAndUpdate avec upsert:', category.name);
      
      // 5. Opérateurs de mise à jour
      
      // $inc - Incrémenter
      const allPosts = await Post.find();
      if (allPosts.length > 0) {
        await Post.updateOne(
          { _id: allPosts[0]._id },
          { $inc: { viewCount: 1 } }
        );
        console.log('$inc: viewCount augmenté de 1');
      }
      
      // $push - Ajouter à un tableau
      if (allPosts.length > 0) {
        await Post.updateOne(
          { _id: allPosts[0]._id },
          { $push: { tags: 'updated' } }
        );
        console.log('$push: tag ajouté au tableau');
      }
      
      // $pull - Retirer d'un tableau
      if (allPosts.length > 0) {
        await Post.updateOne(
          { _id: allPosts[0]._id },
          { $pull: { tags: 'updated' } }
        );
        console.log('$pull: tag retiré du tableau');
      }
      
      // $addToSet - Ajouter si unique
      if (allPosts.length > 0 && allUsers.length > 0) {
        await Post.updateOne(
          { _id: allPosts[0]._id },
          { $addToSet: { likes: allUsers[0]._id } }
        );
        console.log('$addToSet: like ajouté si unique');
      }
    } catch (error) {
      console.error(' Erreur mise à jour:', error.message);
    }
  },
  
  //  EXERCICE 2.4 : DELETE
  async deleteExamples() {
    console.log('\n SUPPRESSION DE DOCUMENTS\n');
    
    try {
      // 1. DeleteOne
      const comment = await Comment.findOne();
      if (comment) {
        await Comment.deleteOne({ _id: comment._id });
        console.log('DeleteOne: 1 commentaire supprimé');
      }
      
      // 2. DeleteMany
      const result = await Comment.deleteMany({
        createdAt: { $lt: new Date('2020-01-01') }
      });
      console.log(`DeleteMany: ${result.deletedCount} vieux commentaires supprimés`);
      
      // 3. FindByIdAndDelete
      const post = await Post.findOne();
      if (post) {
        const deletedPost = await Post.findByIdAndDelete(post._id);
        console.log('FindByIdAndDelete: post supprimé');
        
        // 5. Suppression en cascade
        await Comment.deleteMany({ post: post._id });
        console.log('Commentaires du post supprimés');
      }
      
      // 4. FindOneAndDelete
      const deletedUser = await User.findOneAndDelete({ 
        email: 'test@test.com' 
      });
      if (deletedUser) {
        console.log('FindOneAndDelete: utilisateur supprimé');
      } else {
        console.log('FindOneAndDelete: aucun utilisateur trouvé');
      }
    } catch (error) {
      console.error(' Erreur suppression:', error.message);
    }
  }
};

// ==========================================
// PARTIE 3 : RELATIONS ET POPULATION
// ==========================================

const relationOperations = {
  //  EXERCICE 3.1 : Population basique
  async populationExamples() {
    console.log('\n🔗 POPULATION DE RÉFÉRENCES\n');
    
    try {
      // 1. Population simple
      const posts = await Post.find().populate('author');
      console.log(`Population simple: ${posts.length} posts avec auteurs`);
      
      // 2. Population avec sélection de champs
      const postsMinimal = await Post.find()
        .populate('author', 'username email avatar');
      console.log('Population avec projection de champs');
      
      // 3. Population multiple
      const fullPosts = await Post.find()
        .populate('author')
        .populate('category');
      console.log('Population multiple (author et category)');
      
      // 4. Population imbriquée
      const postWithComments = await Post.findOne()
        .populate({
          path: 'comments',
          populate: {
            path: 'author',
            select: 'username avatar'
          }
        });
      if (postWithComments) {
        console.log('Population imbriquée');
      }
      
      // 5. Population conditionnelle
      const publishedPosts = await Post.find({ status: 'published' })
        .populate({
          path: 'author',
          match: { isActive: true },
          select: 'username'
        });
      console.log(`Population conditionnelle: ${publishedPosts.length} posts`);
      
      // 6. Obtenir tous les commentaires d'un post avec leurs auteurs
      const comments = await Comment.find()
        .populate('author', 'username')
        .populate('post', 'title');
      console.log(`Commentaires avec auteurs: ${comments.length}`);
      
      // 7. Obtenir un utilisateur avec tous ses posts
      const users = await User.find();
      if (users.length > 0) {
        const userPosts = await Post.find({ author: users[0]._id })
          .populate('author', 'username');
        console.log(`Posts d'un utilisateur: ${userPosts.length}`);
      }
    } catch (error) {
      console.error(' Erreur population:', error.message);
    }
  },
  
  //  EXERCICE 3.2 : Références virtuelles
  async virtualPopulation() {
    console.log('\n POPULATION VIRTUELLE\n');
    
    try {
      // Ajouter une population virtuelle au schéma User
      userSchema.virtual('userPosts', {
        ref: 'Post',
        localField: '_id',
        foreignField: 'author'
      });
      
      // Utilisation
      const usersWithPosts = await User.find().populate('userPosts');
      console.log('Population virtuelle configurée');
    } catch (error) {
      console.error(' Erreur population virtuelle:', error.message);
    }
  }
};

// ==========================================
// PARTIE 4 : REQUÊTES AVANCÉES
// ==========================================

const advancedQueries = {
  //  EXERCICE 4.1 : Opérateurs de requête
  async queryOperators() {
    console.log('\n OPÉRATEURS DE REQUÊTE\n');
    
    try {
      // Comparaison
      const olderUsers = await User.find({ age: { $gte: 30 } });
      console.log(`Utilisateurs >= 30 ans: ${olderUsers.length}`);
      
      // $in, $nin
      const specificRoles = await User.find({ 
        role: { $in: ['admin', 'moderator'] } 
      });
      console.log(`Admin et modérateurs: ${specificRoles.length}`);
      
      // $exists
      const withBio = await User.find({ bio: { $exists: true } });
      console.log(`Utilisateurs avec bio: ${withBio.length}`);
      
      // $regex
      const emailDomain = await User.find({ 
        email: { $regex: /@gmail\.com$/i } 
      });
      console.log(`Utilisateurs Gmail: ${emailDomain.length}`);
      
      // $or, $and
      const complexQuery = await Post.find({
        $or: [
          { viewCount: { $gte: 100 } },
          { featured: true }
        ],
        $and: [
          { status: 'published' },
          { category: { $exists: true } }
        ]
      });
      console.log(`Requête complexe ($or, $and): ${complexQuery.length} posts`);
      
      // $elemMatch pour les tableaux
      const specificTag = await Post.find({
        tags: { $elemMatch: { $eq: 'mongodb' } }
      });
      console.log(`Posts avec tag 'mongodb': ${specificTag.length}`);
      
      // $size
      const exactTagCount = await Post.find({
        tags: { $size: 3 }
      });
      console.log(`Posts avec exactement 3 tags: ${exactTagCount.length}`);
    } catch (error) {
      console.error(' Erreur opérateurs:', error.message);
    }
  },
  
  //  EXERCICE 4.2 : Recherche de texte
  async textSearch() {
    console.log('\n RECHERCHE DE TEXTE\n');
    
    try {
      // Créer un index de texte
      await Post.collection.createIndex({ 
        title: 'text', 
        content: 'text',
        tags: 'text'
      });
      console.log('Index de texte créé');
      
      // Recherche de texte
      const searchResults = await Post.find({
        $text: { $search: 'mongodb database' }
      })
      .select({ score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .limit(10);
      
      console.log(`Résultats de recherche: ${searchResults.length}`);
    } catch (error) {
      console.error(' Erreur recherche texte:', error.message);
    }
  },
  
  //  EXERCICE 4.3 : Agrégation
  async aggregationPipeline() {
    console.log('\n PIPELINE D\'AGRÉGATION\n');
    
    try {
      // 1. Statistiques des posts par auteur
      const authorStats = await Post.aggregate([
        { $match: { status: 'published' } },
        {
          $group: {
            _id: '$author',
            totalPosts: { $sum: 1 },
            totalViews: { $sum: '$viewCount' },
            avgViews: { $avg: '$viewCount' },
            maxViews: { $max: '$viewCount' },
            minViews: { $min: '$viewCount' },
            allTags: { $push: '$tags' }
          }
        },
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
            author: '$authorInfo.username',
            email: '$authorInfo.email',
            stats: {
              posts: '$totalPosts',
              views: '$totalViews',
              avgViews: { $round: ['$avgViews', 2] }
            }
          }
        },
        { $sort: { 'stats.views': -1 } },
        { $limit: 10 }
      ]);
      
      console.log(`Statistiques auteurs: ${authorStats.length} auteurs`);
      
      // 2. Catégories populaires
      const popularCategories = await Post.aggregate([
        { $match: { status: 'published' } },
        { $group: {
          _id: '$category',
          postCount: { $sum: 1 },
          totalViews: { $sum: '$viewCount' }
        }},
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryInfo'
          }
        },
        { $unwind: '$categoryInfo' },
        { $sort: { postCount: -1 } },
        { $limit: 5 }
      ]);
      
      console.log(`Catégories populaires: ${popularCategories.length}`);
      
      // 3. Dashboard stats avec $facet
      const dashboardStats = await Post.aggregate([
        {
          $facet: {
            byStatus: [
              { $group: { _id: '$status', count: { $sum: 1 } } }
            ],
            topTags: [
              { $unwind: '$tags' },
              { $group: { _id: '$tags', count: { $sum: 1 } } },
              { $sort: { count: -1 } },
              { $limit: 10 }
            ],
            totalStats: [
              {
                $group: {
                  _id: null,
                  totalPosts: { $sum: 1 },
                  totalViews: { $sum: '$viewCount' },
                  avgViews: { $avg: '$viewCount' }
                }
              }
            ]
          }
        }
      ]);
      
      console.log('Dashboard stats généré');
    } catch (error) {
      console.error(' Erreur agrégation:', error.message);
    }
  }
};

// ==========================================
// PARTIE 5 : VALIDATIONS ET MIDDLEWARE
// ==========================================

const validationAndMiddleware = {
  //  EXERCICE 5.1 : Validations personnalisées
  setupValidations() {
    console.log('\n  VALIDATIONS PERSONNALISÉES\n');
    
    // Validation email personnalisée
    userSchema.path('email').validate({
      validator: function(email) {
        return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);
      },
      message: 'Email invalide: {VALUE}'
    });
    
    // Validation username
    userSchema.path('username').validate({
      validator: async function(username) {
        if (this.isNew) {
          const count = await mongoose.models.User.countDocuments({
            username: username
          });
          return count === 0;
        }
        return true;
      },
      message: 'Username déjà utilisé'
    });
    
    // Validation de l'âge
    userSchema.path('age').validate({
      validator: function(age) {
        return age >= 13 && age <= 120;
      },
      message: 'L\'âge doit être entre 13 et 120 ans'
    });
    
    // Validation des tags
    postSchema.path('tags').validate({
      validator: function(tags) {
        if (!tags) return true;
        return tags.length <= 10 && tags.every(tag => tag.length <= 20);
      },
      message: 'Max 10 tags, chaque tag max 20 caractères'
    });
    
    console.log('Validations configurées');
  },
  
  //  EXERCICE 5.2 : Middleware
  setupMiddleware() {
    console.log('\n  MIDDLEWARE\n');
    
    // Pre-save middleware
    userSchema.pre('save', async function(next) {
      // Générer avatar par défaut
      if (!this.avatar) {
        this.avatar = `https://ui-avatars.com/api/?name=${this.firstName}+${this.lastName}`;
      }
      
      // Normaliser l'email
      this.email = this.email.toLowerCase();
      
      console.log('Pre-save middleware: préparation du document');
      next();
    });
    
    // Post-save middleware
    postSchema.post('save', async function(doc) {
      // Incrémenter le compteur de la catégorie
      if (doc.category) {
        await Category.findByIdAndUpdate(
          doc.category,
          { $inc: { postCount: 1 } }
        );
        console.log('Post-save middleware: postCount incrémenté');
      }
    });
    
    // Query middleware
    postSchema.pre(/^find/, function() {
      // Exclure les brouillons par défaut
      if (!this.getQuery().status) {
        this.where({ status: { $ne: 'draft' } });
      }
    });
    
    console.log('Middleware configuré');
  }
};

// ==========================================
// PARTIE 6 : OPTIMISATION ET INDEX
// ==========================================

const optimization = {
  //  EXERCICE 6.1 : Création d'index
  async createIndexes() {
    console.log('\n CRÉATION D\'INDEX\n');
    
    try {
      // Index simples
      await User.collection.createIndex({ email: 1 });
      await User.collection.createIndex({ username: 1 }, { unique: true });
      console.log('Index simples créés');
      
      // Index composés
      await Post.collection.createIndex({ author: 1, createdAt: -1 });
      await Post.collection.createIndex({ category: 1, status: 1, viewCount: -1 });
      console.log('Index composés créés');
      
      // Index partiel
      await Post.collection.createIndex(
        { featured: 1, viewCount: -1 },
        { 
          partialFilterExpression: { 
            status: 'published' 
          } 
        }
      );
      console.log('Index partiel créé');
      
      // Lister tous les index
      const indexes = await Post.collection.getIndexes();
      console.log(`Nombre d'index sur Posts: ${Object.keys(indexes).length}`);
    } catch (error) {
      console.error(' Erreur création index:', error.message);
    }
  },
  
  //  EXERCICE 6.2 : Analyse des performances
  async analyzePerformance() {
    console.log('\n ANALYSE DES PERFORMANCES\n');
    
    try {
      // Explain pour analyser une requête
      const explanation = await Post.find({ 
        status: 'published', 
        viewCount: { $gte: 100 } 
      }).explain('executionStats');
      
      const stats = explanation.executionStats;
      console.log('Statistiques d\'exécution:');
      console.log(`   - Documents examinés: ${stats.totalDocsExamined}`);
      console.log(`   - Documents retournés: ${stats.nReturned}`);
      console.log(`   - Temps: ${stats.executionTimeMillis}ms`);
      console.log(`   - Index utilisé: ${stats.executionStages.indexName || 'AUCUN'}`);
    } catch (error) {
      console.error(' Erreur analyse performance:', error.message);
    }
  },
  
  //  EXERCICE 6.3 : Optimisation des requêtes
  async optimizeQueries() {
    console.log('\n OPTIMISATION DES REQUÊTES\n');
    
    try {
      // Utiliser lean() pour de meilleures performances
      const posts = await Post.find({ status: 'published' })
        .select('title excerpt author viewCount')
        .populate('author', 'username')
        .limit(20)
        .lean();
      console.log(`.lean() appliqué: ${posts.length} posts`);
      
      // Utiliser les projections pour limiter les données
      const minimalUsers = await User.find({}, {
        password: 0,
        __v: 0
      });
      console.log(`Projection appliquée: ${minimalUsers.length} users`);
      
      // Curseur pour traiter de grandes quantités
      const cursor = Post.find({ status: 'published' }).cursor();
      let count = 0;
      
      for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
        count++;
      }
      console.log(`Curseur utilisé: ${count} documents traités`);
    } catch (error) {
      console.error(' Erreur optimisation:', error.message);
    }
  }
};

// ==========================================
// FONCTION PRINCIPALE D'EXÉCUTION
// ==========================================

const runExercises = async () => {
  await connectDB();
  
  console.log('\n' + '='.repeat(60));
  console.log(' DÉBUT DES EXERCICES MONGODB/MONGOOSE');
  console.log('='.repeat(60));
  
  // Nettoyer la base de données
  if (process.env.CLEAN_DB === 'true') {
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await Category.deleteMany({});
    console.log('🧹 Base de données nettoyée\n');
  }
  
  // Exécuter les exercices dans l'ordre
  try {
    // Partie 1 : Schémas
    console.log('PARTIE 1 : SCHÉMAS ET MODÈLES');
    console.log('-'.repeat(60));
    
    // Partie 2 : CRUD
    console.log('\nPARTIE 2 : OPÉRATIONS CRUD');
    console.log('-'.repeat(60));
    await crudOperations.createExamples();
    await crudOperations.readExamples();
    await crudOperations.updateExamples();
    // await crudOperations.deleteExamples(); // Commenté pour garder les données
    
    // Partie 3 : Relations
    console.log('\nPARTIE 3 : RELATIONS ET POPULATION');
    console.log('-'.repeat(60));
    await relationOperations.populationExamples();
    await relationOperations.virtualPopulation();
    
    // Partie 4 : Requêtes avancées
    console.log('\nPARTIE 4 : REQUÊTES AVANCÉES');
    console.log('-'.repeat(60));
    await advancedQueries.queryOperators();
    await advancedQueries.textSearch();
    await advancedQueries.aggregationPipeline();
    
    // Partie 5 : Validations et Middleware
    console.log('\nPARTIE 5 : VALIDATIONS ET MIDDLEWARE');
    console.log('-'.repeat(60));
    validationAndMiddleware.setupValidations();
    validationAndMiddleware.setupMiddleware();
    
    // Partie 6 : Optimisation
    console.log('\nPARTIE 6 : OPTIMISATION ET INDEX');
    console.log('-'.repeat(60));
    await optimization.createIndexes();
    await optimization.analyzePerformance();
    await optimization.optimizeQueries();
    
  } catch (error) {
    console.error(' Erreur dans les exercices:', error);
  } finally {
    // Fermer la connexion
    await mongoose.connection.close();
    console.log('\n' + '='.repeat(60));
    console.log(' FIN DES EXERCICES - Connexion MongoDB fermée');
    console.log('='.repeat(60) + '\n');
  }
};

// Exécuter si le fichier est lancé directement
if (require.main === module) {
  runExercises();
}

// Exporter pour utilisation dans d'autres fichiers
module.exports = {
  User,
  Post,
  Comment,
  Category,
  connectDB,
  crudOperations,
  relationOperations,
  advancedQueries,
  validationAndMiddleware,
  optimization,
  runExercises
};
