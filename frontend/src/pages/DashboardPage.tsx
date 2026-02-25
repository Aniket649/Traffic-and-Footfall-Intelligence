import { useState, useEffect, useRef } from "react";
import { Activity, AlertTriangle, Users, Cpu, RefreshCw, Play, Pause, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ZoneCard from "../components/ZoneCard";
import AlertsPanel from "../components/AlertsPanel";
import HeatmapPanel from "../components/HeatmapPanel";
import PredictiveInsightsPanel from "../components/PredictiveInsightsPanel";
import DensityClassificationPanel from "../components/DensityClassificationPanel";
import EdgeAIPanel from "../components/EdgeAIPanel";
import {
  useZones,
  useAlerts,
  usePredictions,
  useSimulateTick,
  useInitializeZones,
  useConfigureZoneCapacities,
  useSystemStats,
} from "../hooks/useQueries";
import type { ZoneData, DensityLevel } from "../backend";

const ZONE_CONFIGS = [
  { id: "Zone 1", name: "Main Entrance", capacity: 300 },
  { id: "Zone 2", name: "Library", capacity: 200 },
  { id: "Zone 3", name: "Cafeteria", capacity: 400 },
  { id: "Zone 4", name: "Sports Complex", capacity: 500 },
  { id: "Zone 5", name: "Admin Block", capacity: 150 },
  { id: "Zone 6", name: "Lecture Hall A", capacity: 250 },
];

export default function DashboardPage() {
  const [isAutoTick, setIsAutoTick] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const autoTickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: zones, isLoading: zonesLoading } = useZones();
  const { data: alerts, isLoading: alertsLoading } = useAlerts();
  const { data: predictions, isLoading: predictionsLoading } = usePredictions();
  const { data: systemStats, isLoading: statsLoading } = useSystemStats();
  const simulateTick = useSimulateTick();
  const initializeZones = useInitializeZones();
  const configureCapacities = useConfigureZoneCapacities();

  // Initialize zones on first load
  useEffect(() => {
    if (!isInitialized && zones !== undefined) {
      if (zones.length === 0) {
        handleInitialize();
      } else {
        setIsInitialized(true);
      }
    }
  }, [zones, isInitialized]);

  const handleInitialize = async () => {
    const now = BigInt(Date.now()) * BigInt(1_000_000);
    const initialZones: ZoneData[] = ZONE_CONFIGS.map((cfg, i) => ({
      id: cfg.id,
      name: cfg.name,
      peopleCount: BigInt(Math.floor(cfg.capacity * (0.2 + Math.random() * 0.4))),
      riskScore: BigInt(20 + Math.floor(Math.random() * 30)),
      densityLevel: "low" as unknown as DensityLevel,
      capacity: BigInt(cfg.capacity),
      lastUpdated: now + BigInt(i),
    }));
    await initializeZones.mutateAsync(initialZones);
    setIsInitialized(true);
  };

  // Auto-tick interval
  useEffect(() => {
    if (isAutoTick) {
      autoTickRef.current = setInterval(() => {
        simulateTick.mutate();
      }, 3000);
    } else {
      if (autoTickRef.current) {
        clearInterval(autoTickRef.current);
        autoTickRef.current = null;
      }
    }
    return () => {
      if (autoTickRef.current) clearInterval(autoTickRef.current);
    };
  }, [isAutoTick]);

  // Derive KPIs from backend system stats
  const totalPeople = systemStats
    ? Number(systemStats.totalPeopleCount) * (demoMode ? 3 : 1)
    : 0;
  const overallRisk = systemStats ? Number(systemStats.overallRiskScore) : 0;
  const activeAlertCount = systemStats ? Number(systemStats.activeAlerts) : 0;
  const scenarioPhase = systemStats?.scenarioPhase ?? "—";
  const tickCount = systemStats ? Number(systemStats.tickCounter) : 0;

  const activeZones = zones?.length ?? 0;

  const getRiskColor = (risk: number) => {
    if (risk < 40) return "text-success";
    if (risk < 70) return "text-warning";
    return "text-destructive";
  };

  const getRiskLabel = (risk: number) => {
    if (risk < 40) return "LOW";
    if (risk < 70) return "MEDIUM";
    return "HIGH";
  };

  const isLoading = zonesLoading || statsLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Cpu className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">SmartCampus AI</h1>
              <p className="text-xs text-muted-foreground">Crowd Intelligence Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isAutoTick ? "default" : "outline"} className="text-xs">
              {isAutoTick ? (
                <><Activity className="w-3 h-3 mr-1 animate-pulse" />LIVE</>
              ) : (
                <><Activity className="w-3 h-3 mr-1" />PAUSED</>
              )}
            </Badge>
            <Badge variant="outline" className="text-xs font-mono">
              Tick #{tickCount}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {scenarioPhase.replace(/_/g, " ")}
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Control Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => simulateTick.mutate()}
            disabled={simulateTick.isPending || !isInitialized}
            size="sm"
            variant="outline"
          >
            {simulateTick.isPending ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Tick
          </Button>
          <Button
            onClick={() => setIsAutoTick((v) => !v)}
            disabled={!isInitialized}
            size="sm"
            variant={isAutoTick ? "destructive" : "default"}
          >
            {isAutoTick ? (
              <><Pause className="w-4 h-4 mr-2" />Stop Auto</>
            ) : (
              <><Play className="w-4 h-4 mr-2" />Auto Tick</>
            )}
          </Button>
          <Button
            onClick={() => setDemoMode((v) => !v)}
            size="sm"
            variant={demoMode ? "secondary" : "outline"}
          >
            <Zap className="w-4 h-4 mr-2" />
            {demoMode ? "Demo ON" : "Demo Mode"}
          </Button>
          {!isInitialized && (
            <Button
              onClick={handleInitialize}
              size="sm"
              disabled={initializeZones.isPending}
            >
              {initializeZones.isPending ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Initialize
            </Button>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Users className="w-3 h-3" /> Total People
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-3xl font-bold text-foreground tabular-nums">
                  {totalPeople.toLocaleString()}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">{activeZones} active zones</p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-3 h-3" /> Overall Risk
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className={`text-3xl font-bold tabular-nums ${getRiskColor(overallRisk)}`}>
                  {overallRisk}%
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">{getRiskLabel(overallRisk)} density</p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className={`text-3xl font-bold tabular-nums ${activeAlertCount > 0 ? "text-destructive" : "text-success"}`}>
                  {activeAlertCount}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {activeAlertCount > 0 ? "Requires attention" : "All clear"}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Cpu className="w-3 h-3" /> Scenario Phase
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {isLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="text-lg font-bold text-foreground leading-tight">
                  {scenarioPhase.replace(/_/g, " ")}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">Tick #{tickCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* Density Classification Panel */}
        <DensityClassificationPanel
          totalPeopleCount={totalPeople}
          overallRiskScore={overallRisk}
          activeAlertCount={activeAlertCount}
          zones={zones ?? []}
        />

        {/* Zone Cards Grid */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Zone Monitoring
          </h2>
          {zonesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(zones ?? []).map((zone) => (
                <ZoneCard key={zone.id} zone={zone} demoMode={demoMode} />
              ))}
            </div>
          )}
        </section>

        {/* Bottom Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PredictiveInsightsPanel
            predictions={predictions ?? []}
            isLoading={predictionsLoading}
          />
          <AlertsPanel alerts={alerts ?? []} isLoading={alertsLoading} />
        </div>

        {/* Heatmap + Edge AI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HeatmapPanel />
          <EdgeAIPanel />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6 text-center text-xs text-muted-foreground">
        <p>
          © {new Date().getFullYear()} SmartCampus AI — Built with{" "}
          <span className="text-destructive">♥</span> using{" "}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.hostname : "smart-campus-ai"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
