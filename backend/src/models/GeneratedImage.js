import mongoose from 'mongoose';

const generatedImageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  prompt: {
    type: String,
    required: true,
  },
  enhancedPrompt: {
    type: String,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  aiProvider: {
    type: String,
    enum: ['openai', 'gemini'],
    default: 'openai',
  },
  isFavorite: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

generatedImageSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('GeneratedImage', generatedImageSchema);
