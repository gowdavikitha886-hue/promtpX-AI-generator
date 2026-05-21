import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function FeatureCard({ icon, title, description, to, color = '#6366f1', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <Link to={to}>
        <div className="group relative p-6 rounded-2xl glass hover:glass-hover transition-all duration-300 cursor-pointer h-full"
          style={{ '--hover-color': color }}
        >
          <div
            className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"
            style={{ background: `radial-gradient(circle at top right, ${color}, transparent)` }}
          />
          <div className="relative z-10">
            <motion.div
              className="text-3xl mb-4 inline-block"
              whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.3 }}
            >
              {icon}
            </motion.div>
            <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary-400 group-hover:to-purple-400 transition-all">
              {title}
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
