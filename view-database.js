// Script pour visualiser le contenu de la base de données MongoDB
const mongoose = require('mongoose');
require('dotenv').config();

// Importer les modèles
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const Category = require('./models/Category');

async function viewDatabase() {
  try {
    // Connexion à MongoDB
    console.log('Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté à la base de données\n');
    console.log('='.repeat(60) + '\n');

    // Afficher les utilisateurs
    console.log('UTILISATEURS');
    console.log('-'.repeat(60));
    const users = await User.find();
    if (users.length === 0) {
      console.log('Aucun utilisateur trouvé');
    } else {
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. ${user.username}`);
        console.log(`   ID: ${user._id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Nom: ${user.firstName} ${user.lastName}`);
        console.log(`   Age: ${user.age}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Actif: ${user.isActive}`);
      });
    }
    console.log('\n' + '='.repeat(60) + '\n');

    // Afficher les catégories
    console.log('CATEGORIES');
    console.log('-'.repeat(60));
    const categories = await Category.find();
    if (categories.length === 0) {
      console.log('Aucune catégorie trouvée');
    } else {
      categories.forEach((category, index) => {
        console.log(`\n${index + 1}. ${category.name}`);
        console.log(`   ID: ${category._id}`);
        console.log(`   Slug: ${category.slug}`);
        console.log(`   Description: ${category.description}`);
        console.log(`   Posts: ${category.postCount}`);
      });
    }
    console.log('\n' + '='.repeat(60) + '\n');

    // Afficher les articles
    console.log('ARTICLES (POSTS)');
    console.log('-'.repeat(60));
    const posts = await Post.find().populate('author', 'username').populate('category', 'name');
    if (posts.length === 0) {
      console.log('Aucun article trouvé');
    } else {
      posts.forEach((post, index) => {
        console.log(`\n${index + 1}. ${post.title}`);
        console.log(`   ID: ${post._id}`);
        console.log(`   Auteur: ${post.author ? post.author.username : 'Auteur supprimé'}`);
        console.log(`   Catégorie: ${post.category ? post.category.name : 'Catégorie supprimée'}`);
        console.log(`   Contenu: ${post.content.substring(0, 50)}...`);
        console.log(`   Tags: ${post.tags.join(', ')}`);
        console.log(`   Statut: ${post.status}`);
        console.log(`   Vues: ${post.viewCount}`);
        console.log(`   À la une: ${post.featured}`);
      });
    }
    console.log('\n' + '='.repeat(60) + '\n');

    // Afficher les commentaires
    console.log('COMMENTAIRES');
    console.log('-'.repeat(60));
    const comments = await Comment.find().populate('author', 'username').populate('post', 'title');
    if (comments.length === 0) {
      console.log('Aucun commentaire trouvé');
    } else {
      comments.forEach((comment, index) => {
        console.log(`\n${index + 1}. Commentaire`);
        console.log(`   ID: ${comment._id}`);
        console.log(`   Article: ${comment.post ? comment.post.title : 'Article supprimé'}`);
        console.log(`   Auteur: ${comment.author ? comment.author.username : 'Auteur supprimé'}`);
        console.log(`   Contenu: ${comment.content.substring(0, 50)}...`);
        console.log(`   Likes: ${comment.likes.length}`);
      });
    }
    console.log('\n' + '='.repeat(60) + '\n');

    // Afficher le résumé
    console.log('RESUME');
    console.log('-'.repeat(60));
    console.log(`Total utilisateurs: ${users.length}`);
    console.log(`Total catégories: ${categories.length}`);
    console.log(`Total articles: ${posts.length}`);
    console.log(`Total commentaires: ${comments.length}`);
    console.log('\n' + '='.repeat(60) + '\n');

    // Fermer la connexion
    await mongoose.connection.close();
    console.log('Déconnecté de MongoDB');
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exit(1);
  }
}

// Lancer la fonction
viewDatabase();
