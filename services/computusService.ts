
/**
 * Calculates the date of Orthodox Easter for a given year using a lookup table for accuracy.
 * @param year The year to calculate Easter for.
 * @returns A Date object representing Orthodox Easter for that year.
 */
function getOrthodoxEaster(year: number): Date {
    // Note: A programmatic calculation for Orthodox Easter is complex and error-prone.
    // Using a lookup table for recent and upcoming years is a more reliable approach.
    const easterDates: Record<number, { month: number; day: number }> = {
        2023: { month: 4, day: 16 }, // April 16
        2024: { month: 5, day: 5 },   // May 5
        2025: { month: 4, day: 20 }, // April 20
        2026: { month: 4, day: 12 }, // April 12
        2027: { month: 5, day: 2 },   // May 2
        2028: { month: 4, day: 16 }, // April 16
        2029: { month: 4, day: 8 },   // April 8
        2030: { month: 4, day: 28 }, // April 28
    };

    const easter = easterDates[year];
    if (easter) {
        // Month is 1-based in the table, but the Date constructor is 0-based.
        return new Date(Date.UTC(year, easter.month - 1, easter.day));
    }

    // Fallback for years outside the table - this is a simple approximation and may be incorrect.
    // A robust algorithmic solution would be needed for full coverage.
    const a = year % 19;
    const b = year % 4;
    const c = year % 7;
    const d = (19 * a + 15) % 30;
    const e = (2 * b + 4 * c - d + 34) % 7;
    const month = Math.floor((d + e + 114) / 31);
    const day = ((d + e + 114) % 31) + 1;
    const easterJulian = new Date(Date.UTC(year, month - 1, day));
    easterJulian.setUTCDate(easterJulian.getUTCDate() + 13);
    return easterJulian;
}

/**
 * Returns a map of moveable feast dates for a given year.
 * The keys are 'YYYY-MM-DD' strings for easy lookup.
 * @param year The year to get feasts for.
 * @returns A Map where keys are 'YYYY-MM-DD' strings and values are the feast names.
 */
export function getMoveableFeasts(year: number): Map<string, string> {
    const feasts = new Map<string, string>();
    const easter = getOrthodoxEaster(year);

    const toKey = (d: Date) => {
        const year = d.getUTCFullYear();
        const month = (d.getUTCMonth() + 1).toString().padStart(2, '0');
        const day = d.getUTCDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    
    const addDays = (date: Date, days: number): Date => {
        const result = new Date(date);
        result.setUTCDate(date.getUTCDate() + days);
        return result;
    };

    feasts.set(toKey(easter), "Great Feast of the Resurrection (Easter)");
    feasts.set(toKey(addDays(easter, -1)), "Bright Saturday");
    feasts.set(toKey(addDays(easter, -2)), "Great Friday (Good Friday)");
    feasts.set(toKey(addDays(easter, -3)), "Covenant Thursday");
    feasts.set(toKey(addDays(easter, -7)), "Palm Sunday");
    feasts.set(toKey(addDays(easter, -8)), "Lazarus Saturday");
    feasts.set(toKey(addDays(easter, -55)), "Jonah's Fast Begins");
    feasts.set(toKey(addDays(easter, -48)), "Great Lent Begins");
    feasts.set(toKey(addDays(easter, 39)), "Ascension Feast");
    feasts.set(toKey(addDays(easter, 49)), "Pentecost Feast");

    return feasts;
}
