import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import { chatsAPI } from '../services/api';
import ChatSidebar from '../components/Chat/ChatSidebar';
import ChatBubble from '../components/Chat/ChatBubble';
import ChatInput from '../components/Chat/ChatInput';
import { TypingDots } from '../components/common/LoadingSpinner';
import { HiMenu, HiTrash, HiSun, HiMoon, HiLogout } from 'react-icons/hi';
import { useTheme } from '../context/ThemeContext';
import { hasTrialRemaining } from '../utils/freeTrial';

export default function ChatPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [aiProvider, setAiProvider] = useState('groq');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!user) {
      if (!hasTrialRemaining()) navigate('/login');
      return;
    }
    loadChats();
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChats = async () => {
    try {
      const { data } = await chatsAPI.getAll();
      setChats(data);
    } catch (err) {
      console.error('Failed to load chats');
    }
  };

  const createNewChat = async () => {
    try {
      const { data } = await chatsAPI.create();
      setChats((prev) => [data, ...prev]);
      setActiveChat(data);
      setMessages([]);
      setIsSidebarOpen(false);
    } catch {
      toast('Failed to create chat', 'error');
    }
  };

  const selectChat = async (chatId) => {
    try {
      const { data } = await chatsAPI.getOne(chatId);
      setActiveChat(data);
      setMessages(data.messages || []);
      setIsSidebarOpen(false);
    } catch {
      toast('Failed to load chat', 'error');
    }
  };

  const deleteChat = async (chatId) => {
    try {
      await chatsAPI.delete(chatId);
      setChats((prev) => prev.filter((c) => c._id !== chatId));
      if (activeChat?._id === chatId) {
        setActiveChat(null);
        setMessages([]);
      }
      toast('Chat deleted', 'info');
    } catch {
      toast('Failed to delete chat', 'error');
    }
  };

  const clearChat = async () => {
    if (!activeChat) return;
    try {
      await chatsAPI.clear(activeChat._id);
      setMessages([]);
      toast('Chat cleared', 'info');
    } catch {
      toast('Failed to clear chat', 'error');
    }
  };

  const sendMessage = async (content) => {
    if (!activeChat) {
      await createNewChat();
    }
    const userMessage = { role: 'user', content, _id: Date.now().toString() };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      let chatId = activeChat?._id;
      if (!chatId) {
        const { data } = await chatsAPI.create();
        chatId = data._id;
        setActiveChat(data);
        setChats((prev) => [data, ...prev]);
      }
      const { data } = await chatsAPI.sendMessage(chatId, { message: content, provider: aiProvider });
      setMessages((prev) => [...prev, data.message]);
      if (data.chat) setActiveChat(data.chat);
      loadChats();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to get response', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const regenerateLast = async () => {
    if (messages.length < 2) return;
    setMessages((prev) => prev.slice(0, -1));
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) sendMessage(lastUserMsg.content);
  };

  return (
    <div className="flex h-screen dark:bg-dark-bg bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <ChatSidebar
        chats={chats}
        activeChatId={activeChat?._id}
        onSelect={selectChat}
        onNewChat={createNewChat}
        onDelete={deleteChat}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <header className="glass border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            >
              <HiMenu size={20} />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-white">
                {activeChat?.title || 'New Chat'}
              </h1>
              <p className="text-xs text-gray-500">
                {messages.length} messages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={aiProvider}
              onChange={(e) => setAiProvider(e.target.value)}
              className="text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-gray-300 outline-none focus:border-primary-500/50"
            >
              <option value="groq">Groq (Free)</option>
              <option value="openai">OpenAI</option>
              <option value="gemini">Gemini</option>
            </select>

            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                title="Clear chat"
              >
                <HiTrash size={16} />
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            >
              {theme === 'dark' ? <HiSun size={18} /> : <HiMoon size={18} />}
            </button>

            {user && (
              <button
                onClick={logout}
                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                title="Logout"
              >
                <HiLogout size={18} />
              </button>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 && !isLoading && (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="text-5xl mb-4">💬</div>
                <h2 className="text-xl font-semibold text-white mb-2">Start a conversation</h2>
                <p className="text-gray-400 text-sm">
                  Ask me anything — I'll help you with coding, writing, brainstorming, and more.
                </p>
                {!user && (
                  <motion.button
                    onClick={() => navigate('/signup')}
                    className="mt-4 px-6 py-3 gradient-primary text-white rounded-xl font-medium glow-button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Sign up to start chatting
                  </motion.button>
                )}
              </div>
            </div>
          )}

          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((msg, i) => (
              <ChatBubble
                key={msg._id || i}
                message={msg}
                onRegenerate={i === messages.length - 1 && msg.role === 'assistant' ? regenerateLast : null}
              />
            ))}

            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">AI</div>
                <div className="glass rounded-2xl px-4 py-3">
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="max-w-3xl mx-auto">
            <ChatInput onSend={sendMessage} isLoading={isLoading} user={user} />
          </div>
        </div>
      </div>
    </div>
  );
}
