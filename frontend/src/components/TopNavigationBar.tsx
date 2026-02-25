import React, { useState, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Activity, Cpu, Globe, Zap } from 'lucide-react';
import type { ScenarioLevel } from '../hooks/useDemoMode';

interface TopNavigationBarProps {
  demoActive: boolean;
  scenarioLevel: ScenarioLevel;
  onDemoToggle: () => void;
}

export function TopNavigationBar({ demoActive, scenarioLevel, onDemoToggle }: TopNavigationBarProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const scenarioColors: Record<ScenarioLevel, string> = {
    normal: 'text-neon-green',
    surge: 'text-neon-amber',
    alert: 'text-neon-red animate-pulse-alert',
  };

  const scenarioLabels: Record<ScenarioLevel, string> = {
    normal: 'NORMAL',
    surge: 'SURGE',
    alert: 'ALERT',
  };

  return (
    <header className="relative z-50 border-b border-panel-border bg-[oklch(0.11_0.01_240)] overflow-hidden">
      {/* Background banner image */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'url(/assets/generated/smart-city-banner.dim_1400x300.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative flex items-center justify-between px-4 py-2 gap-4">
        {/* Left: Logo + App Name */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-8 h-8 rounded bg-neon-amber/10 border border-neon-amber/30">
            <Activity className="w-4 h-4 text-neon-amber" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-foreground">Campus Flow AI</span>
              <span className="hidden sm:inline text-xs font-mono text-muted-foreground">v2.4.1</span>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
              Traffic & Footfall Intelligence
            </div>
          </div>
        </div>

        {/* Center: AMD Badge + Smart City */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-neon-amber/40 bg-neon-amber/5">
            <Cpu className="w-3.5 h-3.5 text-neon-amber" />
            <span className="text-xs font-bold text-neon-amber tracking-wider">AMD HACKATHON</span>
            <span className="text-[10px] font-mono text-muted-foreground">Ryzen AI NPU</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-neon-teal/40 bg-neon-teal/5">
            <Globe className="w-3.5 h-3.5 text-neon-teal" />
            <span className="text-xs font-mono text-neon-teal">Smart City Scale</span>
            <span className="text-[10px] text-muted-foreground">→ 10K+ nodes</span>
          </div>
        </div>

        {/* Right: Demo Mode + Clock */}
        <div className="flex items-center gap-4">
          {/* Demo Mode Toggle */}
          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Demo Mode</div>
              {demoActive && (
                <div className={`text-[10px] font-mono font-bold ${scenarioColors[scenarioLevel]}`}>
                  {scenarioLabels[scenarioLevel]}
                </div>
              )}
            </div>
            <Switch
              checked={demoActive}
              onCheckedChange={onDemoToggle}
              className="data-[state=checked]:bg-neon-amber"
            />
            {demoActive && (
              <div className="flex items-center gap-1">
                <Zap className={`w-3.5 h-3.5 ${scenarioColors[scenarioLevel]}`} />
              </div>
            )}
          </div>

          {/* System Clock */}
          <div className="text-right border-l border-panel-border pl-4">
            <div className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {time.toLocaleTimeString('en-US', { hour12: false })}
            </div>
            <div className="text-[10px] font-mono text-muted-foreground">
              {time.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-neon-red/10 border border-neon-red/30">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-red animate-pulse-alert" />
            <span className="text-[10px] font-mono font-bold text-neon-red">LIVE</span>
          </div>
        </div>
      </div>
    </header>
  );
}
