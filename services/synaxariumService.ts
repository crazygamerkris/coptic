
import { CopticDayData } from '../types';
import { COPTIC_FIXED_DATA, getCopticMonthName, getCopticDay } from '../data/copticData';
import { getMoveableFeasts } from './computusService';

export const fetchSynaxariumData = async (date: Date): Promise<CopticDayData> => {
  const year = date.getUTCFullYear();
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = date.getUTCDate().toString().padStart(2, '0');
  const monthDay = `${month}-${day}`;
  const isoDate = `${year}-${month}-${day}`;

  // 1. Get Fixed Data from static JSON
  const fixedData = COPTIC_FIXED_DATA[monthDay];
  
  // 2. Generate fallback string if not in fixed database
  const copticDateStr = fixedData 
    ? fixedData.copticDate 
    : `${getCopticMonthName(date)} ${getCopticDay(date)}`;

  const finalFixedData = fixedData || {
    copticDate: copticDateStr,
    events: [],
    synaxarium: []
  };

  // 3. Get Moveable Feasts for the current year
  const moveableFeastsMap = getMoveableFeasts(year);
  const moveableEvent = moveableFeastsMap.get(isoDate);

  // 4. Merge Events
  const finalEvents = [...finalFixedData.events];
  if (moveableEvent) {
    finalEvents.push(moveableEvent);
  }

  // 5. Default reading if none found
  const finalSynaxarium = finalFixedData.synaxarium.length > 0 
    ? finalFixedData.synaxarium 
    : [{ title: "Daily Commemoration", htmlContent: "<p>On this day, the Church commemorates the cloud of witnesses and the saints who pleased God since the beginning.</p>" }];

  return {
    ...finalFixedData,
    copticDate: copticDateStr,
    events: finalEvents,
    synaxarium: finalSynaxarium
  };
};
