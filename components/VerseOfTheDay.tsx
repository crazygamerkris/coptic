
import React, { useState, useEffect } from 'react';
import { useBible } from '../BibleProvider';
import { getDailyInsight } from '../services/insightService';
import { DailyVerse } from '../data/dailyInsights';
import { Language } from '../types';
import { THEMES } from '../constants';

const VerseOfTheDay: React.FC = () => {
  const { language, theme, t } = useBible();
  const [insight, setInsight] = useState<DailyVerse | null>(null);
  const [loading, setLoading] = useState(true);
  const styles = THEMES[theme];

  const loadDailyInsight = async () => {
    setLoading(true);
    const data = await getDailyInsight(new Date());
    setInsight(data);
    setLoading(false);
  };

  useEffect(() => {
    loadDailyInsight();
  }, [language]);

  return (
    <div className={`p-6 md:p-12 max-w-4xl mx-auto w-full space-y-10 ${language === Language.ARABIC ? 'rtl font-arabic' : 'ltr'}`}>
      <div className="text-center space-y-3">
        <h2 className={`text-4xl font-bold ${styles.text} tracking-tight`}>{t('insights')}</h2>
        <p className={`${styles.muted} text-sm uppercase tracking-widest opacity-70`}>
          Daily Spiritual Nourishment
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-6">
          <div className="animate-spin rounded-full h-14 w-14 border-t-2 border-b-2 border-amber-500"></div>
          <p className={`${styles.muted} font-medium animate-pulse`}>{t('loading')}</p>
        </div>
      ) : insight && (
        <div className="space-y-12">
          {/* Verse Card */}
          <div className={`p-10 md:p-14 rounded-sm ${styles.secondary} border ${styles.border} shadow-2xl relative overflow-hidden group`}>
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]" />
            <div className="text-8xl text-amber-500/5 absolute right-8 top-8 font-serif select-none pointer-events-none group-hover:scale-110 transition-transform duration-700">"</div>
            
            <p className={`text-2xl md:text-3xl leading-relaxed italic ${styles.text} relative z-10 font-serif`}>
              {insight.text}
            </p>
            
            <div className="mt-10 flex items-center justify-end gap-3 relative z-10">
              <div className="h-px w-12 bg-amber-500/30" />
              <p className={`text-xl font-bold text-amber-500 tracking-wide`}>
                {insight.reference}
              </p>
            </div>
          </div>

          {/* Reflection Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-amber-500/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✨</span>
                <h3 className={`text-2xl font-bold ${styles.text}`}>
                  {t('dailyReflection')}
                </h3>
              </div>
            </div>
            
            <div className={`p-8 rounded-sm ${styles.accent} ${styles.text} text-lg leading-loose whitespace-pre-wrap font-sans opacity-90 border border-amber-500/5 shadow-inner relative`}>
              {insight.reflection}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerseOfTheDay;
