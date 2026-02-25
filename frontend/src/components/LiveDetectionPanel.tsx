import React, { useRef, useEffect } from 'react';
import { Panel } from './DashboardLayout';
import { useSimulatedDetection } from '../hooks/useSimulatedDetection';
import { Eye, Zap } from 'lucide-react';

interface LiveDetectionPanelProps {
  baseCount?: number;
}

export function LiveDetectionPanel({ baseCount = 8 }: LiveDetectionPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { boxes, peopleCount, latency, fps } = useSimulatedDetection(baseCount, true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    // Background: dark CCTV-style
    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, W, H);

    // Grid overlay
    ctx.strokeStyle = 'rgba(0,200,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Simulated background shapes (people silhouettes area)
    ctx.fillStyle = 'rgba(20,30,50,0.8)';
    ctx.fillRect(0, H * 0.6, W, H * 0.4);

    // Ground line
    ctx.strokeStyle = 'rgba(0,200,255,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.6);
    ctx.lineTo(W, H * 0.6);
    ctx.stroke();

    // Draw bounding boxes
    boxes.forEach((box) => {
      const isHighRisk = box.confidence > 0.92;
      const boxColor = isHighRisk ? '#ff4444' : '#00ced1';
      const alpha = 0.85;

      // Box
      ctx.strokeStyle = boxColor;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = alpha;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      // Corner accents
      const cs = 6;
      ctx.lineWidth = 2;
      // TL
      ctx.beginPath(); ctx.moveTo(box.x, box.y + cs); ctx.lineTo(box.x, box.y); ctx.lineTo(box.x + cs, box.y); ctx.stroke();
      // TR
      ctx.beginPath(); ctx.moveTo(box.x + box.width - cs, box.y); ctx.lineTo(box.x + box.width, box.y); ctx.lineTo(box.x + box.width, box.y + cs); ctx.stroke();
      // BL
      ctx.beginPath(); ctx.moveTo(box.x, box.y + box.height - cs); ctx.lineTo(box.x, box.y + box.height); ctx.lineTo(box.x + cs, box.y + box.height); ctx.stroke();
      // BR
      ctx.beginPath(); ctx.moveTo(box.x + box.width - cs, box.y + box.height); ctx.lineTo(box.x + box.width, box.y + box.height); ctx.lineTo(box.x + box.width, box.y + box.height - cs); ctx.stroke();

      // Label
      ctx.globalAlpha = 1;
      ctx.fillStyle = boxColor;
      ctx.font = 'bold 9px JetBrains Mono, monospace';
      const label = `${box.label} ${(box.confidence * 100).toFixed(0)}%`;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = boxColor + '33';
      ctx.fillRect(box.x, box.y - 14, tw + 6, 13);
      ctx.fillStyle = boxColor;
      ctx.fillText(label, box.x + 3, box.y - 3);
    });

    ctx.globalAlpha = 1;

    // Scan line effect
    const scanY = (Date.now() / 30) % H;
    const scanGrad = ctx.createLinearGradient(0, scanY - 20, 0, scanY + 20);
    scanGrad.addColorStop(0, 'rgba(0,200,255,0)');
    scanGrad.addColorStop(0.5, 'rgba(0,200,255,0.06)');
    scanGrad.addColorStop(1, 'rgba(0,200,255,0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 20, W, 40);

    // Corner brackets (frame)
    ctx.strokeStyle = 'rgba(0,200,255,0.3)';
    ctx.lineWidth = 2;
    const bs = 20;
    ctx.beginPath(); ctx.moveTo(0, bs); ctx.lineTo(0, 0); ctx.lineTo(bs, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - bs, 0); ctx.lineTo(W, 0); ctx.lineTo(W, bs); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, H - bs); ctx.lineTo(0, H); ctx.lineTo(bs, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - bs, H); ctx.lineTo(W, H); ctx.lineTo(W, H - bs); ctx.stroke();

  }, [boxes]);

  return (
    <Panel
      title="Live Detection Feed"
      subtitle="YOLO v8 · Simulated"
      accentColor="teal"
      badge={
        <div className="flex items-center gap-1.5">
          <Eye className="w-3 h-3 text-neon-teal" />
          <span className="font-mono text-xs font-bold text-neon-teal tabular-nums">{peopleCount}</span>
          <span className="text-[10px] font-mono text-muted-foreground">detected</span>
        </div>
      }
    >
      <div className="flex flex-col">
        <canvas
          ref={canvasRef}
          width={600}
          height={340}
          className="w-full"
          style={{ imageRendering: 'pixelated' }}
        />
        {/* Stats bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-[oklch(0.11_0.01_240)] border-t border-panel-border">
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-neon-amber" />
            <span className="text-[10px] font-mono text-neon-amber font-semibold">{latency}ms</span>
            <span className="text-[10px] font-mono text-muted-foreground">AMD Edge Inference</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-muted-foreground">
              FPS: <span className="text-foreground">{fps}</span>
            </span>
            <span className="text-[10px] font-mono text-muted-foreground">
              Boxes: <span className="text-neon-teal">{boxes.length}</span>
            </span>
            <span className="text-[10px] font-mono text-muted-foreground">
              Model: <span className="text-foreground">YOLOv8n</span>
            </span>
          </div>
        </div>
      </div>
    </Panel>
  );
}
