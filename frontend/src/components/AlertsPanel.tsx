import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, AlertTriangle, Info, Zap } from "lucide-react";
import type { Alert, AlertType } from "../backend";
import { AlertType as AlertTypeEnum } from "../backend";

interface AlertsPanelProps {
  alerts: Alert[];
  isLoading: boolean;
}

function getAlertIcon(type: AlertType) {
  switch (type) {
    case AlertTypeEnum.crowd:
      return <Users className="w-3.5 h-3.5" />;
    case AlertTypeEnum.hazard:
      return <AlertTriangle className="w-3.5 h-3.5 text-destructive" />;
    case AlertTypeEnum.event:
      return <Zap className="w-3.5 h-3.5 text-warning" />;
    case AlertTypeEnum.zone:
    default:
      return <Info className="w-3.5 h-3.5 text-primary" />;
  }
}

function Users({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const date = new Date(ms);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString();
}

export default function AlertsPanel({ alerts, isLoading }: AlertsPanelProps) {
  // Sort by timestamp descending (most recent first)
  const sorted = [...alerts].sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

  return (
    <Card className="border-border">
      <CardHeader className="pb-3 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            Active Alerts
          </CardTitle>
          {alerts.length > 0 && (
            <Badge variant="destructive" className="text-xs">
              {alerts.length}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-lg" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Bell className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No active alerts</p>
            <p className="text-xs text-muted-foreground mt-1">All zones operating normally</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {sorted.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/50"
              >
                <div className="mt-0.5">{getAlertIcon(alert.alertType)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-foreground">{alert.zoneId}</span>
                    <Badge variant="outline" className="text-xs">
                      {String(alert.alertType)}
                    </Badge>
                    <Badge
                      variant={Number(alert.riskScore) >= 70 ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      {Number(alert.riskScore)}%
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{alert.message}</p>
                  <p className="text-xs text-muted-foreground font-mono">{formatTimestamp(alert.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
