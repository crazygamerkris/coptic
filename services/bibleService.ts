
import { Language, Verse } from '../types';
import { BIBLE_BOOKS } from '../constants';

/**
 * Service to fetch Bible verses from external APIs.
 * English: bible-api.com (World English Bible)
 * Arabic: bolls.life (Smith-Van Dyck / SVD)
 */

export const fetchChapter = async (bookId: string, chapter: number, lang: Language): Promise<Verse[]> => {
  const book = BIBLE_BOOKS.find(b => b.id === bookId);
  
  if (lang === Language.ENGLISH) {
    try {
      // Using full book name is often more reliable than abbreviations for bible-api.com
      const searchName = book ? book.nameEn : bookId;
      const response = await fetch(`https://bible-api.com/${encodeURIComponent(searchName)}+${chapter}`);
      
      if (!response.ok) throw new Error(`English API error: ${response.status}`);
      
      const data = await response.json();
      return data.verses.map((v: any) => ({
        book_id: bookId,
        book_name: book ? book.nameEn : (data.reference ? data.reference.split(' ')[0] : bookId),
        chapter: chapter,
        verse: v.verse,
        text: v.text.trim()
      }));
    } catch (err) {
      console.error("Error fetching English Bible:", err);
      
      // Local fallback for common English verses to ensure app doesn't feel broken
      if (bookId === 'GEN' && chapter === 1) {
        return [
          { book_id: 'GEN', book_name: 'Genesis', chapter: 1, verse: 1, text: "In the beginning God created the heavens and the earth." },
          { book_id: 'GEN', book_name: 'Genesis', chapter: 1, verse: 2, text: "The earth was formless and empty. Darkness was on the surface of the deep and God's Spirit was hovering over the surface of the waters." },
          { book_id: 'GEN', book_name: 'Genesis', chapter: 1, verse: 3, text: "God said, \"Let there be light,\" and there was light." }
        ];
      }
      
      // If we have nothing, return empty and let the UI handle the error state
      return [];
    }
  } else {
    // For Arabic, we use bolls.life API with the SVD (Smith-Van Dyck) translation.
    const bollsId = book ? book.bollsId : 1;

    try {
      // SVD is the correct slug for Van Dyke on Bolls.life
      const response = await fetch(`https://bolls.life/get-chapter/SVD/${bollsId}/${chapter}/`);
      
      if (!response.ok) {
        // Try fallback translation if SVD fails (some APIs use ARVD)
        const altResponse = await fetch(`https://bolls.life/get-chapter/ARVD/${bollsId}/${chapter}/`);
        if (!altResponse.ok) throw new Error("Arabic Bible API failed");
        const altData = await altResponse.json();
        return altData.map((v: any) => ({
          book_id: bookId,
          book_name: book ? book.nameAr : bookId,
          chapter: chapter,
          verse: v.verse || v.pk,
          text: v.text.trim()
        }));
      }

      const data = await response.json();
      return data.map((v: any) => ({
        book_id: bookId,
        book_name: book ? book.nameAr : bookId,
        chapter: chapter,
        verse: v.verse || v.pk,
        text: v.text.trim()
      }));
    } catch (err) {
      console.warn("Arabic API failed. Using embedded sample for demo.", err);
      // Return a slightly better fallback for common books
      if (bookId === 'GEN' && chapter === 1) {
        return [
          { book_id: 'GEN', book_name: 'تكوين', chapter: 1, verse: 1, text: "فِي الْبَدْءِ خَلَقَ اللهُ السَّمَاوَاتِ وَالأَرْضَ." },
          { book_id: 'GEN', book_name: 'تكوين', chapter: 1, verse: 2, text: "وَكَانَتِ الأَرْضُ خَرِبَةً وَخَالِيَةً، وَعَلَى وَجْهِ الْغَمْرِ ظُلْمَةٌ، وَرُوحُ اللهِ يَرِفُّ عَلَى وَجْهِ الْمِيَاهِ." },
          { book_id: 'GEN', book_name: 'تكوين', chapter: 1, verse: 3, text: "وَقَالَ اللهُ: «لِيَكُنْ نُورٌ»، فَكَانَ نُورٌ." }
        ];
      }
      return [];
    }
  }
};

export const getRandomVerse = async (lang: Language): Promise<Verse> => {
  const books = ['GEN', 'PSA', 'MAT', 'JHN', 'ROM'];
  const bookId = books[Math.floor(Math.random() * books.length)];
  const verses = await fetchChapter(bookId, 1, lang);
  
  if (verses.length > 0) {
    return verses[Math.floor(Math.random() * verses.length)];
  }

  return {
    book_id: 'JHN',
    book_name: lang === Language.ENGLISH ? 'John' : 'يوحنا',
    chapter: 3,
    verse: 16,
    text: lang === Language.ENGLISH 
      ? "For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life."
      : "لأَنَّهُ هكَذَا أَحَبَّ اللهُ الْعَالَمَ حَتَّى بَذَلَ ابْنَهُ الْوَحِيدَ، لِكَيْ لاَ يَهْلِكَ كُلُّ مَنْ يُؤْمِنُ بِهِ، بَلْ تَكُونُ لَهُ الْحَيَاةُ الأَبَدِيَّةُ."
  };
};
