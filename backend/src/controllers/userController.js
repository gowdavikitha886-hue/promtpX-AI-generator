import User from '../models/User.js';
import Prompt from '../models/Prompt.js';
import Chat from '../models/Chat.js';
import GeneratedImage from '../models/GeneratedImage.js';

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const [user, recentPrompts, recentChats, recentImages, bookmarkedCount] = await Promise.all([
      User.findById(userId),
      Prompt.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
      Chat.find({ user: userId }).sort({ updatedAt: -1 }).limit(5).select('title updatedAt messages'),
      GeneratedImage.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
      Prompt.countDocuments({ user: userId, isBookmarked: true }),
    ]);
    const totalPrompts = await Prompt.countDocuments({ user: userId });
    const totalChats = await Chat.countDocuments({ user: userId });
    const totalImages = await GeneratedImage.countDocuments({ user: userId });
    res.json({
      stats: {
        totalPrompts: user.stats?.totalPrompts || totalPrompts,
        totalChats: user.stats?.totalChats || totalChats,
        totalImages: user.stats?.totalImages || totalImages,
        savedPrompts: user.stats?.savedPrompts || 0,
        bookmarkedCount,
      },
      recentPrompts,
      recentChats: recentChats.map(c => ({
        _id: c._id,
        title: c.title,
        updatedAt: c.updatedAt,
        messageCount: c.messages.length,
      })),
      recentImages,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    await Promise.all([
      Prompt.deleteMany({ user: userId }),
      Chat.deleteMany({ user: userId }),
      GeneratedImage.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ]);
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
