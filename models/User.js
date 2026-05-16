const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true, minlength: 3, maxlength: 30 },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true, minlength: 6 },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  age: { type: Number, min: 13, max: 120 },
  bio: { type: String, maxlength: 500 },
  avatar: { type: String },
  role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Virtual method
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Instance method
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

const emailValidator = {
  validator: function(email) {
    return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);
  },
  message: 'Email invalide'
};

userSchema.path('email').validate(emailValidator);
userSchema.path('username').validate({
  validator: function(username) {
    return /^[a-zA-Z0-9]+$/.test(username);
  },
  message: 'Le nom d\'utilisateur doit être alphanumérique et sans espaces'
});
userSchema.path('age').validate({
  validator: function(age) {
    return age >= 13 && age <= 120;
  },
  message: 'L\'âge doit être compris entre 13 et 120 ans'
});

userSchema.pre('save', async function(next) {
  if (!this.avatar) {
    this.avatar = `https://api.adorable.io/avatars/285/${this.username}.png`;
  }
  this.firstName = this.firstName.trim();
  this.lastName = this.lastName.trim();
  next();
});

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ role: 1, isActive: 1, createdAt: -1 });
userSchema.index({ firstName: 1, lastName: 1 });

module.exports = mongoose.model('User', userSchema);