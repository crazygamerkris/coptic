
export enum Language {
  ENGLISH = 'en',
  ARABIC = 'ar'
}

export enum Theme {
  LIGHT_BLUE = 'light-blue',
  DARK_BLUE = 'dark-blue',
  BLACK_GOLD = 'black-gold',
  PARCHMENT = 'parchment',
  MONASTERY = 'monastery',
  CRIMSON = 'crimson',
  MIDNIGHT = 'midnight'
}

export interface UserProfile {
  uid: string;
  email: string | null;
  selectedBook: string;
  selectedChapter: number;
  completedChapters: string[];
  lastSync: number;
}

export interface Verse {
  book_id: string;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface Bookmark {
  id: string;
  verse: Verse;
  createdAt: number;
}

export interface Highlight {
  id: string; // book-chapter-verse
  color: string;
}

export interface BibleBook {
  id: string;
  nameEn: string;
  nameAr: string;
  chapters: number;
}

export interface SynaxariumStory {
  title: string;
  htmlContent: string;
}

export interface CopticDayData {
  copticDate: string;
  events: string[];
  synaxarium: SynaxariumStory[];
}
