
import React, { useState, useEffect, useMemo } from 'react';
import { useBible } from '../BibleProvider';
import { fetchChapter } from '../services/bibleService';
import { Verse, Language } from '../types';
import { BIBLE_BOOKS, THEMES } from '../constants';
import VerseCard from './VerseCard';

const BibleReader: React.FC = () => {
  const { 
    selectedBook, selectedChapter, setSelectedChapter, 
    language, theme, t, completedChapters, toggleChapterComplete 
  } = useBible();
  
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  const book = BIBLE_BOOKS.find(b => b.id === selectedBook) || BIBLE_BOOKS[0];
  const chapterId = `${selectedBook}-${selectedChapter}`;
  const isFinished = completedChapters.includes(chapterId);

  // Calculate progress based on completed chapters in this book
  const progress = useMemo(() => {
    const completedInThisBook = completedChapters.filter(id => id.startsWith(`${selectedBook}-`)).length;
    return Math.round((completedInThisBook / book.chapters) * 100);
  }, [completedChapters, selectedBook, book.chapters]);

  useEffect(() => {
    const loadChapter = async () => {
      setLoading(true);
      try {
        const data = await fetchChapter(selectedBook, selectedChapter, language);
        setVerses(data);
      } catch (err) {
        console.error("Failed to load chapter", err);
        setVerses([]);
      } finally {
        setLoading(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    loadChapter();
  }, [selectedBook, selectedChapter, language]);

  const handleNext = () => {
    if (selectedChapter < book.chapters) setSelectedChapter(selectedChapter + 1);
  };

  const handlePrev = () => {
    if (selectedChapter > 1) setSelectedChapter(selectedChapter - 1);
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className={`flex flex-col h-full ${isRtl ? 'font-arabic' : ''}`}>
      {/* Top Bar with Navigation */}
      <header className={`sticky top-0 z-10 p-4 border-b ${styles.secondary} ${styles.border} flex items-center justify-between`}>
        <div className="flex items-center gap-4">
          <button 
            onClick={handlePrev} 
            disabled={selectedChapter <= 1}
            className={`p-2 rounded-full hover:bg-black/5 disabled:opacity-30 ${styles.text}`}
          >
            {isRtl ? '→' : '←'}
          </button>
          <div className="text-center">
            <h2 className={`font-bold ${styles.text} text-lg md:text-xl`}>
              {isRtl ? book.nameAr : book.nameEn} {selectedChapter}
            </h2>
          </div>
          <button 
            onClick={handleNext}
            disabled={selectedChapter >= book.chapters}
            className={`p-2 rounded-full hover:bg-black/5 disabled:opacity-30 ${styles.text}`}
          >
            {isRtl ? '←' : '→'}
          </button>
        </div>

        <button 
          onClick={() => toggleChapterComplete(chapterId)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${isFinished ? 'bg-green-600 text-white shadow-lg' : `${styles.accent} ${styles.text} border ${styles.border}`}`}
        >
          {isFinished ? `✓ ${t('finishReading')}` : t('markFinished')}
        </button>
      </header>

      {/* Theme-aware Book Progress Bar Section */}
      <div className={`${styles.secondary} px-6 py-4 border-b ${styles.border}`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-end mb-2">
            <span className={`${styles.muted} text-xs font-bold uppercase tracking-widest`}>
              {isRtl ? book.nameAr : book.nameEn}
            </span>
            <span className={`text-${styles.primary} text-xs font-bold tracking-tighter`}>
              {progress}%
            </span>
          </div>
          <div className={`h-1.5 w-full bg-black/10 rounded-full overflow-hidden`}>
            <div 
              className={`h-full bg-${styles.primary} transition-all duration-700 ease-out shadow-sm`} 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Reader Content */}
      <main className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className={`animate-spin rounded-full h-12 w-12 border-b-2 border-${styles.primary}`}></div>
            <p className={styles.muted}>{t('loading')}</p>
          </div>
        ) : verses.length > 0 ? (
          <div className={`space-y-6 ${isRtl ? 'text-2xl leading-[2.0]' : 'text-lg leading-relaxed'}`}>
            {verses.map(v => (
              <VerseCard key={v.verse} verse={v} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="text-6xl">📖</div>
            <h3 className={`text-xl font-bold ${styles.text}`}>Unable to load chapter</h3>
            <p className={styles.muted}>This could be a temporary connection issue. Please try switching translations or refreshing.</p>
            <button onClick={() => window.location.reload()} className={`px-6 py-2 bg-${styles.primary} text-white rounded-lg`}>Retry</button>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-12 pt-8 border-t flex justify-between gap-4">
          <button 
            onClick={handlePrev}
            disabled={selectedChapter <= 1}
            className={`flex-1 px-4 py-3 rounded-xl border text-center transition ${styles.border} ${styles.text} hover:bg-black/5 disabled:opacity-30`}
          >
            {t('prevChapter')}
          </button>
          <button 
            onClick={handleNext}
            disabled={selectedChapter >= book.chapters}
            className={`flex-1 px-4 py-3 rounded-xl bg-${styles.primary} text-white font-bold hover:brightness-110 shadow-lg disabled:opacity-30 transition`}
          >
            {t('nextChapter')}
          </button>
        </div>
      </main>
    </div>
  );
};

export default BibleReader;
