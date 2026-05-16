const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Category = require('../models/Category');

// GET /api/users/:id/stats - Statistiques utilisateur
router.get('/users/:id/stats', async (req, res) => {
  try {
    const userId = req.params.id;

    const stats = await Promise.all([
      Post.countDocuments({ author: userId }),
      Post.aggregate([
        { $match: { author: userId } },
        { $group: { _id: null, totalViews: { $sum: '$viewCount' }, totalLikes: { $sum: { $size: '$likes' } } } }
      ]),
      Comment.countDocuments({ author: userId })
    ]);

    res.json({
      totalPosts: stats[0],
      totalViews: stats[1][0]?.totalViews || 0,
      totalLikes: stats[1][0]?.totalLikes || 0,
      totalComments: stats[2]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats/dashboard - Dashboard stats
router.get('/stats/dashboard', async (req, res) => {
  try {
    const stats = await Promise.all([
      // Nombre total d'utilisateurs actifs
      User.countDocuments({ isActive: true }),
      
      // Nombre de posts par statut
      Post.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      
      // Top 5 catégories par nombre de posts
      Post.aggregate([
        { $match: { status: 'published' } },
        {
          $group: {
            _id: '$category',
            postCount: { $sum: 1 }
          }
        },
        { $sort: { postCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryInfo'
          }
        },
        { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            name: { $ifNull: ['$categoryInfo.name', 'Sans catégorie'] },
            postCount: 1
          }
        }
      ]),
      
      // Posts les plus commentés
      Comment.aggregate([
        {
          $group: {
            _id: '$post',
            commentCount: { $sum: 1 }
          }
        },
        { $sort: { commentCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'posts',
            localField: '_id',
            foreignField: '_id',
            as: 'postInfo'
          }
        },
        { $unwind: '$postInfo' },
        {
          $project: {
            _id: 0,
            title: '$postInfo.title',
            commentCount: 1
          }
        }
      ]),
      
      // Activité des 30 derniers jours
      Post.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    const postStats = stats[1].reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    res.json({
      activeUsers: stats[0],
      postsByStatus: postStats,
      topCategories: stats[2],
      mostCommentedPosts: stats[3],
      activityLast30Days: stats[4]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;