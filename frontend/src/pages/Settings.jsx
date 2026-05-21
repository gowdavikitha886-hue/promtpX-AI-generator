import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/common/Toast';
import { HiSun, HiMoon, HiSave, HiKey, HiTrash } from 'react-icons/hi';
import { userAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [aiProvider, setAiProvider] = useState(user?.preferences?.aiProvider || 'groq');
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        name,
        preferences: { theme, aiProvider },
      });
      toast('Settings saved!', 'success');
    } catch {
      toast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await userAPI.deleteAccount();
      toast('Account deleted', 'info');
      logout();
      navigate('/');
    } catch {
      toast('Failed to delete account', 'error');
    }
  };

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your account preferences</p>
        </div>

        <div className="space-y-6">
          {/* Profile */}
          <div className="glass rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-semibold text-white mb-4">Profile</h2>
            <div>
              <label className="text-sm text-gray-300 mb-1.5 block">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 outline-none focus:border-primary-500/50 text-sm"
              />
            </div>
          </div>

          {/* Preferences */}
          <div className="glass rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-semibold text-white mb-4">Preferences</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                <div>
                  <p className="text-sm font-medium text-white">Theme</p>
                  <p className="text-xs text-gray-400 mt-0.5">{theme === 'dark' ? 'Dark mode' : 'Light mode'}</p>
                </div>
                <button
                  onClick={toggleTheme}
                  className={`p-2 rounded-lg transition-all ${
                    theme === 'dark' ? 'bg-primary-500/20 text-primary-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}
                >
                  {theme === 'dark' ? <HiMoon size={20} /> : <HiSun size={20} />}
                </button>
              </div>

              <div>
                <label className="text-sm text-gray-300 mb-1.5 block">Default AI Provider</label>
                <select
                  value={aiProvider}
                  onChange={(e) => setAiProvider(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 outline-none focus:border-primary-500/50 text-sm"
                >
                  <option value="groq">Groq (Free - Llama 3.1)</option>
                  <option value="openai">OpenAI (GPT-4o Mini)</option>
                  <option value="gemini">Gemini (1.5 Flash)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1.5">Configure API keys in your .env file</p>
              </div>
            </div>
          </div>

          {/* API Keys Info */}
          <div className="glass rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <HiKey className="text-primary-400" size={20} />
              <h2 className="text-lg font-semibold text-white">API Configuration</h2>
            </div>
            <p className="text-sm text-gray-400 mb-3">
              API keys are stored securely in the server's <code className="text-primary-400 bg-white/5 px-1.5 py-0.5 rounded text-xs">.env</code> file.
              Currently configured providers:
            </p>
            <div className="space-y-2">
              {['Groq', 'OpenAI', 'Gemini'].map((p) => (
                <div key={p} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <span className="text-sm text-gray-300">{p}</span>
                  <span className={`text-xs ${p === 'Groq' ? 'text-green-400' : 'text-yellow-400'}`}>
                    {p === 'Groq' ? '✓ Configured' : 'Add to .env'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Save */}
          <motion.button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 gradient-primary text-white rounded-xl font-medium glow-button disabled:opacity-50 flex items-center justify-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <HiSave size={18} />
            {saving ? 'Saving...' : 'Save Settings'}
          </motion.button>

          {/* Danger Zone */}
          <div className="glass rounded-2xl p-6 border border-red-500/20">
            <h2 className="text-lg font-semibold text-red-400 mb-2">Danger Zone</h2>
            <p className="text-sm text-gray-400 mb-4">Permanently delete your account and all data</p>
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm hover:bg-red-500/20 transition-all"
              >
                Delete Account
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm hover:bg-red-500 transition-all"
                >
                  Confirm Delete
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 glass rounded-xl text-sm text-gray-300 hover:text-white transition-all"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
