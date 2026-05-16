// transactions.js - Exemples d'utilisation des transactions MongoDB
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Post = require('./models/Post');
const Category = require('./models/Category');
const Comment = require('./models/Comment');

// Transaction 1: Créer un post avec sa catégorie
const createPostWithCategory = async (postData, categoryName) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    // Créer ou trouver la catégorie
    let category = await Category.findOne({ name: categoryName }).session(session);
    
    if (!category) {
      category = await Category.create([{
        name: categoryName,
        slug: categoryName.toLowerCase().replace(/\s+/g, '-'),
        description: `Catégorie: ${categoryName}`
      }], { session });
      category = category[0];
    }
    
    // Créer le post
    const post = await Post.create([{
      ...postData,
      category: category._id
    }], { session });
    
    // Incrémenter le compteur
    await Category.findByIdAndUpdate(
      category._id,
      { $inc: { postCount: 1 } },
      { session }
    );
    
    await session.commitTransaction();
    console.log('✅ Post créé avec transaction');
    return post[0];
    
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ Transaction échouée:', error.message);
    throw error;
    
  } finally {
    session.endSession();
  }
};

// Transaction 2: Supprimer un utilisateur et réassigner ses posts
const deleteUserAndReassignPosts = async (userId, reassignToUserId) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    // Vérifier que les utilisateurs existent
    const user = await User.findById(userId).session(session);
    const reassignUser = await User.findById(reassignToUserId).session(session);
    
    if (!user || !reassignUser) {
      throw new Error('Utilisateur non trouvé');
    }
    
    // Réassigner les posts
    await Post.updateMany(
      { author: userId },
      { author: reassignToUserId },
      { session }
    );
    
    // Supprimer les commentaires de l'utilisateur
    await Comment.deleteMany(
      { author: userId },
      { session }
    );
    
    // Supprimer l'utilisateur
    await User.findByIdAndDelete(userId, { session });
    
    await session.commitTransaction();
    console.log('✅ Utilisateur supprimé et posts réassignés');
    
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ Transaction échouée:', error.message);
    throw error;
    
  } finally {
    session.endSession();
  }
};

// Transaction 3: Transférer un post vers une autre catégorie
const movePostToCategory = async (postId, newCategoryId) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    const post = await Post.findById(postId).session(session);
    
    if (!post) {
      throw new Error('Post non trouvé');
    }
    
    const oldCategoryId = post.category;
    
    // Mettre à jour le post
    post.category = newCategoryId;
    await post.save({ session });
    
    // Décrémenter l'ancienne catégorie
    if (oldCategoryId) {
      await Category.findByIdAndUpdate(
        oldCategoryId,
        { $inc: { postCount: -1 } },
        { session }
      );
    }
    
    // Incrémenter la nouvelle catégorie
    await Category.findByIdAndUpdate(
      newCategoryId,
      { $inc: { postCount: 1 } },
      { session }
    );
    
    await session.commitTransaction();
    console.log('✅ Post déplacé vers la nouvelle catégorie');
    
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ Transaction échouée:', error.message);
    throw error;
    
  } finally {
    session.endSession();
  }
};

// Transaction 4: Créer un post avec commentaire initial
const createPostWithComment = async (postData, commentData) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    // Créer le post
    const post = await Post.create([postData], { session });
    const newPost = post[0];
    
    // Créer le commentaire
    const comment = await Comment.create([{
      ...commentData,
      post: newPost._id
    }], { session });
    
    await session.commitTransaction();
    console.log('✅ Post créé avec commentaire initial');
    return {
      post: newPost,
      comment: comment[0]
    };
    
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ Transaction échouée:', error.message);
    throw error;
    
  } finally {
    session.endSession();
  }
};

// Transaction 5: Aimer un post (incrémenter les likes)
const likePost = async (postId, userId) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    const post = await Post.findById(postId).session(session);
    
    if (!post) {
      throw new Error('Post non trouvé');
    }
    
    // Vérifier si l'utilisateur a déjà aimé
    const alreadyLiked = post.likes.includes(userId);
    
    if (alreadyLiked) {
      // Supprimer le like
      await Post.findByIdAndUpdate(
        postId,
        { $pull: { likes: userId } },
        { session }
      );
      console.log('✅ Like retiré');
    } else {
      // Ajouter le like
      await Post.findByIdAndUpdate(
        postId,
        { $push: { likes: userId } },
        { session }
      );
      console.log('✅ Like ajouté');
    }
    
    await session.commitTransaction();
    
  } catch (error) {
    await session.abortTransaction();
    console.error('❌ Transaction échouée:', error.message);
    throw error;
    
  } finally {
    session.endSession();
  }
};

// Fonction de test
const testTransactions = async () => {
  try {
    console.log('Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté\n');
    console.log('='.repeat(60) + '\n');
    
    // Exemple d'utilisation (décommenter pour tester)
    /*
    const newPost = await createPostWithCategory(
      {
        title: 'Post avec transaction',
        content: 'Ceci est un post créé avec une transaction...',
        author: 'USER_ID', // Remplacer par un ID réel
      },
      'Technology'
    );
    console.log('Post créé:', newPost._id);
    */
    
    console.log('\nFonctions de transaction disponibles:');
    console.log('1. createPostWithCategory(postData, categoryName)');
    console.log('2. deleteUserAndReassignPosts(userId, reassignToUserId)');
    console.log('3. movePostToCategory(postId, newCategoryId)');
    console.log('4. createPostWithComment(postData, commentData)');
    console.log('5. likePost(postId, userId)');
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exit(1);
  }
};

// Export des fonctions
module.exports = {
  createPostWithCategory,
  deleteUserAndReassignPosts,
  movePostToCategory,
  createPostWithComment,
  likePost
};

// Tester si exécuté directement
if (require.main === module) {
  testTransactions();
}
