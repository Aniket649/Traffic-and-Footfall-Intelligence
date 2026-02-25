import React, { useRef, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

interface CameraTileProps {
  name: string;
  count: number;
  fps: number;
  status: 'online' | 'degraded';
  index: number;
}

const TILE_COLORS = [
  { bg: '#0a1020', accent: '#00ced1' },
  { bg: '#0a1520', accent: '#f59e0b' },
  { bg: '#0a1018', accent: '#22c55e' },
  { bg: '#120a18', accent: '#a78bfa' },
];

export function CameraTile({ name, count, fps, status, index }: CameraTileProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const animRef = useRef<number>(0);

  const colors = TILE_COLORS[index % TILE_COLORS.length];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const draw = () => {
      frameRef.current++;
      const t = frameRef.current;

      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = `${colors.accent}18`;
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 20) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Simulated people blobs
      const blobCount = Math.max(1, Math.min(count, 8));
      for (let i = 0; i < blobCount; i++) {
        const bx = 15 + ((i * 37 + t * 0.3) % (W - 30));
        const by = 20 + ((i * 23 + t * 0.2) % (H - 40));
        ctx.fillStyle = `${colors.accent}40`;
        ctx.beginPath();
        ctx.ellipse(bx, by, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Scan line
      const scanY = (t * 1.5) % H;
      const grad = ctx.createLinearGradient(0, scanY - 8, 0, scanY + 8);
      grad.addColorStop(0, `${colors.accent}00`);
      grad.addColorStop(0.5, `${colors.accent}20`);
      grad.addColorStop(1, `${colors.accent}00`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 8, W, 16);

      // Corner brackets
      ctx.strokeStyle = `${colors.accent}60`;
      ctx.lineWidth = 1.5;
      const cs = 8;
      ctx.beginPath(); ctx.moveTo(0, cs); ctx.lineTo(0, 0); ctx.lineTo(cs, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - cs, 0); ctx.lineTo(W, 0); ctx.lineTo(W, cs); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, H - cs); ctx.lineTo(0, H); ctx.lineTo(cs, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - cs, H); ctx.lineTo(W, H); ctx.lineTo(W, H - cs); ctx.stroke();

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [count, colors]);

  return (
    <div className="relative rounded border border-panel-border overflow-hidden bg-[oklch(0.1_0.01_240)]">
      <canvas ref={canvasRef} width={200} height={130} className="w-full" />
      {/* Overlay info */}
      <div className="absolute top-1 left-1 right-1 flex items-center justify-between">
        <span className="text-[9px] font-mono font-bold text-white bg-black/60 px-1.5 py-0.5 rounded">
          {name}
        </span>
        {status === 'online' ? (
          <Wifi className="w-2.5 h-2.5 text-neon-green" />
        ) : (
          <WifiOff className="w-2.5 h-2.5 text-neon-red animate-pulse-alert" />
        )}
      </div>
      <div className="absolute bottom-1 left-1 right-1 flex items-center justify-between">
        <span className="text-[9px] font-mono text-white bg-black/60 px-1 py-0.5 rounded tabular-nums">
          👤 {count}
        </span>
        <span className="text-[9px] font-mono text-white/60 bg-black/40 px-1 py-0.5 rounded">
          {fps}fps
        </span>
      </div>
    </div>
  );
}
