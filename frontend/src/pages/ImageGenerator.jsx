import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { imagesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { HiSparkles, HiDownload, HiHeart, HiTrash, HiPhotograph } from 'react-icons/hi';

export default function ImageGenerator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiProvider, setAiProvider] = useState('openai');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const { data } = await imagesAPI.create({ prompt, provider: aiProvider });
      setImages((prev) => [data, ...prev]);
      toast('Image generated!', 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to generate image', 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = async (url, prompt) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `promptx-${prompt.slice(0, 30)}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Image downloaded!', 'success');
    } catch {
      window.open(url, '_blank');
    }
  };

  const toggleFavorite = async (id) => {
    try {
      const { data } = await imagesAPI.toggleFavorite(id);
      setImages((prev) => prev.map((img) => (img._id === id ? data : img)));
    } catch {
      toast('Failed to update', 'error');
    }
  };

  const deleteImage = async (id) => {
    try {
      await imagesAPI.delete(id);
      setImages((prev) => prev.filter((img) => img._id !== id));
      toast('Image deleted', 'info');
    } catch {
      toast('Failed to delete', 'error');
    }
  };

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-3">
            AI <span className="neon-text">Image Generator</span>
          </h1>
          <p className="text-gray-400">Transform your ideas into stunning visuals with AI</p>
        </div>

        <div className="max-w-2xl mx-auto mb-12">
          <div className="glass rounded-2xl p-6 border border-white/10">
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                placeholder="Describe the image you want to create..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 placeholder-gray-500 outline-none focus:border-primary-500/50 text-sm"
              />
              <select
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-gray-300 text-sm outline-none focus:border-primary-500/50"
              >
                <option value="openai">DALL-E 3</option>
                <option value="gemini">Gemini</option>
              </select>
            </div>

            <motion.button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full py-3 gradient-primary text-white rounded-xl font-medium text-sm disabled:opacity-50 glow-button flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? <LoadingSpinner size="sm" /> : <><HiSparkles size={18} /> Generate Image</>}
            </motion.button>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 p-4 rounded-xl bg-primary-500/10 border border-primary-500/20 text-center"
              >
                <p className="text-primary-400 text-sm">🎨 Creating your masterpiece...</p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Image Gallery */}
        {images.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {images.map((img, i) => (
                <motion.div
                  key={img._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative glass rounded-2xl overflow-hidden border border-white/10"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.prompt}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <p className="text-white text-sm mb-3 line-clamp-2">{img.prompt}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => downloadImage(img.imageUrl, img.prompt)}
                        className="flex-1 py-2 bg-white/20 backdrop-blur-sm rounded-lg text-white text-xs font-medium hover:bg-white/30 transition-all flex items-center justify-center gap-1"
                      >
                        <HiDownload size={14} /> Download
                      </button>
                      <button
                        onClick={() => toggleFavorite(img._id)}
                        className={`p-2 rounded-lg transition-all ${
                          img.isFavorite ? 'bg-red-500/30 text-red-400' : 'bg-white/20 text-white hover:bg-white/30'
                        }`}
                      >
                        <HiHeart size={16} />
                      </button>
                      <button
                        onClick={() => deleteImage(img._id)}
                        className="p-2 rounded-lg bg-white/20 text-white hover:bg-red-500/30 hover:text-red-400 transition-all"
                      >
                        <HiTrash size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {images.length === 0 && !loading && (
          <div className="text-center py-20">
            <HiPhotograph className="text-6xl text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500">No images yet. Generate your first AI image!</p>
          </div>
        )}
      </div>
    </div>
  );
}
