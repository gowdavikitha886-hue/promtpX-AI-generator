import Prompt from '../models/Prompt.js';
import { generatePrompt } from '../services/aiService.js';
import { generatePDFHtml } from '../services/pdfService.js';

export const createPrompt = async (req, res) => {
  try {
    const { topic, provider } = req.body;
    if (!topic) {
      return res.status(400).json({ message: 'Topic is required' });
    }

    const isFreeTrial = req.headers['x-free-trial'] === 'true';
    const activeProvider = provider || req.user?.preferences?.aiProvider || 'groq';
    const result = await generatePrompt(topic, activeProvider);

    if (isFreeTrial && !req.user) {
      return res.status(201).json({
        _id: 'trial-' + Date.now(),
        topic,
        title: result.title,
        summary: result.summary,
        points: result.points || [],
        advancedPrompts: result.advancedPrompts || [],
        creativeSuggestions: result.creativeSuggestions || [],
        isTrial: true,
      });
    }

    const prompt = await Prompt.create({
      user: req.user._id,
      topic,
      title: result.title,
      summary: result.summary,
      points: result.points || [],
      advancedPrompts: result.advancedPrompts || [],
      creativeSuggestions: result.creativeSuggestions || [],
    });
    await req.user.constructor.findByIdAndUpdate(req.user._id, { $inc: { 'stats.totalPrompts': 1, 'stats.savedPrompts': 1 } });
    res.status(201).json(prompt);
  } catch (error) {
    console.error('Prompt generation error:', error);
    if (error.message.includes('API key not configured')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to generate prompt. Please try again.' });
  }
};

export const getPrompts = async (req, res) => {
  try {
    const { page = 1, limit = 20, bookmarked } = req.query;
    const query = { user: req.user._id };
    if (bookmarked === 'true') query.isBookmarked = true;
    const prompts = await Prompt.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Prompt.countDocuments(query);
    res.json({ prompts, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleBookmark = async (req, res) => {
  try {
    const prompt = await Prompt.findOne({ _id: req.params.id, user: req.user._id });
    if (!prompt) return res.status(404).json({ message: 'Prompt not found' });
    prompt.isBookmarked = !prompt.isBookmarked;
    await prompt.save();
    res.json(prompt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePrompt = async (req, res) => {
  try {
    const prompt = await Prompt.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!prompt) return res.status(404).json({ message: 'Prompt not found' });
    res.json({ message: 'Prompt deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadPromptPDF = async (req, res) => {
  try {
    const prompt = await Prompt.findOne({ _id: req.params.id, user: req.user._id });
    if (!prompt) return res.status(404).json({ message: 'Prompt not found' });
    const html = generatePDFHtml({
      title: prompt.title,
      summary: prompt.summary,
      prompt: prompt.topic,
      points: prompt.points,
      advancedPrompts: prompt.advancedPrompts,
      creativeSuggestions: prompt.creativeSuggestions,
    });
    res.json({ html, title: prompt.title });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const searchPrompts = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Search query required' });
    const prompts = await Prompt.find({
      user: req.user._id,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { topic: { $regex: q, $options: 'i' } },
        { summary: { $regex: q, $options: 'i' } },
      ],
    }).sort({ createdAt: -1 }).limit(20);
    res.json(prompts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
