import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { userAPI, promptsAPI } from '../services/api';
import StatsCard from '../components/Dashboard/StatsCard';
import ActivityLog from '../components/Dashboard/ActivityLog';
import { PageLoader } from '../components/common/LoadingSpinner';
import { HiDocumentText, HiChat, HiPhotograph, HiBookmark, HiSparkles, HiArrowRight, HiTrash, HiStar } from 'react-icons/hi';
import { formatDate } from '../utils/helpers';

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookmarkedPrompts, setBookmarkedPrompts] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) return;
    loadDashboard();
    loadBookmarked();
  }, [user]);

  const loadDashboard = async () => {
    try {
      const { data: dashData } = await userAPI.getDashboard();
      setData(dashData);
    } catch {
      toast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadBookmarked = async () => {
    try {
      const { data } = await promptsAPI.getAll({ bookmarked: 'true', limit: 50 });
      setBookmarkedPrompts(data.prompts || []);
    } catch {}
  };

  const toggleBookmark = async (id) => {
    try {
      const { data } = await promptsAPI.toggleBookmark(id);
      setBookmarkedPrompts((prev) => prev.filter((p) => p._id !== id));
      toast('Bookmark removed', 'info');
    } catch {
      toast('Failed to update', 'error');
    }
  };

  if (loading) return <PageLoader />;

  const stats = data?.stats || {};
  const statsCards = [
    { icon: <HiDocumentText />, label: 'Total Prompts', value: stats.totalPrompts || 0, color: '#6366f1' },
    { icon: <HiChat />, label: 'Total Chats', value: stats.totalChats || 0, color: '#10b981' },
    { icon: <HiPhotograph />, label: 'Images Generated', value: stats.totalImages || 0, color: '#f59e0b' },
    { icon: <HiBookmark />, label: 'Bookmarked', value: stats.bookmarkedCount || 0, color: '#ec4899' },
  ];

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Welcome back, <span className="neon-text">{user?.name?.split(' ')[0]}</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1">Here's your AI activity overview</p>
          </div>
          <Link to="/settings">
            <motion.button
              className="px-4 py-2 glass rounded-xl text-sm text-gray-300 hover:text-white transition-all"
              whileHover={{ scale: 1.05 }}
            >
              Settings
            </motion.button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statsCards.map((s, i) => (
            <StatsCard key={i} {...s} index={i} />
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-white/10 pb-4">
          {['overview', 'bookmarks'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                activeTab === tab
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab === 'overview' ? 'Overview' : `Bookmarks (${bookmarkedPrompts.length})`}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <ActivityLog items={data?.recentPrompts} title="Recent Prompts" type="prompt" />
            <ActivityLog items={data?.recentChats} title="Recent Chats" type="chat" />
          </div>
        )}

        {activeTab === 'bookmarks' && (
          <div className="space-y-3">
            {bookmarkedPrompts.length === 0 ? (
              <div className="text-center py-16 glass rounded-2xl">
                <HiStar className="text-4xl text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500">No bookmarked prompts yet</p>
                <Link to="/" className="text-primary-400 text-sm hover:underline mt-2 inline-block">
                  Generate your first prompt
                </Link>
              </div>
            ) : (
              bookmarkedPrompts.map((p, i) => (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center justify-between p-4 glass rounded-xl hover:glass-hover transition-all group"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-white truncate">{p.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(p.createdAt)}</p>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => toggleBookmark(p._id)}
                      className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all"
                      title="Remove bookmark"
                    >
                      <HiTrash size={14} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
