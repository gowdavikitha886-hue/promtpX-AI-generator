import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiPaperAirplane, HiMicrophone, HiStop, HiArrowRight } from 'react-icons/hi';

export default function ChatInput({ onSend, isLoading, user }) {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          finalTranscript += event.results[i][0].transcript;
        }
        setInput(finalTranscript);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="glass rounded-2xl p-4 border border-white/10 text-center">
        <p className="text-gray-400 text-sm mb-2">Sign up to start chatting with AI</p>
        <motion.button
          onClick={() => navigate('/signup')}
          className="inline-flex items-center gap-2 px-4 py-2 gradient-primary text-white rounded-xl text-sm font-medium"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Sign Up Free <HiArrowRight size={16} />
        </motion.button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex items-end gap-2 glass rounded-2xl p-2 border border-white/10 focus-within:border-primary-500/50 transition-all">
        <motion.button
          type="button"
          onClick={toggleListening}
          className={`p-2.5 rounded-xl transition-all ${
            isListening
              ? 'bg-red-500/20 text-red-400 voice-pulse'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={isListening ? 'Stop recording' : 'Voice input'}
        >
          {isListening ? <HiStop size={20} /> : <HiMicrophone size={20} />}
        </motion.button>

        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          rows={1}
          className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 outline-none resize-none max-h-32 py-2 px-2 text-sm"
          disabled={isLoading}
        />

        <motion.button
          type="submit"
          disabled={!input.trim() || isLoading}
          className={`p-2.5 rounded-xl transition-all ${
            input.trim() && !isLoading
              ? 'bg-primary-600 text-white hover:bg-primary-500'
              : 'bg-white/5 text-gray-500 cursor-not-allowed'
          }`}
          whileHover={input.trim() ? { scale: 1.05 } : {}}
          whileTap={input.trim() ? { scale: 0.95 } : {}}
        >
          <HiPaperAirplane size={20} className="rotate-90" />
        </motion.button>
      </div>
    </form>
  );
}
