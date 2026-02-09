
import React from 'react';
import { useBible } from '../BibleProvider';
import { Language } from '../types';
import { THEMES, BIBLE_BOOKS } from '../constants';

const Bookmarks: React.FC = () => {
  const { bookmarks, toggleBookmark, theme, language, t } = useBible();
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  const getLocalizedBookName = (bookId: string) => {
    const book = BIBLE_BOOKS.find(b => b.id === bookId);
    if (!book) return bookId;
    return isRtl ? book.nameAr : book.nameEn;
  };

  return (
    <div className={`p-6 md:p-12 max-w-4xl mx-auto w-full ${isRtl ? 'rtl font-arabic' : 'ltr'}`}>
      <div className="mb-12">
        <h2 className={`text-4xl font-bold ${styles.text} tracking-tight`}>{t('bookmarks')}</h2>
        <div className="flex items-center gap-2 mt-2">
           <span className="w-8 h-1 bg-blue-500 rounded-full" />
           <p className={`${styles.muted} font-bold text-sm uppercase tracking-widest`}>
             {bookmarks.length} {t('verses')}
           </p>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-32 space-y-4">
          <div className="text-7xl opacity-20 filter grayscale">🔖</div>
          <p className={`${styles.muted} text-lg font-medium`}>{t('noBookmarks')}</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {bookmarks.map(b => (
            <div key={b.id} className={`p-8 rounded-[2rem] border ${styles.secondary} ${styles.border} relative group shadow-sm transition-all hover:shadow-md hover:border-blue-500/30`}>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-xl">🔖</div>
                  <div>
                    <span className={`text-lg font-black ${styles.text}`}>
                      {getLocalizedBookName(b.verse.book_id)} {b.verse.chapter}:{b.verse.verse}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => toggleBookmark(b.verse)}
                  className={`p-2 rounded-lg text-xs font-bold uppercase tracking-widest text-red-500 bg-red-500/5 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white`}
                >
                  ✕
                </button>
              </div>
              
              <div className={`relative ${isRtl ? 'pr-6 border-r-2' : 'pl-6 border-l-2'} border-blue-500/20`}>
                <p className={`text-xl leading-relaxed ${styles.text} opacity-90 italic`}>
                  {b.verse.text}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-black/5 flex justify-between items-center">
                <span className={`text-[10px] font-black uppercase tracking-widest opacity-30 ${styles.text}`}>
                  {new Date(b.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
                <span className={`text-[9px] font-bold px-3 py-1 rounded-full bg-black/5 ${styles.muted}`}>
                  {b.verse.book_id}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
