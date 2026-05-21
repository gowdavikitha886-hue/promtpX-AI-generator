import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { HiMail, HiCalendar, HiBadgeCheck } from 'react-icons/hi';
import { formatDate } from '../utils/helpers';

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-2xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-8 border border-white/10 text-center"
        >
          <div className="w-20 h-20 gradient-primary rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
            {user.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">{user.name}</h1>
          <div className="flex items-center justify-center gap-2 text-gray-400 text-sm mb-6">
            <HiMail size={14} />
            <span>{user.email}</span>
            {user.authProvider === 'google' && <HiBadgeCheck className="text-blue-400" size={16} />}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: 'Prompts', value: user.stats?.totalPrompts || 0 },
              { label: 'Chats', value: user.stats?.totalChats || 0 },
              { label: 'Images', value: user.stats?.totalImages || 0 },
            ].map((s, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <HiCalendar size={14} />
            <span>Member since {formatDate(user.createdAt)}</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
