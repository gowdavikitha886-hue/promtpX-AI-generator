import { motion } from 'framer-motion';

export default function TemplateCard({ template, onClick, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onClick={() => onClick(template)}
      className="group relative p-5 rounded-xl glass hover:glass-hover cursor-pointer transition-all duration-300"
      style={{ '--hover-color': template.color }}
    >
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"
        style={{ background: `radial-gradient(circle at center, ${template.color}, transparent)` }}
      />
      <div className="relative z-10">
        <motion.span
          className="text-2xl block mb-3"
          whileHover={{ scale: 1.2, rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.3 }}
        >
          {template.icon}
        </motion.span>
        <h3 className="text-base font-semibold text-white mb-1">{template.title}</h3>
        <p className="text-xs text-gray-400">{template.description}</p>
      </div>
    </motion.div>
  );
}
