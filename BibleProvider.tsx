
import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { Language, Theme, Bookmark, Highlight, Verse, UserProfile } from './types';
import { translations } from './translations';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { doc, getDoc, setDoc, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

interface BibleContextType {
  language: Language;
  setLanguage: (l: Language) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  selectedBook: string;
  setSelectedBook: (b: string) => void;
  selectedChapter: number;
  setSelectedChapter: (c: number) => void;
  bookmarks: Bookmark[];
  toggleBookmark: (v: Verse) => void;
  highlights: Highlight[];
  toggleHighlight: (vId: string, color: string) => void;
  completedChapters: string[];
  toggleChapterComplete: (id: string) => void;
  t: (key: string) => string;
  user: User | null;
  loading: boolean;
  syncing: boolean;
}

const BibleContext = createContext<BibleContextType | undefined>(undefined);

export const BibleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const hasInitialLoaded = useRef(false);
  
  const [language, setLanguage] = useState<Language>(
    (localStorage.getItem('bible-lang') as Language) || Language.ENGLISH
  );
  const [theme, setTheme] = useState<Theme>(
    (localStorage.getItem('bible-theme') as Theme) || Theme.LIGHT_BLUE
  );
  
  const [selectedBook, setSelectedBook] = useState(localStorage.getItem('last-book') || 'GEN');
  const [selectedChapter, setSelectedChapter] = useState(parseInt(localStorage.getItem('last-chapter') || '1'));
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    const saved = localStorage.getItem('bible-bookmarks');
    return saved ? JSON.parse(saved) : [];
  });
  const [highlights, setHighlights] = useState<Highlight[]>(() => {
    const saved = localStorage.getItem('bible-highlights');
    return saved ? JSON.parse(saved) : [];
  });
  const [completedChapters, setCompletedChapters] = useState<string[]>(() => {
    const saved = localStorage.getItem('bible-progress');
    return saved ? JSON.parse(saved) : [];
  });

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      // Reset load flag on auth change
      hasInitialLoaded.current = false;
    });
    return unsubscribe;
  }, []);

  // Sync from Cloud on Login
  useEffect(() => {
    if (!user) {
      setSyncing(false);
      hasInitialLoaded.current = true; // No user, so local is the truth
      return;
    }
    
    setSyncing(true);
    const userRef = doc(db, 'users', user.uid);
    
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        
        // Only update local state from cloud on the very first snapshot 
        // to avoid overwriting user's active reading session later.
        if (!hasInitialLoaded.current) {
          if (data.selectedBook) setSelectedBook(data.selectedBook);
          if (data.selectedChapter) setSelectedChapter(data.selectedChapter);
          if (data.completedChapters) setCompletedChapters(data.completedChapters);
        }
      } else {
        // Initial setup for new cloud user
        setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          selectedBook,
          selectedChapter,
          completedChapters,
          lastSync: Date.now()
        }, { merge: true });
      }
      hasInitialLoaded.current = true;
      setSyncing(false);
    }, (error) => {
      console.error("Firestore Snapshot error:", error);
      hasInitialLoaded.current = true;
      setSyncing(false);
    });

    return unsubscribe;
  }, [user]);

  // Push Local State to Cloud and LocalStorage whenever it changes
  useEffect(() => {
    // Only save if we have finished the initial data pull from cloud
    if (!hasInitialLoaded.current) return;

    const syncToCloudAndLocal = async () => {
      // Always update LocalStorage
      localStorage.setItem('bible-lang', language);
      localStorage.setItem('bible-theme', theme);
      localStorage.setItem('last-book', selectedBook);
      localStorage.setItem('last-chapter', selectedChapter.toString());
      localStorage.setItem('bible-progress', JSON.stringify(completedChapters));
      localStorage.setItem('bible-bookmarks', JSON.stringify(bookmarks));
      localStorage.setItem('bible-highlights', JSON.stringify(highlights));

      // Update cloud if logged in
      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          await setDoc(userRef, { 
            selectedBook, 
            selectedChapter, 
            completedChapters,
            lastSync: Date.now() 
          }, { merge: true });
        } catch (e) {
          console.error("Cloud synchronization failed", e);
        }
      }
    };

    syncToCloudAndLocal();
  }, [selectedBook, selectedChapter, completedChapters, bookmarks, highlights, user, language, theme]);

  const toggleBookmark = (verse: Verse) => {
    const id = `${verse.book_id}-${verse.chapter}-${verse.verse}`;
    setBookmarks(prev => {
      const exists = prev.find(b => b.id === id);
      const next = exists ? prev.filter(b => b.id !== id) : [...prev, { id, verse, createdAt: Date.now() }];
      return next;
    });
  };

  const toggleHighlight = (vId: string, color: string) => {
    setHighlights(prev => {
      const exists = prev.find(h => h.id === vId);
      return exists ? prev.filter(h => h.id !== vId) : [...prev, { id: vId, color }];
    });
  };

  const toggleChapterComplete = (id: string) => {
    setCompletedChapters(prev => 
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  const t = (key: string) => {
    return (translations[language] as any)[key] || key;
  };

  return (
    <BibleContext.Provider value={{
      language, setLanguage,
      theme, setTheme,
      selectedBook, setSelectedBook,
      selectedChapter, setSelectedChapter,
      bookmarks, toggleBookmark,
      highlights, toggleHighlight,
      completedChapters, toggleChapterComplete,
      t, user, loading, syncing
    }}>
      {children}
    </BibleContext.Provider>
  );
};

export const useBible = () => {
  const context = useContext(BibleContext);
  if (!context) throw new Error('useBible must be used within BibleProvider');
  return context;
};
