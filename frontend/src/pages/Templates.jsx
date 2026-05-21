import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { promptsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { templates } from '../utils/helpers';
import TemplateCard from '../components/Templates/TemplateCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { HiArrowLeft, HiSparkles } from 'react-icons/hi';
import { hasTrialRemaining, incrementTrialCount, getTrialRemaining } from '../utils/freeTrial';

export default function Templates() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customTopic, setCustomTopic] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTemplateClick = (t) => {
    setSelectedTemplate(t);
    setCustomTopic(t.prompts[0]);
    setResult(null);
  };

  const handleGenerate = async () => {
    if (!customTopic.trim()) return;

    if (!user && !hasTrialRemaining()) {
      navigate('/signup');
      toast('Free trials exhausted! Sign up to continue.', 'warning');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const { data } = user
        ? await promptsAPI.create({ topic: customTopic })
        : await promptsAPI.createFree({ topic: customTopic });
      setResult(data);
      if (!user) {
        incrementTrialCount();
        toast(`Prompt generated! ${getTrialRemaining()} free searches left.`, 'success');
      } else {
        toast('Prompt generated!', 'success');
      }
    } catch (err) {
      toast(err.response?.data?.message || 'Generation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {!selectedTemplate ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-white mb-3">
                  Prompt <span className="neon-text">Templates</span>
                </h1>
                <p className="text-gray-400">Choose a category to get started with structured prompts</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {templates.map((t, i) => (
                  <TemplateCard key={t.id} template={t} onClick={handleTemplateClick} index={i} />
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="detail" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <button
                onClick={() => { setSelectedTemplate(null); setResult(null); }}
                className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
              >
                <HiArrowLeft size={18} />
                <span className="text-sm">Back to templates</span>
              </button>

              <div className="flex items-center gap-4 mb-8">
                <span className="text-4xl">{selectedTemplate.icon}</span>
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedTemplate.title}</h2>
                  <p className="text-gray-400 text-sm">{selectedTemplate.description}</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  <div className="glass rounded-2xl p-6 border border-white/10">
                    <label className="text-sm font-medium text-gray-300 mb-3 block">Enter your prompt</label>
                    <textarea
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      rows={4}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-gray-200 placeholder-gray-500 outline-none focus:border-primary-500/50 resize-none text-sm"
                    />
                    <div className="flex flex-wrap gap-2 mt-3 mb-4">
                      {selectedTemplate.prompts.map((p, i) => (
                        <button
                          key={i}
                          onClick={() => setCustomTopic(p)}
                          className={`px-3 py-1.5 text-xs rounded-lg transition-all ${
                            customTopic === p
                              ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                              : 'glass text-gray-400 hover:text-white hover:border-white/20'
                          }`}
                        >
                          {p.length > 40 ? p.substring(0, 40) + '...' : p}
                        </button>
                      ))}
                    </div>
                    <motion.button
                      onClick={handleGenerate}
                      disabled={loading || !customTopic.trim()}
                      className="w-full py-3 gradient-primary text-white rounded-xl font-medium text-sm disabled:opacity-50 glow-button flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {loading ? <LoadingSpinner size="sm" /> : <><HiSparkles size={18} /> Generate Prompt</>}
                    </motion.button>
                  </div>
                </div>

                <div>
                  <AnimatePresence>
                    {loading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="glass rounded-2xl p-8 border border-white/10 flex items-center justify-center"
                      >
                        <div className="text-center">
                          <LoadingSpinner size="lg" />
                          <p className="text-gray-400 text-sm mt-3">Generating your prompt...</p>
                        </div>
                      </motion.div>
                    )}

                    {result && !loading && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="glass rounded-2xl p-6 border border-primary-500/20"
                      >
                        <h3 className="text-xl font-bold text-white mb-2">{result.title}</h3>
                        <p className="text-gray-300 text-sm mb-4">{result.summary}</p>
                        <h4 className="text-sm font-semibold text-primary-400 mb-2">Key Points</h4>
                        <ul className="space-y-2 mb-4">
                          {result.points?.map((p, i) => (
                            <li key={i} className="p-3 bg-white/5 rounded-lg text-sm text-gray-300">{p}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}

                    {!loading && !result && (
                      <div className="glass rounded-2xl p-8 border border-white/10 flex items-center justify-center h-full">
                        <div className="text-center text-gray-500">
                          <span className="text-4xl block mb-3">✨</span>
                          <p className="text-sm">Your generated content will appear here</p>
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
