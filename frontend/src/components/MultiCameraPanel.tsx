import React from 'react';
import { Panel } from './DashboardLayout';
import { CameraTile } from './CameraTile';
import { useMultiCameraSimulation } from '../hooks/useMultiCameraSimulation';
import { Wifi } from 'lucide-react';
import type { ZoneData } from '../backend';

interface MultiCameraPanelProps {
  zones: ZoneData[];
}

export function MultiCameraPanel({ zones }: MultiCameraPanelProps) {
  const zoneCounts = zones.map((z) => Number(z.peopleCount));
  const { cameras, totalBandwidth, compressionRatio } = useMultiCameraSimulation(zoneCounts);

  return (
    <Panel
      title="Multi-Camera Feed"
      subtitle="4 cameras active"
      accentColor="teal"
      badge={
        <div className="flex items-center gap-1.5">
          <Wifi className="w-3 h-3 text-neon-teal" />
          <span className="text-[10px] font-mono text-neon-teal font-semibold">
            {totalBandwidth} Mbps
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">
            {compressionRatio}% compressed
          </span>
        </div>
      }
    >
      <div className="p-3">
        <div className="grid grid-cols-2 gap-2">
          {cameras.map((cam, i) => (
            <CameraTile
              key={cam.id}
              name={cam.name}
              count={cam.count}
              fps={cam.fps}
              status={cam.status}
              index={i}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between px-1">
          <span className="text-[10px] font-mono text-muted-foreground">
            Aggregate: <span className="text-foreground font-semibold">{cameras.reduce((s, c) => s + c.count, 0)}</span> people detected
          </span>
          <span className="text-[10px] font-mono text-neon-teal">
            Edge-compressed · {compressionRatio}% savings
          </span>
        </div>
      </div>
    </Panel>
  );
}
