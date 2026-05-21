import { motion, AnimatePresence } from 'framer-motion';
import { HiPlus, HiTrash, HiChat } from 'react-icons/hi';
import { formatDate, truncate } from '../../utils/helpers';

export default function ChatSidebar({ chats, activeChatId, onSelect, onNewChat, onDelete, isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`fixed lg:static top-0 left-0 bottom-0 w-72 z-40 dark:bg-dark-surface bg-white border-r border-white/10 flex flex-col`}
      >
        <div className="p-4 border-b border-white/10">
          <button
            onClick={onNewChat}
            className="w-full flex items-center gap-2 px-4 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-medium transition-all glow-button text-sm"
          >
            <HiPlus size={18} />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.map((chat) => (
            <div
              key={chat._id}
              onClick={() => { onSelect(chat._id); onClose(); }}
              className={`group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all ${
                activeChatId === chat._id
                  ? 'bg-primary-500/20 border border-primary-500/30'
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <HiChat className={`shrink-0 ${activeChatId === chat._id ? 'text-primary-400' : 'text-gray-500'}`} size={18} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-300 truncate">{chat.title}</p>
                <p className="text-xs text-gray-500">{formatDate(chat.updatedAt)}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(chat._id); }}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all"
              >
                <HiTrash size={14} />
              </button>
            </div>
          ))}
          {chats?.length === 0 && (
            <div className="text-center py-8 text-gray-500 text-sm">
              No chats yet. Start a new conversation!
            </div>
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
