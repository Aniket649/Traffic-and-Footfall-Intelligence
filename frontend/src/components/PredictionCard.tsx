import React from 'react';
import { Clock, TrendingUp } from 'lucide-react';
import type { Prediction } from '../backend';
import { getPredictionAction, getConfidence } from '../utils/predictionActions';

interface PredictionCardProps {
  prediction: Prediction;
  zoneName: string;
  minutesAhead: number;
}

export function PredictionCard({ prediction, zoneName, minutesAhead }: PredictionCardProps) {
  const riskScore = Number(prediction.riskScore);
  const count = Number(prediction.predictedCount);
  const { action, icon, severity } = getPredictionAction(riskScore, zoneName);
  const confidence = getConfidence(riskScore);

  const severityConfig = {
    low: { border: 'border-neon-green/30', bg: 'bg-neon-green/5', color: 'text-neon-green', barColor: '#22c55e' },
    medium: { border: 'border-neon-amber/30', bg: 'bg-neon-amber/5', color: 'text-neon-amber', barColor: '#f59e0b' },
    high: { border: 'border-neon-red/30', bg: 'bg-neon-red/5', color: 'text-neon-red', barColor: '#ef4444' },
    critical: { border: 'border-neon-red/60', bg: 'bg-neon-red/10', color: 'text-neon-red', barColor: '#ef4444' },
  };

  const cfg = severityConfig[severity];

  return (
    <div className={`rounded border p-3 flex flex-col gap-2 ${cfg.border} ${cfg.bg}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-bold text-foreground">{zoneName}</span>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-muted-foreground" />
          <span className="text-[10px] font-mono text-muted-foreground">+{minutesAhead}min</span>
        </div>
      </div>

      {/* Predicted count */}
      <div className="flex items-center gap-3">
        <div>
          <div className="text-[10px] font-mono text-muted-foreground">Predicted Count</div>
          <div className="font-mono font-bold text-xl tabular-nums text-foreground">{count}</div>
        </div>
        <div className="flex-1">
          <div className="text-[10px] font-mono text-muted-foreground mb-1">Risk Score</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${riskScore}%`, backgroundColor: cfg.barColor }}
              />
            </div>
            <span className={`text-xs font-mono font-bold tabular-nums ${cfg.color}`}>{riskScore}</span>
          </div>
        </div>
      </div>

      {/* Action */}
      <div className={`flex items-center gap-2 px-2 py-1.5 rounded border ${cfg.border} bg-[oklch(0.12_0.01_240)]`}>
        <span className="text-sm">{icon}</span>
        <span className="text-[10px] font-mono text-foreground">{action}</span>
      </div>

      {/* Confidence */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3 text-muted-foreground" />
          <span className="text-[10px] font-mono text-muted-foreground">AI Confidence</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-16 h-1 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${confidence}%`, backgroundColor: cfg.barColor }}
            />
          </div>
          <span className={`text-[10px] font-mono font-bold ${cfg.color}`}>{confidence}%</span>
        </div>
      </div>
    </div>
  );
}
