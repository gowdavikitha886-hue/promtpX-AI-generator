import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useState } from 'react';
import { HiMenu, HiX, HiSun, HiMoon, HiLogout, HiSparkles } from 'react-icons/hi';
import { getTrialRemaining, TRIAL_LIMIT } from '../../utils/freeTrial';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/chat', label: 'Chat' },
  { path: '/templates', label: 'Templates' },
  { path: '/image-generator', label: 'Images' },
  { path: '/dashboard', label: 'Dashboard' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const remaining = getTrialRemaining();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      {!user && (
        <div className="bg-gradient-to-r from-primary-500/10 via-purple-500/10 to-primary-500/10 border-b border-primary-500/20">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-center gap-3 text-xs">
            <HiSparkles className="text-neon-blue" size={14} />
            <span className="text-gray-400">
              <span className="text-primary-400 font-semibold">{remaining}</span> free searches remaining
              {remaining <= 10 && remaining > 0 && <span className="text-neon-yellow ml-1">— running out!</span>}
            </span>
            <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden hidden sm:block">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  remaining > 50 ? 'bg-primary-500' : remaining > 10 ? 'bg-neon-yellow' : 'bg-red-500'
                }`}
                style={{ width: `${(remaining / TRIAL_LIMIT) * 100}%` }}
              />
            </div>
            <Link to="/signup">
              <button className="px-2.5 py-1 text-xs gradient-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity">
                Sign up free
              </button>
            </Link>
          </div>
        </div>
      )}
      <div className="glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center text-white font-bold text-sm">P</div>
            <span className="font-bold text-lg hidden sm:block">
              <span className="neon-text">PromptX</span>
              <span className="text-gray-400 ml-1">AI</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path}>
                <motion.span
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === link.path
                      ? 'bg-primary-500/20 text-primary-400 neon-border'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {link.label}
                </motion.span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {theme === 'dark' ? <HiSun size={20} /> : <HiMoon size={20} />}
            </motion.button>

            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/settings">
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                </Link>
                <motion.button
                  onClick={logout}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  title="Logout"
                >
                  <HiLogout size={18} />
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <motion.button
                    className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-all"
                    whileHover={{ scale: 1.05 }}
                  >
                    Login
                  </motion.button>
                </Link>
                <Link to="/signup">
                  <motion.button
                    className="px-4 py-2 text-sm font-medium bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-all glow-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Sign Up
                  </motion.button>
                </Link>
              </div>
            )}

            <button
              className="md:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <HiX size={24} /> : <HiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} onClick={() => setIsOpen(false)}>
                  <span className={`block px-4 py-2 rounded-lg text-sm ${
                    location.pathname === link.path
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}>
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
