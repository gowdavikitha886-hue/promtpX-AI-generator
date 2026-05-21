import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false,
  },
  avatar: {
    type: String,
    default: '',
  },
  authProvider: {
    type: String,
    enum: ['email', 'google'],
    default: 'email',
  },
  preferences: {
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    aiProvider: { type: String, enum: ['groq', 'openai', 'gemini'], default: 'groq' },
  },
  stats: {
    totalPrompts: { type: Number, default: 0 },
    totalChats: { type: Number, default: 0 },
    totalImages: { type: Number, default: 0 },
    savedPrompts: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
