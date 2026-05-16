const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, unique: true, required: true },
  slug: { type: String, unique: true, required: true },
  description: { type: String },
  color: { type: String },
  icon: { type: String },
  postCount: { type: Number, default: 0 }
});

module.exports = mongoose.model('Category', categorySchema);