
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, Theme, Bookmark, Highlight, Verse } from './types';
import { translations } from './translations';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  collection,
  query,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

interface BibleContextType {
  user: User | null;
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
  loading: boolean;
  syncLocalToCloud: (uid: string) => Promise<void>;
}

const BibleContext = createContext<BibleContextType | undefined>(undefined);

export const BibleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  
  const [language, setLanguage] = useState<Language>(
    (localStorage.getItem('bible-lang') as Language) || Language.ENGLISH
  );
  const [theme, setTheme] = useState<Theme>(
    (localStorage.getItem('bible-theme') as Theme) || Theme.LIGHT_BLUE
  );
  
  const [selectedBook, setSelectedBook] = useState(localStorage.getItem('last-book') || 'GEN');
  const [selectedChapter, setSelectedChapter] = useState(parseInt(localStorage.getItem('last-chapter') || '1'));
  
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [completedChapters, setCompletedChapters] = useState<string[]>([]);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Real-time Firestore Sync with Error Handling
  useEffect(() => {
    if (!user) {
      // Guest Mode: Local only
      const localProg = localStorage.getItem('bible-progress');
      const localBook = localStorage.getItem('bible-bookmarks');
      const localHigh = localStorage.getItem('bible-highlights');
      if (localProg) setCompletedChapters(JSON.parse(localProg));
      if (localBook) setBookmarks(JSON.parse(localBook));
      if (localHigh) setHighlights(JSON.parse(localHigh));
      return;
    }

    if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;

    const errorHandler = (err: any) => {
      if (err.code === 'permission-denied') {
        console.warn("Firestore access pending. Sync will resume once rules propagate.");
      } else {
        console.error("Firestore Snapshot Error:", err);
      }
    };

    // 1. Progress Sync
    const progressRef = collection(db, 'users', user.uid, 'readingProgress');
    const unsubProgress = onSnapshot(query(progressRef), (snapshot) => {
      setCompletedChapters(snapshot.docs.map(doc => doc.id));
    }, errorHandler);

    // 2. Bookmarks Sync
    const bookmarksRef = collection(db, 'users', user.uid, 'bookmarks');
    const unsubBookmarks = onSnapshot(query(bookmarksRef), (snapshot) => {
      setBookmarks(snapshot.docs.map(doc => doc.data() as Bookmark));
    }, errorHandler);

    // 3. Profile Preferences Sync
    const userDocRef = doc(db, 'users', user.uid);
    const unsubProfile = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.language) setLanguage(data.language);
        if (data.theme) setTheme(data.theme);
      }
    }, errorHandler);

    return () => {
      unsubProgress();
      unsubBookmarks();
      unsubProfile();
    };
  }, [user]);

  // Sync Preferences to Cloud/Local
  useEffect(() => {
    localStorage.setItem('bible-lang', language);
    localStorage.setItem('bible-theme', theme);
    localStorage.setItem('last-book', selectedBook);
    localStorage.setItem('last-chapter', selectedChapter.toString());
    
    if (user && auth.currentUser?.uid === user.uid) {
      setDoc(doc(db, 'users', user.uid), { 
        language, theme, lastBook: selectedBook, lastChapter: selectedChapter, updatedAt: Date.now()
      }, { merge: true }).catch(() => {});
    }
  }, [language, theme, selectedBook, selectedChapter, user]);

  const syncLocalToCloud = async (uid: string) => {
    const localProg = localStorage.getItem('bible-progress');
    const localBook = localStorage.getItem('bible-bookmarks');
    
    const batch = writeBatch(db);
    
    if (localProg) {
      const prog = JSON.parse(localProg) as string[];
      prog.forEach(id => {
        batch.set(doc(db, 'users', uid, 'readingProgress', id), { completed: true, migrated: true, timestamp: Date.now() });
      });
    }
    
    if (localBook) {
      const bMarks = JSON.parse(localBook) as Bookmark[];
      bMarks.forEach(b => {
        batch.set(doc(db, 'users', uid, 'bookmarks', b.id), b);
      });
    }

    await batch.commit();
    localStorage.removeItem('bible-progress');
    localStorage.removeItem('bible-bookmarks');
  };

  const toggleBookmark = async (verse: Verse) => {
    const id = `${verse.book_id}-${verse.chapter}-${verse.verse}`;
    const isBookmarked = bookmarks.some(b => b.id === id);

    if (user) {
      const bRef = doc(db, 'users', user.uid, 'bookmarks', id);
      try {
        if (isBookmarked) await deleteDoc(bRef);
        else await setDoc(bRef, { id, verse, createdAt: Date.now() });
      } catch (e) { console.error("Bookmark sync failed:", e); }
    } else {
      const newBookmarks = isBookmarked ? bookmarks.filter(b => b.id !== id) : [...bookmarks, { id, verse, createdAt: Date.now() }];
      setBookmarks(newBookmarks);
      localStorage.setItem('bible-bookmarks', JSON.stringify(newBookmarks));
    }
  };

  const toggleHighlight = (vId: string, color: string) => {
    setHighlights(prev => {
      const exists = prev.find(h => h.id === vId);
      const updated = exists ? prev.filter(h => h.id !== vId) : [...prev, { id: vId, color }];
      localStorage.setItem('bible-highlights', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleChapterComplete = async (chapterId: string) => {
    const isFinished = completedChapters.includes(chapterId);

    if (user) {
      const docRef = doc(db, 'users', user.uid, 'readingProgress', chapterId);
      try {
        if (isFinished) await deleteDoc(docRef);
        else await setDoc(docRef, { completed: true, timestamp: Date.now() });
      } catch (e) { console.error("Progress sync failed:", e); }
    } else {
      const updated = isFinished ? completedChapters.filter(id => id !== chapterId) : [...completedChapters, chapterId];
      setCompletedChapters(updated);
      localStorage.setItem('bible-progress', JSON.stringify(updated));
    }
  };

  const t = (key: string) => {
    return (translations[language] as any)[key] || key;
  };

  return (
    <BibleContext.Provider value={{
      user, language, setLanguage,
      theme, setTheme,
      selectedBook, setSelectedBook,
      selectedChapter, setSelectedChapter,
      bookmarks, toggleBookmark,
      highlights, toggleHighlight,
      completedChapters, toggleChapterComplete,
      t, loading, syncLocalToCloud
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
