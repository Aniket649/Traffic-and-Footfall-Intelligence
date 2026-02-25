import { useState, useEffect, useRef } from 'react';

export type InferenceMode = 'edge' | 'cloud';

interface EdgeAIMetrics {
  mode: InferenceMode;
  latency: number;
  fps: number;
  cpuUtil: number;
  gpuUtil: number;
  npuUtil: number;
  bandwidth: number;
  accuracy: number;
}

export function useEdgeAISimulation() {
  const [mode, setMode] = useState<InferenceMode>('edge');
  const [metrics, setMetrics] = useState<EdgeAIMetrics>({
    mode: 'edge',
    latency: 12,
    fps: 30,
    cpuUtil: 38,
    gpuUtil: 45,
    npuUtil: 72,
    bandwidth: 1.2,
    accuracy: 94.2,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      if (mode === 'edge') {
        setMetrics({
          mode: 'edge',
          latency: Math.round(10 + Math.random() * 5),
          fps: Math.round(28 + Math.random() * 4),
          cpuUtil: Math.round(35 + Math.random() * 10),
          gpuUtil: Math.round(40 + Math.random() * 15),
          npuUtil: Math.round(68 + Math.random() * 15),
          bandwidth: parseFloat((1.0 + Math.random() * 0.5).toFixed(1)),
          accuracy: parseFloat((93 + Math.random() * 2).toFixed(1)),
        });
      } else {
        setMetrics({
          mode: 'cloud',
          latency: Math.round(55 + Math.random() * 45),
          fps: Math.round(12 + Math.random() * 6),
          cpuUtil: Math.round(65 + Math.random() * 20),
          gpuUtil: Math.round(70 + Math.random() * 20),
          npuUtil: 0,
          bandwidth: parseFloat((8 + Math.random() * 4).toFixed(1)),
          accuracy: parseFloat((91 + Math.random() * 2).toFixed(1)),
        });
      }
    }, 1500);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [mode]);

  const toggleMode = () => setMode((m) => (m === 'edge' ? 'cloud' : 'edge'));

  return { metrics, mode, toggleMode };
}
