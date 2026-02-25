import { useState, useEffect, useRef } from 'react';

export interface BoundingBox {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  confidence: number;
}

interface DetectionState {
  boxes: BoundingBox[];
  peopleCount: number;
  latency: number;
  fps: number;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function useSimulatedDetection(baseCount: number = 8, active: boolean = true) {
  const [state, setState] = useState<DetectionState>({
    boxes: [],
    peopleCount: baseCount,
    latency: 12,
    fps: 30,
  });

  const boxesRef = useRef<BoundingBox[]>([]);
  const frameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const fpsCountRef = useRef<number>(0);
  const fpsTimerRef = useRef<number>(0);

  useEffect(() => {
    // Initialize boxes
    const count = Math.max(2, Math.min(baseCount, 15));
    const initial: BoundingBox[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 40 + Math.random() * 480,
      y: 30 + Math.random() * 280,
      width: 28 + Math.random() * 20,
      height: 50 + Math.random() * 30,
      label: `P${i + 1}`,
      confidence: 0.82 + Math.random() * 0.16,
    }));
    boxesRef.current = initial;
  }, [baseCount]);

  useEffect(() => {
    if (!active) return;

    let animId: number;

    const animate = (timestamp: number) => {
      const delta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      fpsCountRef.current++;
      if (timestamp - fpsTimerRef.current >= 1000) {
        fpsTimerRef.current = timestamp;
        fpsCountRef.current = 0;
      }

      if (delta > 80) {
        // Update box positions with slight drift
        boxesRef.current = boxesRef.current.map((box) => ({
          ...box,
          x: clamp(box.x + (Math.random() - 0.5) * 3, 10, 570 - box.width),
          y: clamp(box.y + (Math.random() - 0.5) * 2, 10, 330 - box.height),
          confidence: clamp(box.confidence + (Math.random() - 0.5) * 0.02, 0.75, 0.99),
        }));

        const newLatency = Math.round(10 + Math.random() * 8);
        setState({
          boxes: [...boxesRef.current],
          peopleCount: boxesRef.current.length,
          latency: newLatency,
          fps: 28 + Math.round(Math.random() * 4),
        });
      }

      frameRef.current++;
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [active]);

  return state;
}
