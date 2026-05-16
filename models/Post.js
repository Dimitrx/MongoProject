const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  content: { type: String, required: true, minlength: 10 },
  excerpt: { type: String, maxlength: 300 },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  tags: [{ type: String }],
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  viewCount: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  publishedAt: { type: Date },
  featured: { type: Boolean, default: false }
}, { timestamps: true });

postSchema.pre(/^find/, function(next) {
  this.populate('author', 'username email avatar')
      .populate('category', 'name color');
  next();
});

postSchema.path('title').validate({
  validator: function(title) {
    return /^[a-zA-Z0-9 ]+$/.test(title);
  },
  message: 'Le titre ne doit pas contenir de caractères spéciaux'
});

postSchema.path('tags').validate({
  validator: function(tags) {
    return tags.length <= 10 && tags.every(tag => tag.length <= 20);
  },
  message: 'Maximum 10 tags, chaque tag doit avoir au plus 20 caractères'
});

postSchema.pre('save', function(next) {
  if (!this.excerpt) {
    this.excerpt = this.content.substring(0, 100);
  }
  if (this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

postSchema.post('remove', async function(doc) {
  const Comment = mongoose.model('Comment');
  const Category = mongoose.model('Category');
  
  // Supprimer tous les commentaires associés
  await Comment.deleteMany({ post: doc._id });
  
  // Décrémenter postCount dans Category
  if (doc.category) {
    await Category.findByIdAndUpdate(
      doc.category,
      { $inc: { postCount: -1 } }
    );
  }
});

postSchema.post('deleteOne', { document: false, query: true }, async function(doc) {
  const Comment = mongoose.model('Comment');
  const Category = mongoose.model('Category');
  
  const deletedDoc = await this.model.findOne(this.getFilter());
  if (deletedDoc) {
    await Comment.deleteMany({ post: deletedDoc._id });
    if (deletedDoc.category) {
      await Category.findByIdAndUpdate(
        deletedDoc.category,
        { $inc: { postCount: -1 } }
      );
    }
  }
});

postSchema.index({ title: 'text', content: 'text', tags: 'text' });
postSchema.index({ author: 1, status: 1, createdAt: -1 });
postSchema.index({ category: 1, status: 1, viewCount: -1 });
postSchema.index({ featured: 1, viewCount: -1 }, { partialFilterExpression: { status: 'published' } });

module.exports = mongoose.model('Post', postSchema);