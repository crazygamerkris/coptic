
import React, { useState } from 'react';
import { useBible } from '../BibleProvider';
import { THEMES } from '../constants';
import { Language } from '../types';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { doc, setDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const AccountView: React.FC = () => {
  const { user, theme, language, t, completedChapters, bookmarks, syncLocalToCloud } = useBible();
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [migrating, setMigrating] = useState(false);

  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        setMigrating(true);
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = credential.user.uid;
        
        // 1. Create Profile
        await setDoc(doc(db, 'users', uid), {
          email: credential.user.email,
          createdAt: Date.now(),
          language: language,
          theme: theme
        });

        // 2. Migrate guest data
        await syncLocalToCloud(uid);
      }
    } catch (err: any) {
      setError(err.message);
      setMigrating(false);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className={`p-6 md:p-12 max-w-4xl mx-auto w-full space-y-8 animate-in fade-in duration-500 ${isRtl ? 'rtl' : 'ltr'}`}>
        <div className={`flex flex-col md:flex-row items-center gap-6 p-8 rounded-3xl border ${styles.secondary} border-blue-500/20 shadow-xl`}>
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-3xl text-white font-bold shadow-lg">
              {user.email?.[0].toUpperCase()}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-green-500 border-4 border-white dark:border-slate-800 rounded-full p-1 text-[10px]" title="Verified Account">
              ✅
            </div>
          </div>
          <div className="text-center md:text-left flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-2">
               <h2 className={`text-2xl font-bold ${styles.text}`}>{t('welcome')},</h2>
               <span className="hidden md:block opacity-20">|</span>
               <p className={`text-lg font-medium opacity-70 ${styles.text}`}>{user.email}</p>
            </div>
            <p className="text-[10px] opacity-40 font-black uppercase tracking-widest mt-2">
              {t('memberSince')} {user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : '---'}
            </p>
          </div>
          <button 
            onClick={() => signOut(auth)}
            className="px-6 py-2.5 rounded-xl border border-red-500/30 text-red-500 font-bold hover:bg-red-500 hover:text-white transition-all active:scale-95"
          >
            {t('signOut')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={`p-8 rounded-3xl border ${styles.secondary} ${styles.border} shadow-sm group hover:border-blue-500/30 transition-colors`}>
            <p className={`text-[10px] font-black uppercase tracking-widest opacity-30 mb-6 ${styles.text}`}>{t('stats')}</p>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <span className="text-xl">📖</span>
                  <span className={`text-sm font-medium ${styles.muted}`}>{t('totalFinished')}</span>
                </div>
                <span className={`text-4xl font-black ${styles.text}`}>{completedChapters.length}</span>
              </div>
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🔖</span>
                  <span className={`text-sm font-medium ${styles.muted}`}>{t('totalBookmarks')}</span>
                </div>
                <span className={`text-4xl font-black ${styles.text}`}>{bookmarks.length}</span>
              </div>
            </div>
          </div>
          
          <div className={`p-8 rounded-3xl border border-dashed border-amber-500/20 ${styles.secondary} shadow-sm flex flex-col justify-center items-center text-center space-y-4`}>
             <span className="text-3xl grayscale opacity-50 group-hover:grayscale-0 transition-all">✨</span>
             <p className={`italic text-lg leading-relaxed opacity-70 ${styles.text}`}>
               "Thy word is a lamp unto my feet, and a light unto my path."
             </p>
             <p className="text-[10px] font-black opacity-30 tracking-[0.2em] uppercase">Psalm 119:105</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 md:p-12 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center ${isRtl ? 'rtl' : 'ltr'}`}>
      <div className="space-y-10 animate-in slide-in-from-left-8 duration-700">
        <div className="space-y-4">
          <h2 className={`text-6xl font-coptic font-bold ${styles.text} leading-none tracking-tight`}>
            {t('joinBenefits')}
          </h2>
          <p className={`text-xl opacity-60 max-w-md ${styles.text}`}>
            {t('joinSub')}
          </p>
        </div>

        <div className="grid gap-4">
          {[
            { icon: '☁️', title: 'syncBenefit', desc: 'syncDesc' },
            { icon: '📉', title: 'progressBenefit', desc: 'progressDesc' },
            { icon: '🔖', title: 'bookmarksBenefit', desc: 'bookmarksDesc' },
          ].map((item, idx) => (
            <div key={idx} className={`flex gap-5 p-6 rounded-[2rem] border transition-all hover:translate-x-2 ${styles.secondary} ${styles.border}`}>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-2xl">{item.icon}</div>
              <div className="flex-1">
                <h4 className={`font-bold text-lg ${styles.text}`}>{t(item.title)}</h4>
                <p className={`text-sm opacity-50 ${styles.text}`}>{t(item.desc)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`relative p-1 rounded-[3rem] bg-gradient-to-br from-blue-500/20 to-transparent animate-in zoom-in-95 duration-700`}>
        <div className={`p-10 rounded-[2.9rem] ${styles.secondary} shadow-2xl`}>
          <div className="flex justify-center mb-10">
            <div className="flex p-1.5 rounded-2xl bg-black/5 border border-black/5 w-full">
              <button 
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isLogin ? `bg-white shadow-md ${styles.text}` : `opacity-40 ${styles.text}`}`}
              >
                {t('signIn')}
              </button>
              <button 
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${!isLogin ? `bg-white shadow-md ${styles.text}` : `opacity-40 ${styles.text}`}`}
              >
                {t('createAccount')}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className={`block text-[10px] font-black uppercase tracking-widest opacity-40 px-1 ${styles.text}`}>
                {t('email')}
              </label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-6 py-4 rounded-2xl border outline-none transition-all focus:border-blue-500 ${styles.bg} ${styles.border} ${styles.text}`}
                placeholder="name@faith.com"
              />
            </div>
            <div className="space-y-2">
              <label className={`block text-[10px] font-black uppercase tracking-widest opacity-40 px-1 ${styles.text}`}>
                {t('password')}
              </label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-6 py-4 rounded-2xl border outline-none transition-all focus:border-blue-500 ${styles.bg} ${styles.border} ${styles.text}`}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold text-center animate-shake">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-white shadow-xl transition-all bg-blue-600 hover:bg-blue-700 disabled:opacity-50 active:scale-[0.98] shadow-blue-600/20`}
            >
              {loading ? (migrating ? 'Preserving Journey...' : 'Connecting...') : (isLogin ? t('signIn') : t('createAccount'))}
            </button>
          </form>

          {!isLogin && (
            <p className="mt-8 text-center text-[10px] opacity-40 uppercase font-black tracking-widest px-4">
              By creating an account, your local reading history will be synced to our secure cloud.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountView;
