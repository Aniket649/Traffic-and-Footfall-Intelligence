import { useZoneHistory } from "../hooks/useQueries";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { ZoneData } from "../backend";

interface ZoneCardProps {
  zone: ZoneData;
  demoMode?: boolean;
}

function Sparkline({ data }: { data: number[] }) {
  if (!data || data.length < 2) {
    return <div className="h-10 flex items-center text-xs text-muted-foreground">No history</div>;
  }
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 120;
  const height = 40;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });
  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  const trend = last > prev ? "up" : last < prev ? "down" : "flat";
  const strokeColor = trend === "up" ? "#ef4444" : trend === "down" ? "#22c55e" : "#94a3b8";

  return (
    <div className="flex items-center gap-2">
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {trend === "up" && <TrendingUp className="w-3 h-3 text-destructive" />}
      {trend === "down" && <TrendingDown className="w-3 h-3 text-success" />}
      {trend === "flat" && <Minus className="w-3 h-3 text-muted-foreground" />}
    </div>
  );
}

export default function ZoneCard({ zone, demoMode = false }: ZoneCardProps) {
  const { data: historySnapshots } = useZoneHistory(zone.id);

  const peopleCount = Number(zone.peopleCount) * (demoMode ? 3 : 1);
  const capacity = Number(zone.capacity);
  const riskScore = Number(zone.riskScore);

  // Map backend HistoricalSnapshot[] to number[] for sparkline (last 25, chronological)
  const historyData: number[] = historySnapshots
    ? [...historySnapshots].reverse().map((s) => Number(s.count) * (demoMode ? 3 : 1))
    : [];

  const getDensityColor = (risk: number) => {
    if (risk < 40) return "bg-success/10 text-success border-success/20";
    if (risk < 70) return "bg-warning/10 text-warning border-warning/20";
    return "bg-destructive/10 text-destructive border-destructive/20";
  };

  const getDensityLabel = (risk: number) => {
    if (risk < 40) return "LOW";
    if (risk < 70) return "MEDIUM";
    return "HIGH";
  };

  const getRiskBarColor = (risk: number) => {
    if (risk < 40) return "bg-success";
    if (risk < 70) return "bg-warning";
    return "bg-destructive";
  };

  return (
    <Card className="border-border hover:border-primary/30 transition-colors">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-sm font-semibold text-foreground">{zone.name}</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{zone.id}</p>
          </div>
          <Badge
            variant="outline"
            className={`text-xs font-bold ${getDensityColor(riskScore)}`}
          >
            {getDensityLabel(riskScore)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {/* People count */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Users className="w-3.5 h-3.5" />
            <span className="text-xs">Occupancy</span>
          </div>
          <div className="text-right">
            <span className="text-lg font-bold text-foreground tabular-nums">
              {peopleCount.toLocaleString()}
            </span>
            {capacity > 0 && (
              <span className="text-xs text-muted-foreground ml-1">/ {capacity.toLocaleString()}</span>
            )}
          </div>
        </div>

        {/* Risk bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Risk Score</span>
            <span className="font-mono font-semibold">{riskScore}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getRiskBarColor(riskScore)}`}
              style={{ width: `${Math.min(riskScore, 100)}%` }}
            />
          </div>
        </div>

        {/* Sparkline */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">History (last 25 ticks)</p>
          <Sparkline data={historyData} />
        </div>
      </CardContent>
    </Card>
  );
}
