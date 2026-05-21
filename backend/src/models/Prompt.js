import mongoose from 'mongoose';

const promptSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  topic: {
    type: String,
    required: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
  },
  summary: {
    type: String,
    required: true,
  },
  points: [{
    type: String,
  }],
  advancedPrompts: [{
    type: String,
  }],
  creativeSuggestions: [{
    type: String,
  }],
  isBookmarked: {
    type: Boolean,
    default: false,
  },
  category: {
    type: String,
    default: 'general',
  },
}, {
  timestamps: true,
});

promptSchema.index({ user: 1, createdAt: -1 });
promptSchema.index({ user: 1, isBookmarked: 1 });

export default mongoose.model('Prompt', promptSchema);
