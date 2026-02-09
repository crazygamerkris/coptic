
import { COMFORTING_VERSES, FEAST_VERSES, DailyVerse } from '../data/dailyInsights';
import { fetchSynaxariumData } from './synaxariumService';

/**
 * Returns the stable daily insight for a given date.
 * Prioritizes Church feasts, otherwise cycles through comforting verses.
 */
export const getDailyInsight = async (date: Date): Promise<DailyVerse> => {
  // 1. Check for feasts
  const synaxData = await fetchSynaxariumData(date);
  if (synaxData.events && synaxData.events.length > 0) {
    // Try to match the event name to our FEAST_VERSES map
    for (const event of synaxData.events) {
      if (FEAST_VERSES[event]) {
        return FEAST_VERSES[event];
      }
    }
  }

  // 2. Fallback to stable daily rotation
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = (date.getTime() - start.getTime()) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  const index = dayOfYear % COMFORTING_VERSES.length;
  return COMFORTING_VERSES[index];
};
