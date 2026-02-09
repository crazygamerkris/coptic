
import React, { useState } from 'react';
import { useBible } from '../BibleProvider';
import { THEMES } from '../constants';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { theme, t } = useBible();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const styles = THEMES[theme];

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className={`w-full max-w-md p-8 rounded-3xl border shadow-2xl ${styles.secondary} ${styles.border} animate-in zoom-in-95 duration-200`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-2xl font-bold ${styles.text}`}>
            {isLogin ? t('signIn') : t('createAccount')}
          </h2>
          <button onClick={onClose} className={styles.muted}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-xs font-bold uppercase mb-2 ${styles.muted}`}>{t('email')}</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none transition-all ${styles.secondary} ${styles.border} ${styles.text}`}
            />
          </div>
          <div>
            <label className={`block text-xs font-bold uppercase mb-2 ${styles.muted}`}>{t('password')}</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none transition-all ${styles.secondary} ${styles.border} ${styles.text}`}
            />
          </div>

          {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all bg-${styles.primary} hover:brightness-110 disabled:opacity-50`}
          >
            {loading ? '...' : (isLogin ? t('signIn') : t('createAccount'))}
          </button>
        </form>

        <button 
          onClick={() => setIsLogin(!isLogin)}
          className={`w-full mt-6 text-sm font-medium ${styles.primary} hover:underline`}
        >
          {isLogin ? "Don't have an account? Create one" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
};

export default AuthModal;
