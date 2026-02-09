
import React, { useState, useEffect } from 'react';
import { useBible } from '../BibleProvider';
import { BIBLE_BOOKS, THEMES } from '../constants';
import { Language } from '../types';
import { signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { auth } from '../lib/firebase';
import AuthModal from './AuthModal';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: 'reader' | 'bookmarks' | 'synaxarium' | 'insights';
  setActiveView: (view: 'reader' | 'bookmarks' | 'synaxarium' | 'insights') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeView, setActiveView }) => {
  const { 
    language, 
    setLanguage, 
    selectedBook, 
    setSelectedBook, 
    selectedChapter,
    setSelectedChapter,
    theme, 
    t,
    user,
    syncing
  } = useBible();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedBook, setExpandedBook] = useState<string | null>(selectedBook);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  // Auto-expand the current book when it changes (e.g., via Next Chapter button)
  useEffect(() => {
    if (selectedBook) {
      setExpandedBook(selectedBook);
    }
  }, [selectedBook]);

  const filteredBooks = BIBLE_BOOKS.filter(b => 
    b.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.nameAr.includes(searchTerm)
  );

  const handleBookClick = (bookId: string) => {
    setExpandedBook(prev => prev === bookId ? null : bookId);
  };

  const handleChapterClick = (bookId: string, chapter: number) => {
    setSelectedBook(bookId);
    setSelectedChapter(chapter);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={onClose}
        />
      )}

      <aside 
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`fixed inset-y-0 ${isRtl ? 'right-0' : 'left-0'} z-50 w-72 ${styles.secondary} ${styles.border} border-x transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full')} md:translate-x-0 md:static md:inset-auto shadow-2xl md:shadow-none`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className={`p-6 border-b ${styles.border}`}>
            <h1 className={`text-xl font-coptic font-bold ${styles.text}`}>
              {t('appName')}
            </h1>
            
            {/* User Profile / Auth Button */}
            <div className="mt-4">
              {user ? (
                <div className="space-y-2">
                  <div className={`flex items-center justify-between p-3 rounded-xl bg-black/5 border ${styles.border}`}>
                    <div className="overflow-hidden">
                      <p className={`text-[10px] font-bold uppercase opacity-60 ${styles.muted}`}>{t('welcome')}</p>
                      <p className={`text-xs font-bold truncate ${styles.text}`}>{user.email}</p>
                    </div>
                    <button onClick={() => signOut(auth)} className="text-red-500 text-xs">🚪</button>
                  </div>
                  {syncing && <p className="text-[10px] text-blue-500 animate-pulse text-center">● {t('syncing')}</p>}
                </div>
              ) : (
                <button 
                  onClick={() => setIsAuthOpen(true)}
                  className={`w-full py-2.5 rounded-xl bg-${styles.primary} text-white text-xs font-bold shadow-md hover:brightness-110`}
                >
                  {t('signIn')} / {t('createAccount')}
                </button>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <button 
                onClick={() => setLanguage(Language.ENGLISH)}
                className={`flex-1 px-3 py-1.5 text-xs rounded-lg border transition-all ${language === Language.ENGLISH ? `bg-${styles.primary} border-${styles.primary} text-white shadow-lg` : `${styles.border} ${styles.text} hover:bg-black/5`}`}
              >
                English
              </button>
              <button 
                onClick={() => setLanguage(Language.ARABIC)}
                className={`flex-1 px-3 py-1.5 text-xs rounded-lg border transition-all ${language === Language.ARABIC ? `bg-${styles.primary} border-${styles.primary} text-white shadow-lg` : `${styles.border} ${styles.text} hover:bg-black/5`}`}
              >
                عربي
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 overflow-y-auto custom-scrollbar">
            {[
              { id: 'reader', icon: '📖', label: 'reader' },
              { id: 'bookmarks', icon: '🔖', label: 'bookmarks' },
              { id: 'synaxarium', icon: '⛪', label: 'synaxarium' },
              { id: 'insights', icon: '✨', label: 'insights' },
            ].map(link => (
              <button
                key={link.id}
                onClick={() => { setActiveView(link.id as any); if(window.innerWidth < 768 && link.id !== 'reader') onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === link.id ? `${styles.accent} ${styles.text} font-bold shadow-sm` : `hover:bg-black/5 ${styles.muted}`}`}
              >
                <span className="text-xl">{link.icon}</span>
                <span className="text-sm tracking-wide">{t(link.label)}</span>
              </button>
            ))}

            {activeView === 'reader' && (
              <div className="mt-6">
                <div className="relative mb-3 px-2">
                  <input 
                    type="text" 
                    placeholder={t('search')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full ${isRtl ? 'pr-9 pl-4' : 'pl-9 pr-4'} py-2.5 text-sm rounded-xl border focus:ring-2 outline-none transition-all ${styles.secondary} ${styles.border} ${styles.text}`}
                  />
                  <span className={`absolute ${isRtl ? 'right-5' : 'left-5'} top-3 text-slate-400 opacity-60`}>🔍</span>
                </div>
                
                <div className="space-y-1">
                  {filteredBooks.map(book => {
                    const isExpanded = expandedBook === book.id;
                    const isCurrentBook = selectedBook === book.id;
                    
                    return (
                      <div key={book.id} className="flex flex-col">
                        <button
                          onClick={() => handleBookClick(book.id)}
                          className={`w-full flex items-center justify-between px-4 py-2.5 text-sm rounded-xl transition-all ${isCurrentBook ? `${styles.accent} ${styles.text} font-bold` : `hover:bg-black/5 ${styles.muted}`}`}
                        >
                          <span>{isRtl ? book.nameAr : book.nameEn}</span>
                          <span className={`text-[10px] transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                            ▼
                          </span>
                        </button>
                        
                        {isExpanded && (
                          <div className={`grid grid-cols-5 gap-1.5 p-3 mt-1 mb-2 rounded-2xl bg-black/5 animate-in slide-in-from-top-2 duration-200`}>
                            {Array.from({ length: book.chapters }, (_, i) => i + 1).map(chapterNum => {
                              const isCurrentChapter = isCurrentBook && selectedChapter === chapterNum;
                              return (
                                <button
                                  key={chapterNum}
                                  onClick={() => handleChapterClick(book.id, chapterNum)}
                                  className={`aspect-square flex items-center justify-center text-[10px] font-bold rounded-lg transition-all ${isCurrentChapter ? `bg-${styles.primary} text-white shadow-md` : `hover:bg-black/10 ${styles.text} opacity-70`}`}
                                >
                                  {chapterNum}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </nav>

          {/* Settings Section (at bottom) */}
          <div className={`p-4 border-t ${styles.border}`}>
             <button
               onClick={() => { setActiveView('reader'); if(window.innerWidth < 768) onClose(); }}
               className={`w-full flex items-center justify-between p-3 text-xs rounded-xl hover:bg-black/5 transition-colors ${styles.muted}`}
             >
               <span className="font-medium tracking-wider uppercase opacity-60">{t('settings')}</span>
               <span className="text-base">⚙️</span>
             </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
