import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { promptsAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { HiSearch, HiDocumentText, HiX } from 'react-icons/hi';
import { formatDate } from '../../utils/helpers';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await promptsAPI.search(query);
        setResults(data);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (id) => {
    onClose();
    navigate(`/dashboard`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] px-4"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-xl glass rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <HiSearch className="text-gray-400 shrink-0" size={20} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prompts, topics, titles..."
                className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 outline-none text-sm"
              />
              <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all">
                <HiX size={18} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="w-5 h-5 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                </div>
              )}

              {!loading && query && results.length === 0 && (
                <div className="text-center py-8 text-gray-500 text-sm">No results found for "{query}"</div>
              )}

              {!loading && results.map((item) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => handleSelect(item._id)}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/5 cursor-pointer transition-all group"
                >
                  <HiDocumentText className="text-primary-400 mt-0.5 shrink-0" size={18} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white truncate">{item.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.topic} — {formatDate(item.createdAt)}</p>
                  </div>
                </motion.div>
              ))}

              {!query && (
                <div className="text-center py-8 text-gray-500 text-sm">Type to search your prompts</div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
