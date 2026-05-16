const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// GET /api/posts/:id/comments - Obtenir tous les commentaires d'un post
router.get('/posts/:id/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('author', 'username avatar')
      .populate('parentComment');

    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/posts/:id/comments - Ajouter un commentaire à un post
router.post('/posts/:id/comments', async (req, res) => {
  try {
    const comment = new Comment({ ...req.body, post: req.params.id });
    await comment.save();
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;