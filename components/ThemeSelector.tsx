
import React from 'react';
import { useBible } from '../BibleProvider';
import { Theme } from '../types';

const ThemeSelector: React.FC = () => {
  const { theme, setTheme, t } = useBible();

  const options = [
    { id: Theme.LIGHT_BLUE, label: 'Light', color: 'bg-white border-blue-200' },
    { id: Theme.DARK_BLUE, label: 'Dark', color: 'bg-slate-800 border-slate-600' },
    { id: Theme.BLACK_GOLD, label: 'Gold', color: 'bg-neutral-950 border-amber-600' },
  ];

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t('theme')}</label>
      <div className="flex gap-3">
        {options.map(opt => (
          <button
            key={opt.id}
            onClick={() => setTheme(opt.id)}
            className={`flex-1 p-3 rounded-xl border-2 transition-all ${opt.color} ${theme === opt.id ? 'ring-2 ring-blue-500 scale-105' : 'opacity-60 hover:opacity-100'}`}
          >
            <span className={`text-[10px] font-bold ${opt.id === Theme.LIGHT_BLUE ? 'text-slate-900' : 'text-slate-100'}`}>
              {opt.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;
