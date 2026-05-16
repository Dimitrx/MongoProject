const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// GET /api/posts/search - Recherche full-text (DOIT être AVANT /:id)
router.get('/search', async (req, res) => {
  const { q, page = 1, limit = 10 } = req.query;

  try {
    const posts = await Post.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { content: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ]
    })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/posts/trending - Posts tendance (DOIT être AVANT /:id)
router.get('/trending', async (req, res) => {
  try {
    const trendingPosts = await Post.aggregate([
      {
        $addFields: {
          score: { $add: [
            { $multiply: ['$viewCount', 0.3] },
            { $multiply: [{ $size: '$likes' }, 0.7] }
          ] }
        }
      },
      { $match: { publishedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $sort: { score: -1 } },
      { $limit: 10 }
    ]);

    res.json(trendingPosts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/posts - Lister tous les posts
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', status, author, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (author) filter.author = author;
    if (category) filter.category = category;

    const posts = await Post.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/posts/:id - Obtenir un post par ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author').populate('category');
    if (!post) return res.status(404).json({ error: 'Post non trouvé' });
    post.viewCount += 1;
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/posts - Créer un post
router.post('/', async (req, res) => {
  try {
    const post = new Post(req.body);
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/posts/:id - Mettre à jour un post
router.put('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!post) return res.status(404).json({ error: 'Post non trouvé' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/posts/:id - Supprimer un post
router.delete('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post non trouvé' });
    res.json({ message: 'Post supprimé' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/posts/:id/publish - Publier un post
router.patch('/:id/publish', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post non trouvé' });
    post.status = 'published';
    post.publishedAt = new Date();
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/posts/:id/like - Liker/unliker un post
router.patch('/:id/like', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post non trouvé' });
    const userId = req.body.userId;
    const index = post.likes.indexOf(userId);
    if (index === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(index, 1);
    }
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;