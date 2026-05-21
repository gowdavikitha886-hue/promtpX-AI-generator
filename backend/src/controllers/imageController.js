import GeneratedImage from '../models/GeneratedImage.js';
import { generateImage, enhancePrompt } from '../services/aiService.js';

export const createImage = async (req, res) => {
  try {
    const { prompt, provider } = req.body;
    if (!prompt) return res.status(400).json({ message: 'Prompt is required' });
    let enhancedPrompt = null;
    try {
      enhancedPrompt = await enhancePrompt(prompt);
    } catch (e) {
      enhancedPrompt = prompt;
    }
    const imageUrl = await generateImage(prompt, provider || 'openai');
    const image = await GeneratedImage.create({
      user: req.user._id,
      prompt,
      enhancedPrompt: enhancedPrompt !== prompt ? enhancedPrompt : undefined,
      imageUrl,
      aiProvider: provider || 'openai',
    });
    await req.user.constructor.findByIdAndUpdate(req.user._id, { $inc: { 'stats.totalImages': 1 } });
    res.status(201).json(image);
  } catch (error) {
    console.error('Image generation error:', error);
    if (error.message.includes('API key not configured')) {
      return res.status(400).json({ message: error.message + '. Please configure it in Settings.' });
    }
    res.status(500).json({ message: 'Failed to generate image. Check API configuration.' });
  }
};

export const getImages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const images = await GeneratedImage.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await GeneratedImage.countDocuments({ user: req.user._id });
    res.json({ images, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleFavorite = async (req, res) => {
  try {
    const image = await GeneratedImage.findOne({ _id: req.params.id, user: req.user._id });
    if (!image) return res.status(404).json({ message: 'Image not found' });
    image.isFavorite = !image.isFavorite;
    await image.save();
    res.json(image);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteImage = async (req, res) => {
  try {
    await GeneratedImage.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Image deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
