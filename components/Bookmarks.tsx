
import React from 'react';
import { useBible } from '../BibleProvider';
import { Language } from '../types';
import { THEMES } from '../constants';

const Bookmarks: React.FC = () => {
  const { bookmarks, toggleBookmark, theme, language, t } = useBible();
  const styles = THEMES[theme];

  return (
    <div className={`p-6 md:p-12 max-w-4xl mx-auto w-full ${language === Language.ARABIC ? 'rtl font-arabic' : 'ltr'}`}>
      <div className="mb-8">
        <h2 className={`text-3xl font-bold ${styles.text}`}>{t('bookmarks')}</h2>
        <p className={styles.muted}>{bookmarks.length} {t('verses')}</p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">🔖</span>
          <p className={styles.muted}>{t('noBookmarks')}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookmarks.map(b => (
            <div key={b.id} className={`p-6 rounded-2xl border ${styles.secondary} ${styles.border} relative group`}>
              <div className="flex justify-between items-start mb-2">
                <span className={`text-sm font-bold ${styles.primary}`}>
                  {b.verse.book_name} {b.verse.chapter}:{b.verse.verse}
                </span>
                <button 
                  onClick={() => toggleBookmark(b.verse)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500"
                >
                  Remove
                </button>
              </div>
              <p className={styles.text}>{b.verse.text}</p>
              <span className={`block mt-3 text-[10px] ${styles.muted}`}>
                Added {new Date(b.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
