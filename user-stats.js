// Script pour voir les statistiques des utilisateurs
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Post = require('./models/Post');

async function getUserStats() {
  try {
    console.log('Connexion à MongoDB...\n');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connecté\n');
    console.log('='.repeat(60));

    // Nombre total d'utilisateurs
    const totalUsers = await User.countDocuments();
    console.log(`\nNombre total d'utilisateurs: ${totalUsers}`);

    // Utilisateurs actifs
    const activeUsers = await User.countDocuments({ isActive: true });
    console.log(`Utilisateurs actifs: ${activeUsers}`);

    // Utilisateurs inactifs
    const inactiveUsers = await User.countDocuments({ isActive: false });
    console.log(`Utilisateurs inactifs: ${inactiveUsers}`);

    // Répartition par rôle
    const roleStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);
    console.log(`\nRépartition par rôle:`);
    roleStats.forEach(stat => {
      console.log(`  ${stat._id}: ${stat.count}`);
    });

    // Utilisateurs avec le plus d'articles
    const topAuthors = await Post.aggregate([
      {
        $group: {
          _id: '$author',
          articleCount: { $sum: 1 }
        }
      },
      { $sort: { articleCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'authorInfo'
        }
      }
    ]);

    console.log(`\nTop 5 auteurs:`);
    topAuthors.forEach((author, index) => {
      const name = author.authorInfo[0] ? author.authorInfo[0].username : 'Supprimé';
      console.log(`  ${index + 1}. ${name}: ${author.articleCount} articles`);
    });

    // Âge moyen
    const ageStats = await User.aggregate([
      {
        $group: {
          _id: null,
          ageAverage: { $avg: '$age' },
          ageMin: { $min: '$age' },
          ageMax: { $max: '$age' }
        }
      }
    ]);

    if (ageStats.length > 0) {
      console.log(`\nStatistiques d'âge:`);
      console.log(`  Âge moyen: ${Math.round(ageStats[0].ageAverage)} ans`);
      console.log(`  Âge minimum: ${ageStats[0].ageMin} ans`);
      console.log(`  Âge maximum: ${ageStats[0].ageMax} ans`);
    }

    // Liste détaillée des utilisateurs
    console.log(`\n${'='.repeat(60)}`);
    console.log('\nDETAILS DE TOUS LES UTILISATEURS:\n');
    
    const users = await User.find().sort({ createdAt: -1 });
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.username}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Nom: ${user.firstName} ${user.lastName}`);
      console.log(`   Age: ${user.age}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Actif: ${user.isActive ? 'Oui' : 'Non'}`);
      console.log(`   Créé: ${user.createdAt}`);
      console.log('');
    });

    console.log('='.repeat(60) + '\n');

    await mongoose.connection.close();
    console.log('Déconnecté');
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exit(1);
  }
}

getUserStats();
