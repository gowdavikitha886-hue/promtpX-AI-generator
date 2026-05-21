import Chat from '../models/Chat.js';
import { chatCompletion, streamChat } from '../services/aiService.js';

export const createChat = async (req, res) => {
  try {
    const chat = await Chat.create({
      user: req.user._id,
      title: 'New Chat',
      messages: [],
    });
    req.user.constructor.findByIdAndUpdate(req.user._id, { $inc: { 'stats.totalChats': 1 } });
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id, isArchived: false })
      .select('title updatedAt createdAt messages')
      .sort({ updatedAt: -1 })
      .limit(50);
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { message, provider } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    chat.messages.push({ role: 'user', content: message });
    const messagesForAI = chat.messages.map(m => ({ role: m.role, content: m.content }));
    const response = await chatCompletion(messagesForAI, provider || 'groq');
    chat.messages.push({ role: 'assistant', content: response });
    if (chat.title === 'New Chat' && message.length > 0) {
      chat.title = message.length > 50 ? message.substring(0, 50) + '...' : message;
    }
    await chat.save();
    res.json({ message: { role: 'assistant', content: response }, chat });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Failed to get AI response' });
  }
};

export const streamMessage = async (req, res) => {
  try {
    const { message, provider } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    chat.messages.push({ role: 'user', content: message });
    const messagesForAI = chat.messages.map(m => ({ role: m.role, content: m.content }));
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    try {
      const stream = await streamChat(messagesForAI.slice(-10), provider || 'groq');
      let fullResponse = '';
      for await (const chunk of stream) {
        const content = chunk.choices?.[0]?.delta?.content || '';
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }
      chat.messages.push({ role: 'assistant', content: fullResponse });
      if (chat.title === 'New Chat') {
        chat.title = message.length > 50 ? message.substring(0, 50) + '...' : message;
      }
      await chat.save();
      res.write(`data: ${JSON.stringify({ done: true, chatId: chat._id })}\n\n`);
      res.end();
    } catch (streamError) {
      res.write(`data: ${JSON.stringify({ error: 'Stream error, falling back to non-streaming' })}\n\n`);
      const response = await chatCompletion(messagesForAI.slice(-10), provider || 'groq');
      chat.messages.push({ role: 'assistant', content: response });
      if (chat.title === 'New Chat') {
        chat.title = message.length > 50 ? message.substring(0, 50) + '...' : message;
      }
      await chat.save();
      res.write(`data: ${JSON.stringify({ content: response, done: true, chatId: chat._id })}\n\n`);
      res.end();
    }
  } catch (error) {
    console.error('Stream chat error:', error);
    res.status(500).json({ message: 'Failed to get AI response' });
  }
};

export const deleteChat = async (req, res) => {
  try {
    await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Chat deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const clearChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    chat.messages = [];
    chat.title = 'New Chat';
    await chat.save();
    res.json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
