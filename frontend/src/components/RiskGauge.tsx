import React from 'react';

interface RiskGaugeProps {
  score: number; // 0-100
  size?: number;
  showLabel?: boolean;
}

export function RiskGauge({ score, size = 120, showLabel = true }: RiskGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  // Use 270 degrees of arc (from 135deg to 405deg)
  const arcLength = circumference * 0.75;
  const offset = arcLength - (clampedScore / 100) * arcLength;

  const getColor = (s: number) => {
    if (s < 40) return '#22c55e'; // green
    if (s < 70) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  const color = getColor(clampedScore);

  const getDensityLabel = (s: number) => {
    if (s < 40) return 'LOW';
    if (s < 70) return 'MEDIUM';
    return 'HIGH';
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0" style={{ transform: 'rotate(135deg)' }}>
        {/* Background arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(0.25 0.015 240)"
          strokeWidth="8"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Value arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.6s ease' }}
        />
      </svg>
      {showLabel && (
        <div className="flex flex-col items-center z-10">
          <span className="font-mono font-bold text-2xl tabular-nums" style={{ color }}>
            {clampedScore}
          </span>
          <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">
            {getDensityLabel(clampedScore)}
          </span>
        </div>
      )}
    </div>
  );
}
