import React from 'react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {children}
    </div>
  );
}

interface PanelProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  accentColor?: 'amber' | 'teal' | 'red' | 'green';
  badge?: React.ReactNode;
}

export function Panel({ title, subtitle, children, className = '', accentColor = 'amber', badge }: PanelProps) {
  const accentClasses = {
    amber: 'border-neon-amber/20 panel-glow-amber',
    teal: 'border-neon-teal/20 panel-glow-teal',
    red: 'border-neon-red/20 panel-glow-red',
    green: 'border-neon-green/20 panel-glow-green',
  };

  const titleColors = {
    amber: 'text-neon-amber',
    teal: 'text-neon-teal',
    red: 'text-neon-red',
    green: 'text-neon-green',
  };

  const dotColors = {
    amber: 'bg-neon-amber',
    teal: 'bg-neon-teal',
    red: 'bg-neon-red',
    green: 'bg-neon-green',
  };

  return (
    <div className={`bg-panel-bg border rounded-lg overflow-hidden flex flex-col ${accentClasses[accentColor]} ${className}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-panel-border bg-[oklch(0.13_0.01_240)]">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${dotColors[accentColor]}`} />
          <span className={`text-xs font-mono font-semibold uppercase tracking-wider ${titleColors[accentColor]}`}>
            {title}
          </span>
          {subtitle && (
            <span className="text-[10px] font-mono text-muted-foreground">{subtitle}</span>
          )}
        </div>
        {badge && <div>{badge}</div>}
      </div>
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
