import React from 'react';
import { Panel } from './DashboardLayout';
import ZoneCard from './ZoneCard';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ZoneData } from '../backend';

interface ZoneAnalyticsPanelProps {
  zones: ZoneData[];
  isLoading?: boolean;
}

export function ZoneAnalyticsPanel({ zones, isLoading }: ZoneAnalyticsPanelProps) {
  const alertCount = zones.filter((z) => Number(z.riskScore) >= 70).length;

  return (
    <Panel
      title="Zone Analytics"
      subtitle={`${zones.length} zones`}
      accentColor="amber"
      badge={
        alertCount > 0 ? (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-neon-red/40 bg-neon-red/10 text-neon-red font-bold animate-pulse-alert">
            {alertCount} ALERT{alertCount > 1 ? 'S' : ''}
          </span>
        ) : (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-neon-green/30 bg-neon-green/10 text-neon-green">
            ALL CLEAR
          </span>
        )
      }
    >
      <ScrollArea className="h-full">
        <div className="p-3 flex flex-col gap-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <span className="text-xs font-mono text-muted-foreground animate-pulse">Loading zones...</span>
            </div>
          ) : zones.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <span className="text-xs font-mono text-muted-foreground">No zones configured</span>
            </div>
          ) : (
            zones.map((zone) => (
              <ZoneCard
                key={zone.id}
                zone={zone}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </Panel>
  );
}
