
import React, { useState, useEffect } from 'react';
import { useBible } from '../BibleProvider';
import { Language, CopticDayData } from '../types';
import { THEMES } from '../constants';
import { fetchSynaxariumData } from '../services/synaxariumService';

const Synaxarium: React.FC = () => {
  const { language, theme, t } = useBible();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewDate, setViewDate] = useState<Date>(new Date());
  const [data, setData] = useState<CopticDayData | null>(null);
  const [loading, setLoading] = useState(true);
  
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const result = await fetchSynaxariumData(selectedDate);
      setData(result);
      setLoading(false);
    };
    loadData();
  }, [selectedDate]);

  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const renderCalendar = () => {
    const month = viewDate.getMonth();
    const year = viewDate.getFullYear();
    const totalDays = daysInMonth(month, year);
    const startDay = firstDayOfMonth(month, year);
    const days = [];

    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-9 w-9" />);
    }

    for (let d = 1; d <= totalDays; d++) {
      const isSelected = 
        selectedDate.getDate() === d && 
        selectedDate.getMonth() === month && 
        selectedDate.getFullYear() === year;

      days.push(
        <button
          key={d}
          onClick={() => setSelectedDate(new Date(year, month, d))}
          className={`h-9 w-9 flex items-center justify-center rounded-full text-sm transition-all duration-200 ${
            isSelected 
              ? 'bg-amber-500 text-neutral-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.4)] scale-110' 
              : `hover:bg-amber-500/20 ${styles.text}`
          }`}
        >
          {d}
        </button>
      );
    }

    return days;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className={`p-6 md:p-10 max-w-7xl mx-auto w-full min-h-screen ${isRtl ? 'rtl font-arabic' : 'ltr font-coptic'}`}>
      
      {/* Top Header Section */}
      <div className={`p-8 mb-10 rounded-sm border ${styles.border} ${styles.secondary} bg-opacity-50`}>
        <div className="flex items-center gap-4 mb-3">
          <span className="text-3xl text-amber-500">🗓️</span>
          <h2 className="text-4xl font-bold text-amber-50 tracking-tight">Synaxarium & Calendar</h2>
        </div>
        <p className={`text-lg opacity-80 ${styles.text}`}>
          Select a date to read about the lives of the saints and see Church feasts.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Main Content Area: Synaxarium Details */}
        <div className={`flex-1 p-10 rounded-sm border ${styles.border} ${styles.secondary} shadow-lg min-h-[600px]`}>
          {loading ? (
            <div className="animate-pulse space-y-6">
              <div className="h-10 bg-neutral-800 w-3/4 rounded"></div>
              <div className="h-6 bg-neutral-800 w-1/4 rounded"></div>
              <div className="h-10 bg-neutral-800 w-1/2 rounded-full mt-6"></div>
              <div className="h-4 bg-neutral-800 w-full rounded mt-10"></div>
              <div className="h-32 bg-neutral-800 w-full rounded"></div>
            </div>
          ) : (
            <div className={isRtl ? 'rtl' : 'ltr'}>
              {/* Gregorian Date Header */}
              <h3 className="text-4xl font-bold text-amber-50 mb-1">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              
              {/* Coptic Date */}
              <p className="text-amber-500 font-bold text-2xl mb-8">
                {data?.copticDate}
              </p>

              {/* Moveable Feasts & Celebrations Badges */}
              {data?.events && data.events.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-10">
                  {data.events.map((event, idx) => (
                    <div 
                      key={idx} 
                      className="bg-amber-500 text-neutral-950 px-5 py-2 rounded-full font-bold text-sm shadow-lg tracking-wide uppercase"
                    >
                      {event}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-12">
                {/* Readings Section Header */}
                <p className={`${styles.muted} text-sm font-medium uppercase tracking-[0.25em] opacity-80 border-b ${styles.border} pb-4`}>
                  Readings from the Synaxarium
                </p>
                
                {/* Synaxarium Stories */}
                {data?.synaxarium.map((reading, i) => (
                  <div key={i} className="space-y-6 animate-in fade-in duration-500">
                    <h4 className="text-3xl font-bold text-amber-500 tracking-tight">
                      {reading.title}
                    </h4>
                    <div 
                      className={`text-lg leading-[1.8] ${styles.text} space-y-6 opacity-90 font-sans tracking-normal`}
                      dangerouslySetInnerHTML={{ __html: reading.htmlContent }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Interactive Calendar Panel */}
        <div className={`w-full lg:w-96 p-8 rounded-sm border ${styles.border} ${styles.secondary} shadow-xl sticky top-8`}>
          <div className="flex items-center justify-between mb-8">
            <button 
              onClick={handlePrevMonth} 
              className="w-10 h-10 flex items-center justify-center hover:bg-amber-500/10 rounded-md transition text-amber-500 border border-amber-500/20"
              aria-label="Previous Month"
            >
              <span className="text-2xl leading-none">‹</span>
            </button>
            <span className="text-sm font-bold text-amber-50 uppercase tracking-[0.2em]">
              {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>
            <button 
              onClick={handleNextMonth} 
              className="w-10 h-10 flex items-center justify-center hover:bg-amber-500/10 rounded-md transition text-amber-500 border border-amber-500/20"
              aria-label="Next Month"
            >
              <span className="text-2xl leading-none">›</span>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-4 text-center mb-6">
            {dayNames.map(d => (
              <span key={d} className={`text-xs font-bold uppercase tracking-wider ${styles.muted}`}>
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2 text-center place-items-center">
            {renderCalendar()}
          </div>
          
          <button 
            onClick={() => {
              const now = new Date();
              setSelectedDate(now);
              setViewDate(now);
            }}
            className={`mt-8 w-full py-3 text-xs font-bold uppercase tracking-[0.2em] border ${styles.border} ${styles.text} hover:bg-amber-500 hover:text-neutral-950 transition-all rounded-sm`}
          >
            Today
          </button>
        </div>

      </div>
    </div>
  );
};

export default Synaxarium;
