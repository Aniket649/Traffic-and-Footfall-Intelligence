import { useState, useEffect, useRef } from 'react';

export type ScenarioLevel = 'normal' | 'surge' | 'alert';

interface DemoModeState {
  active: boolean;
  scenarioLevel: ScenarioLevel;
  scenarioProgress: number; // 0-100
}

export function useDemoMode() {
  const [state, setState] = useState<DemoModeState>({
    active: false,
    scenarioLevel: 'normal',
    scenarioProgress: 0,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    if (!state.active) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      progressRef.current = 0;
      setState((s) => ({ ...s, scenarioLevel: 'normal', scenarioProgress: 0 }));
      return;
    }

    intervalRef.current = setInterval(() => {
      progressRef.current = (progressRef.current + 2) % 101;
      const p = progressRef.current;
      let level: ScenarioLevel = 'normal';
      if (p > 33 && p <= 66) level = 'surge';
      else if (p > 66) level = 'alert';

      setState((s) => ({ ...s, scenarioLevel: level, scenarioProgress: p }));
    }, 500);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.active]);

  const toggle = () => setState((s) => ({ ...s, active: !s.active }));

  return { ...state, toggle };
}
