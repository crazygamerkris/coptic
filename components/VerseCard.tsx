
import React from 'react';
import { useBible } from '../BibleProvider';
import { Verse, Language } from '../types';
import { THEMES } from '../constants';

interface VerseCardProps {
  verse: Verse;
}

const VerseCard: React.FC<VerseCardProps> = ({ verse }) => {
  const { toggleBookmark, bookmarks, toggleHighlight, highlights, theme, language, t } = useBible();
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;
  
  const vId = `${verse.book_id}-${verse.chapter}-${verse.verse}`;
  const isBookmarked = bookmarks.some(b => b.id === vId);
  const highlight = highlights.find(h => h.id === vId);

  return (
    <div 
      className={`group relative p-3 rounded-xl transition duration-200 hover:bg-black/5 ${isBookmarked ? (isRtl ? 'border-r-4 border-blue-500 pr-4' : 'border-l-4 border-blue-500 pl-4') : ''}`}
      style={{ backgroundColor: highlight ? highlight.color : undefined }}
    >
      <div className={`flex items-start gap-4 ${isRtl ? 'flex-row' : ''}`}>
        <span className={`text-xs font-bold mt-2 min-w-[28px] ${styles.muted} ${isRtl ? 'text-left ml-1' : 'text-right mr-1'}`}>
          {verse.verse}
        </span>
        <p className={`${styles.text} whitespace-pre-wrap flex-1`}>
          {verse.text}
        </p>
      </div>

      {/* Action Popover */}
      <div className={`absolute top-0 ${isRtl ? 'left-4' : 'right-4'} opacity-0 group-hover:opacity-100 flex gap-2 p-1 bg-white shadow-xl rounded-lg border border-slate-200 transition-opacity z-10 -translate-y-1/2`}>
        <button 
          onClick={() => toggleBookmark(verse)}
          className={`p-2 rounded-md hover:bg-slate-100 text-base transition-colors`}
          title={t('bookmarks')}
        >
          {isBookmarked ? '🔖' : '📑'}
        </button>
        <button 
          onClick={() => toggleHighlight(vId, 'rgba(234, 179, 8, 0.25)')}
          className={`p-2 rounded-md hover:bg-slate-100 text-base transition-colors`}
          title={t('highlight')}
        >
          🎨
        </button>
      </div>
    </div>
  );
};

export default VerseCard;
