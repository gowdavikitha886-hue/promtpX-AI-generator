import { motion } from 'framer-motion';
import { HiClock } from 'react-icons/hi';
import { formatDate, truncate } from '../../utils/helpers';

export default function ActivityLog({ items = [], title = 'Recent Activity', type = 'prompt' }) {
  if (!items.length) {
    return (
      <div className="p-6 rounded-xl glass">
        <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
        <p className="text-gray-500 text-sm text-center py-8">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl glass">
      <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      <div className="space-y-2">
        {items.map((item, i) => (
          <motion.div
            key={item._id || i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors"
          >
            <HiClock className="text-gray-500 shrink-0" size={16} />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-300 truncate">{type === 'prompt' ? item.title : item.title || 'Chat'}</p>
              <p className="text-xs text-gray-500">{formatDate(item.createdAt || item.updatedAt)}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
