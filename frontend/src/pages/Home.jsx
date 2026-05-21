import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { promptsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import FeatureCard from '../components/common/FeatureCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { templates, promptSuggestions } from '../utils/helpers';
import { HiSparkles, HiArrowRight, HiDownload } from 'react-icons/hi';
import { downloadPDF } from '../utils/helpers';
import { hasTrialRemaining, incrementTrialCount, getTrialRemaining } from '../utils/freeTrial';

const features = [
  { icon: '🤖', title: 'AI Prompt Generator', description: 'Generate powerful AI prompts with advanced suggestions and creative variations', to: '/' },
  { icon: '💬', title: 'Smart Chat', description: 'Chat with AI in real-time with streaming responses and markdown support', to: '/chat' },
  { icon: '📋', title: 'Prompt Templates', description: '8+ categories of pre-built templates for every use case', to: '/templates' },
  { icon: '🎨', title: 'AI Image Generation', description: 'Generate stunning images with DALL-E integration', to: '/image-generator' },
  { icon: '📊', title: 'Dashboard', description: 'Track your usage, saved prompts, and analytics', to: '/dashboard' },
  { icon: '🎤', title: 'Voice Input', description: 'Use speech-to-text for hands-free prompt creation', to: '/chat' },
];

export default function Home() {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    if (!user && !hasTrialRemaining()) {
      navigate('/signup');
      toast('Free trials exhausted! Sign up to continue.', 'warning');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = user
        ? await promptsAPI.create({ topic })
        : await promptsAPI.createFree({ topic });
      setResult(data);
      if (!user) {
        incrementTrialCount();
        toast(`Prompt generated! ${getTrialRemaining()} free searches left.`, 'success');
      } else {
        toast('Prompt generated successfully!', 'success');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate. Please try again.';
      setError(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateClick = (t) => {
    setTopic(t.prompts[0]);
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    promptsAPI.getPDF(result._id).then(({ data }) => downloadPDF(data.html, data.title));
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-50" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[128px]" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm mb-6">
              <HiSparkles size={16} />
              <span>AI-Powered Prompt Studio</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold mb-6">
              <span className="neon-text">PromptX</span>
              <span className="text-white"> AI Studio</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              Generate powerful AI prompts, chat with intelligence, create stunning visuals — all in one futuristic platform.
            </p>

            {/* Input */}
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-2 p-1.5 glass rounded-2xl border border-white/10">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                  placeholder="Enter any topic or idea..."
                  className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 outline-none px-4 py-3 text-sm"
                />
                <motion.button
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  className="px-6 py-3 gradient-primary text-white rounded-xl font-medium text-sm disabled:opacity-50 glow-button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? <LoadingSpinner size="sm" /> : 'Generate'}
                </motion.button>
              </div>

              {/* Suggestions */}
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {promptSuggestions.slice(0, 6).map((s, i) => (
                  <motion.button
                    key={i}
                    onClick={() => setTopic(s)}
                    className="px-3 py-1.5 text-xs rounded-full glass text-gray-400 hover:text-white hover:border-primary-500/30 transition-all"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Result */}
          <AnimatePresence>
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8">
                <div className="p-8 glass rounded-2xl inline-flex items-center gap-3">
                  <LoadingSpinner size="lg" />
                  <div className="text-left">
                    <p className="text-white font-medium">Generating...</p>
                    <p className="text-gray-400 text-sm">Crafting your AI prompt</p>
                  </div>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
              </motion.div>
            )}

            {result && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8 text-left"
              >
                <div className="p-8 glass rounded-2xl border border-primary-500/20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-xs text-primary-400 mb-1">Generated Result</div>
                      <h2 className="text-2xl font-bold text-white">{result.title}</h2>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        onClick={handleDownloadPDF}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                        whileHover={{ scale: 1.05 }}
                        title="Download PDF"
                      >
                        <HiDownload size={18} />
                      </motion.button>
                    </div>
                  </div>

                  <p className="text-gray-300 mb-6 leading-relaxed">{result.summary}</p>

                  <div className="space-y-2 mb-6">
                    <h3 className="text-sm font-semibold text-primary-400">Key Points</h3>
                    {result.points?.map((point, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="p-3 rounded-lg bg-white/5 border border-white/5 text-sm text-gray-300"
                      >
                        {point}
                      </motion.div>
                    ))}
                  </div>

                  {result.advancedPrompts?.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-purple-400 mb-2">Advanced Prompts</h3>
                      <div className="space-y-2">
                        {result.advancedPrompts.map((p, i) => (
                          <div key={i} className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/10 text-sm text-gray-300">
                            {p}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.creativeSuggestions?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-green-400 mb-2">Creative Suggestions</h3>
                      <div className="flex flex-wrap gap-2">
                        {result.creativeSuggestions.map((s, i) => (
                          <span key={i} className="px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-300">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Templates Quick Access */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Quick Templates</h2>
          <p className="text-gray-400">Start with a template or explore all categories</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {templates.slice(0, 8).map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate('/templates')}
              className={`p-4 rounded-xl glass hover:glass-hover cursor-pointer transition-all text-center`}
              style={{ '--hover-color': t.color }}
            >
              <span className="text-2xl block mb-2">{t.icon}</span>
              <p className="text-sm font-medium text-white">{t.title}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-3">Everything you need</h2>
          <p className="text-gray-400">A complete AI studio for creators, developers, and innovators</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <FeatureCard key={i} {...f} index={i} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 max-w-4xl mx-auto px-4 text-center">
        <div className="p-12 rounded-3xl glass border border-primary-500/20">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to create?</h2>
          <p className="text-gray-400 mb-8">
            {user
              ? 'Unlock unlimited access with your account'
              : `Join PromptX and get ${getTrialRemaining()} more free searches after your trial`}
          </p>
          <motion.button
            onClick={() => navigate(user ? '/chat' : '/signup')}
            className="inline-flex items-center gap-2 px-8 py-4 gradient-primary text-white rounded-xl font-semibold glow-button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {user ? 'Start Chatting' : 'Get Started Free'}
            <HiArrowRight size={20} />
          </motion.button>
        </div>
      </section>
    </div>
  );
}
