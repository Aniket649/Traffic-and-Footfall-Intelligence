import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, BarChart3, Users } from "lucide-react";
import type { ZoneData } from "../backend";

interface DensityClassificationPanelProps {
  totalPeopleCount: number;
  overallRiskScore: number;
  activeAlertCount: number;
  zones: ZoneData[];
}

function DensityGauge({ value }: { value: number }) {
  const clamped = Math.min(100, Math.max(0, value));
  const angle = (clamped / 100) * 180 - 90; // -90 to +90 degrees

  const getColor = (v: number) => {
    if (v < 40) return "#22c55e";
    if (v < 70) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-16 overflow-hidden">
        {/* Background arc */}
        <svg viewBox="0 0 120 60" className="w-full h-full">
          <path
            d="M 10 60 A 50 50 0 0 1 110 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted"
            strokeLinecap="round"
          />
          {/* Colored arc */}
          <path
            d="M 10 60 A 50 50 0 0 1 110 60"
            fill="none"
            stroke={getColor(clamped)}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(clamped / 100) * 157} 157`}
          />
          {/* Needle */}
          <line
            x1="60"
            y1="60"
            x2={60 + 40 * Math.cos(((angle - 90) * Math.PI) / 180)}
            y2={60 + 40 * Math.sin(((angle - 90) * Math.PI) / 180)}
            stroke={getColor(clamped)}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="60" cy="60" r="3" fill={getColor(clamped)} />
        </svg>
      </div>
      <div className="text-2xl font-bold tabular-nums" style={{ color: getColor(clamped) }}>
        {clamped}%
      </div>
    </div>
  );
}

export default function DensityClassificationPanel({
  totalPeopleCount,
  overallRiskScore,
  activeAlertCount,
  zones,
}: DensityClassificationPanelProps) {
  const getDensityLabel = (risk: number) => {
    if (risk < 40) return { label: "LOW", variant: "outline" as const, cls: "text-success border-success/30" };
    if (risk < 70) return { label: "MEDIUM", variant: "secondary" as const, cls: "text-warning border-warning/30" };
    return { label: "HIGH", variant: "destructive" as const, cls: "text-destructive border-destructive/30" };
  };

  const density = getDensityLabel(overallRiskScore);

  // Zone breakdown
  const lowCount = zones.filter((z) => Number(z.riskScore) < 40).length;
  const medCount = zones.filter((z) => Number(z.riskScore) >= 40 && Number(z.riskScore) < 70).length;
  const highCount = zones.filter((z) => Number(z.riskScore) >= 70).length;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          Campus Density Classification
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {activeAlertCount > 0 && overallRiskScore > 70 && (
          <Alert variant="destructive" className="mb-4 py-2">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              {activeAlertCount} active alert{activeAlertCount !== 1 ? "s" : ""} — High density detected campus-wide
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Gauge */}
          <div className="flex flex-col items-center gap-2">
            <DensityGauge value={overallRiskScore} />
            <Badge variant={density.variant} className={`text-xs font-bold ${density.cls}`}>
              {density.label} DENSITY
            </Badge>
          </div>

          {/* Stats */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Users className="w-3.5 h-3.5" />
                <span className="text-xs">Total People</span>
              </div>
              <span className="text-sm font-bold text-foreground tabular-nums">
                {totalPeopleCount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Overall Risk</span>
              <span className="text-sm font-bold tabular-nums" style={{
                color: overallRiskScore < 40 ? "#22c55e" : overallRiskScore < 70 ? "#f59e0b" : "#ef4444"
              }}>
                {overallRiskScore}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Active Alerts</span>
              <span className={`text-sm font-bold tabular-nums ${activeAlertCount > 0 ? "text-destructive" : "text-success"}`}>
                {activeAlertCount}
              </span>
            </div>
          </div>

          {/* Zone breakdown */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Zone Breakdown</p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success" />
                  <span className="text-xs text-muted-foreground">Low</span>
                </div>
                <span className="text-xs font-semibold text-foreground">{lowCount} zones</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-warning" />
                  <span className="text-xs text-muted-foreground">Medium</span>
                </div>
                <span className="text-xs font-semibold text-foreground">{medCount} zones</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-destructive" />
                  <span className="text-xs text-muted-foreground">High</span>
                </div>
                <span className="text-xs font-semibold text-foreground">{highCount} zones</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
