
import React, { useState } from 'react';
import { BibleProvider, useBible } from './BibleProvider';
import Sidebar from './components/Sidebar';
import BibleReader from './components/BibleReader';
import Bookmarks from './components/Bookmarks';
import Synaxarium from './components/Synaxarium';
import VerseOfTheDay from './components/VerseOfTheDay';
import ThemeSelector from './components/ThemeSelector';
import { THEMES } from './constants';
import { Language } from './types';

const AppContent: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<'reader' | 'bookmarks' | 'synaxarium' | 'insights'>('reader');
  const { theme, language } = useBible();
  const styles = THEMES[theme];
  const isRtl = language === Language.ARABIC;

  const renderView = () => {
    switch(activeView) {
      case 'reader': return <BibleReader />;
      case 'bookmarks': return <Bookmarks />;
      case 'synaxarium': return <Synaxarium />;
      case 'insights': return <VerseOfTheDay />;
      default: return <BibleReader />;
    }
  };

  return (
    <div 
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`flex min-h-screen ${styles.bg} transition-colors duration-300 ${isRtl ? 'font-arabic' : ''}`}
    >
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        activeView={activeView}
        setActiveView={setActiveView}
      />
      
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Mobile Header */}
        <header className={`md:hidden p-4 border-b flex items-center justify-between ${styles.secondary} ${styles.border}`}>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className={`p-2 rounded-lg ${styles.text}`}
          >
            ☰
          </button>
          <span className={`font-coptic font-bold ${styles.text}`}>Coptic Bible</span>
          <div className="w-8" />
        </header>

        {/* Dynamic View Content */}
        <div className="flex-1 overflow-y-auto">
          {renderView()}
        </div>

        {/* Global Settings Trigger (Only if not in Reader View or as a quick settings overlay) */}
        {activeView !== 'reader' && (
          <div className="max-w-4xl mx-auto w-full p-6 mt-12 mb-12 border-t opacity-50">
            <ThemeSelector />
          </div>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BibleProvider>
      <AppContent />
    </BibleProvider>
  );
};

export default App;
