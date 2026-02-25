import React from 'react';
import { Panel } from './DashboardLayout';
import { Switch } from '@/components/ui/switch';
import { Cpu, Zap, Activity, Wifi, Shield, Clock } from 'lucide-react';
import type { InferenceMode } from '../hooks/useEdgeAISimulation';

interface EdgeAIStatusPanelProps {
  mode: InferenceMode;
  metrics: {
    latency: number;
    fps: number;
    cpuUtil: number;
    gpuUtil: number;
    npuUtil: number;
    bandwidth: number;
    accuracy: number;
  };
  onToggle: () => void;
}

function MetricBar({ label, value, max = 100, color }: { label: string; value: number; max?: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-muted-foreground">{label}</span>
        <span className="text-[10px] font-mono font-bold tabular-nums" style={{ color }}>{value}%</span>
      </div>
      <div className="h-1 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function EdgeAIStatusPanel({ mode, metrics, onToggle }: EdgeAIStatusPanelProps) {
  const isEdge = mode === 'edge';

  return (
    <Panel
      title="Edge AI Status"
      subtitle={isEdge ? 'AMD Ryzen AI' : 'Cloud Fallback'}
      accentColor={isEdge ? 'amber' : 'teal'}
      badge={
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono font-bold ${isEdge ? 'text-neon-amber' : 'text-neon-teal'}`}>
            {isEdge ? 'EDGE' : 'CLOUD'}
          </span>
          <Switch
            checked={isEdge}
            onCheckedChange={onToggle}
            className="data-[state=checked]:bg-neon-amber scale-75"
          />
        </div>
      }
    >
      <div className="p-3 flex flex-col gap-3">
        {/* AMD Branding */}
        {isEdge && (
          <div className="flex items-center gap-2 px-3 py-2 rounded border border-neon-amber/30 bg-neon-amber/5">
            <img
              src="/assets/generated/amd-edge-node.dim_400x300.png"
              alt="AMD Edge Node"
              className="w-8 h-6 object-cover rounded opacity-80"
            />
            <div>
              <div className="text-[10px] font-mono font-bold text-neon-amber">AMD Ryzen AI – NPU Accelerated</div>
              <div className="text-[9px] font-mono text-muted-foreground">Edge inference &lt;15ms · Privacy-first</div>
            </div>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center p-2 rounded bg-secondary/50 border border-panel-border">
            <Clock className="w-3 h-3 text-neon-amber mb-1" />
            <span className="font-mono font-bold text-sm tabular-nums text-foreground">{metrics.latency}ms</span>
            <span className="text-[9px] font-mono text-muted-foreground">Latency</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded bg-secondary/50 border border-panel-border">
            <Activity className="w-3 h-3 text-neon-teal mb-1" />
            <span className="font-mono font-bold text-sm tabular-nums text-foreground">{metrics.fps}</span>
            <span className="text-[9px] font-mono text-muted-foreground">FPS</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded bg-secondary/50 border border-panel-border">
            <Wifi className="w-3 h-3 text-neon-green mb-1" />
            <span className="font-mono font-bold text-sm tabular-nums text-foreground">{metrics.bandwidth}</span>
            <span className="text-[9px] font-mono text-muted-foreground">Mbps</span>
          </div>
        </div>

        {/* Utilization bars */}
        <div className="flex flex-col gap-2">
          <MetricBar label="CPU Utilization" value={metrics.cpuUtil} color="#f59e0b" />
          <MetricBar label="GPU Utilization" value={metrics.gpuUtil} color="#00ced1" />
          {isEdge && <MetricBar label="NPU (AMD AI Engine)" value={metrics.npuUtil} color="#22c55e" />}
          <MetricBar label="Model Accuracy" value={metrics.accuracy} max={100} color="#a78bfa" />
        </div>

        {/* Explainer */}
        <div className="flex flex-col gap-1 pt-1 border-t border-panel-border">
          <div className="text-[10px] font-mono text-muted-foreground font-semibold uppercase tracking-wider mb-1">
            {isEdge ? 'Edge AI Advantages' : 'Cloud Mode Active'}
          </div>
          {isEdge ? (
            <div className="flex flex-col gap-1">
              {[
                { icon: <Zap className="w-2.5 h-2.5 text-neon-amber" />, text: 'Ultra-low latency (<15ms)' },
                { icon: <Shield className="w-2.5 h-2.5 text-neon-green" />, text: 'Data stays on-device (privacy)' },
                { icon: <Wifi className="w-2.5 h-2.5 text-neon-teal" />, text: '94% bandwidth reduction' },
                { icon: <Cpu className="w-2.5 h-2.5 text-neon-amber" />, text: 'AMD NPU offloads CPU/GPU' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  {item.icon}
                  <span className="text-[9px] font-mono text-muted-foreground">{item.text}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {[
                { text: `High latency: ${metrics.latency}ms round-trip` },
                { text: 'Bandwidth-intensive streaming' },
                { text: 'Privacy risk: raw video upload' },
                { text: 'Higher operational cost' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 text-neon-red text-[10px]">✗</span>
                  <span className="text-[9px] font-mono text-muted-foreground">{item.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
