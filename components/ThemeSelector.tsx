
import React from 'react';
import { useBible } from '../BibleProvider';
import { Theme } from '../types';

const ThemeSelector: React.FC = () => {
  const { theme, setTheme, t } = useBible();

  const options = [
    { id: Theme.LIGHT_BLUE, label: 'Light', color: 'bg-white border-blue-200' },
    { id: Theme.DARK_BLUE, label: 'Dark', color: 'bg-slate-800 border-slate-600' },
    { id: Theme.BLACK_GOLD, label: 'Gold', color: 'bg-neutral-950 border-amber-600' },
    { id: Theme.PARCHMENT, label: 'Parchment', color: 'bg-[#f4ead5] border-[#d4c5a0]' },
    { id: Theme.MONASTERY, label: 'Monastery', color: 'bg-stone-200 border-stone-400' },
    { id: Theme.CRIMSON, label: 'Liturgy', color: 'bg-red-950 border-red-800' },
    { id: Theme.MIDNIGHT, label: 'Midnight', color: 'bg-black border-zinc-700' },
  ];

  return (
    <div className="flex flex-col gap-3">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{t('theme')}</label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {options.map(opt => {
          const isActive = theme === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setTheme(opt.id)}
              className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all group ${isActive ? 'border-blue-500 scale-105 shadow-md bg-black/5' : 'border-transparent hover:bg-black/5'}`}
            >
              <div className={`w-full aspect-[2/1] rounded-lg border ${opt.color} shadow-inner transition-transform group-hover:scale-95`} />
              <span className={`text-[10px] font-bold ${isActive ? 'text-blue-500' : 'opacity-60'}`}>
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ThemeSelector;
