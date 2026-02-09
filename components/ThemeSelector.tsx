
import React from 'react';
import { useBible } from '../BibleProvider';
import { Theme, Language } from '../types';
import { THEMES } from '../constants';

const ThemeSelector: React.FC = () => {
  const { theme, setTheme, t, language } = useBible();
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  const options = [
    { 
      id: Theme.LIGHT_BLUE, 
      label: 'Light Breeze', 
      desc: 'Clean and airy, perfect for daytime study.',
      color: 'bg-white border-blue-200' 
    },
    { 
      id: Theme.DARK_BLUE, 
      label: 'Ocean Night', 
      desc: 'Gentle dark tones for comfortable low-light reading.',
      color: 'bg-slate-800 border-slate-600' 
    },
    { 
      id: Theme.BLACK_GOLD, 
      label: 'Sacred Gold', 
      desc: 'A premium liturgical feel with rich amber accents.',
      color: 'bg-neutral-950 border-amber-600' 
    },
    { 
      id: Theme.PARCHMENT, 
      label: 'Ancient Vellum', 
      desc: 'Warm, historic manuscript aesthetic.',
      color: 'bg-[#f4ead5] border-[#d4c5a0]' 
    },
    { 
      id: Theme.MONASTERY, 
      label: 'Desert Stone', 
      desc: 'Minimalist and grounded limestone palette.',
      color: 'bg-stone-200 border-stone-400' 
    },
    { 
      id: Theme.CRIMSON, 
      label: 'Royal Liturgy', 
      desc: 'Deep festive crimson and gold highlights.',
      color: 'bg-red-950 border-red-800' 
    },
    { 
      id: Theme.MIDNIGHT, 
      label: 'Midnight Vigil', 
      desc: 'Absolute black for OLED screens and focus.',
      color: 'bg-black border-zinc-700' 
    },
  ];

  return (
    <div className={`p-6 md:p-12 max-w-5xl mx-auto w-full space-y-10 ${isRtl ? 'rtl font-arabic' : 'ltr'}`}>
      <div className="text-center space-y-2">
        <h2 className={`text-4xl font-bold ${styles.text}`}>{t('themes')}</h2>
        <p className={`${styles.muted} tracking-wide opacity-60 uppercase text-[10px] font-bold`}>Customize Your Spiritual Workspace</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {options.map(opt => {
          const isActive = theme === opt.id;
          const optStyles = THEMES[opt.id];
          
          return (
            <button
              key={opt.id}
              onClick={() => setTheme(opt.id)}
              className={`flex flex-col text-left p-6 rounded-[2rem] border-2 transition-all duration-300 group hover:shadow-xl ${isActive ? `border-${styles.primary} ${styles.accent} scale-[1.02]` : `border-transparent hover:bg-black/5`}`}
            >
              {/* Theme Preview Card */}
              <div className={`w-full aspect-video rounded-2xl border-2 mb-4 overflow-hidden ${opt.color} shadow-sm group-hover:scale-95 transition-transform flex flex-col`}>
                <div className={`h-4 w-full border-b opacity-50 ${optStyles.border} ${optStyles.secondary}`} />
                <div className="p-4 space-y-2">
                  <div className={`h-1.5 w-3/4 rounded-full opacity-30 ${optStyles.text} bg-current`} />
                  <div className={`h-1.5 w-1/2 rounded-full opacity-20 ${optStyles.text} bg-current`} />
                  <div className={`h-1.5 w-2/3 rounded-full opacity-20 ${optStyles.text} bg-current`} />
                </div>
              </div>
              
              <div className="px-2">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-lg font-bold ${styles.text}`}>
                    {opt.label}
                  </span>
                  {isActive && <span className={`text-${styles.primary} text-xl animate-in zoom-in`}>✓</span>}
                </div>
                <p className={`${styles.muted} text-xs opacity-70 leading-relaxed`}>
                  {opt.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ThemeSelector;
