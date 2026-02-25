import { useEffect, useRef, useState } from 'react';
import type { ZoneData } from '../backend';

type ZoneHistoryMap = Record<string, number[]>;

const HISTORY_LENGTH = 25;

export function useZoneHistory(zones: ZoneData[]) {
  const [history, setHistory] = useState<ZoneHistoryMap>({});
  const prevRef = useRef<ZoneHistoryMap>({});

  useEffect(() => {
    if (!zones || zones.length === 0) return;

    setHistory((prev) => {
      const next: ZoneHistoryMap = { ...prev };
      zones.forEach((zone) => {
        const existing = next[zone.id] || [];
        const count = Number(zone.peopleCount);
        const updated = [...existing, count].slice(-HISTORY_LENGTH);
        next[zone.id] = updated;
      });
      prevRef.current = next;
      return next;
    });
  }, [zones]);

  return history;
}
