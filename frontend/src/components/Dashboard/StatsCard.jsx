import { motion } from 'framer-motion';

export default function StatsCard({ icon, label, value, color = '#6366f1', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="relative p-5 rounded-xl glass overflow-hidden group"
    >
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity"
        style={{ background: color }}
      />
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        <div className="text-2xl opacity-60" style={{ color }}>{icon}</div>
      </div>
    </motion.div>
  );
}
