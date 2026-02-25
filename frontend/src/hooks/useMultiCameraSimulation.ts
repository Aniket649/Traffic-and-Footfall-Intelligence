import { useState, useEffect, useRef } from 'react';

export interface CameraData {
  id: string;
  name: string;
  count: number;
  status: 'online' | 'degraded';
  fps: number;
}

interface MultiCameraState {
  cameras: CameraData[];
  totalBandwidth: number;
  compressionRatio: number;
}

const CAMERA_NAMES = ['Main Gate', 'Shuttle Bay', 'Event Hall East', 'Event Hall West'];
const BASE_COUNTS = [45, 72, 38, 55];

export function useMultiCameraSimulation(zoneCounts?: number[]) {
  const [state, setState] = useState<MultiCameraState>({
    cameras: CAMERA_NAMES.map((name, i) => ({
      id: `cam-${i}`,
      name,
      count: BASE_COUNTS[i],
      status: 'online',
      fps: 30,
    })),
    totalBandwidth: 1.2,
    compressionRatio: 94,
  });

  const countsRef = useRef(zoneCounts || BASE_COUNTS);

  useEffect(() => {
    countsRef.current = zoneCounts || BASE_COUNTS;
  }, [zoneCounts]);

  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => ({
        cameras: prev.cameras.map((cam, i) => ({
          ...cam,
          count: Math.max(0, (countsRef.current[i] ?? BASE_COUNTS[i]) + Math.round((Math.random() - 0.5) * 6)),
          fps: Math.round(28 + Math.random() * 4),
          status: Math.random() > 0.97 ? 'degraded' : 'online',
        })),
        totalBandwidth: parseFloat((1.0 + Math.random() * 0.6).toFixed(1)),
        compressionRatio: Math.round(91 + Math.random() * 5),
      }));
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return state;
}
