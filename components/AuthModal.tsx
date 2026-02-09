
import React, { useState } from 'react';
import { useBible } from '../BibleProvider';
import { THEMES } from '../constants';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { doc, setDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { theme, t, language } = useBible();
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
    
    // Simple validation (as mentioned in your Zod schema step)
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Step 2: Triggering Firebase Authentication (Sign In)
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Step 2: Triggering Firebase Authentication (Sign Up)
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = credential.user;

        // Step 2: Database Record Creation (The "Golden Key" link)
        // I immediately use this uid to create a corresponding user profile document
        await setDoc(doc(db, 'users', newUser.uid), {
          email: newUser.email,
          createdAt: Date.now(),
          language: language,
          theme: theme,
          role: 'user'
        });
      }
      onClose();
    } catch (err: any) {
      // Handle Firebase specific errors gracefully
      if (err.code === 'auth/email-already-in-use') setError('This email is already registered.');
      else if (err.code === 'auth/invalid-credential') setError('Invalid email or password.');
      else setError(err.message);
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
              placeholder="user@example.com"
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
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none transition-all ${styles.secondary} ${styles.border} ${styles.text}`}
            />
          </div>

          {error && <p className="text-red-500 text-xs font-medium animate-pulse">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-4 rounded-xl font-black uppercase tracking-widest text-white shadow-lg transition-all bg-${styles.primary} hover:brightness-110 disabled:opacity-50 active:scale-[0.98]`}
          >
            {loading ? 'Processing...' : (isLogin ? t('signIn') : t('createAccount'))}
          </button>
        </form>

        <button 
          onClick={() => setIsLogin(!isLogin)}
          className={`w-full mt-6 text-sm font-medium ${styles.primary} hover:underline transition-colors`}
        >
          {isLogin ? "Need an account? Create one now" : "Already have an account? Sign in here"}
        </button>
      </div>
    </div>
  );
};

export default AuthModal;
