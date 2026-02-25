import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import type { Prediction } from "../backend";

interface PredictiveInsightsPanelProps {
  predictions: Prediction[];
  isLoading: boolean;
}

function getSuggestedActionIcon(action: string) {
  const lower = action.toLowerCase();
  if (lower.includes("no action") || lower.includes("normal")) {
    return <CheckCircle className="w-3.5 h-3.5 text-success" />;
  }
  if (lower.includes("immediate") || lower.includes("emergency") || lower.includes("alert")) {
    return <AlertTriangle className="w-3.5 h-3.5 text-destructive" />;
  }
  return <TrendingUp className="w-3.5 h-3.5 text-warning" />;
}

function getRiskBadgeVariant(risk: number): "default" | "secondary" | "destructive" | "outline" {
  if (risk >= 70) return "destructive";
  if (risk >= 40) return "secondary";
  return "outline";
}

export default function PredictiveInsightsPanel({
  predictions,
  isLoading,
}: PredictiveInsightsPanelProps) {
  // Filter to only 10 and 15 minute windows, map bigint to number
  const filtered = predictions
    .filter((p) => {
      const tw = Number(p.timeWindowMinutes);
      return tw === 10 || tw === 15;
    })
    .map((p) => ({
      zoneId: p.zoneId,
      predictedCount: Number(p.predictedCount),
      riskScore: Number(p.riskScore),
      timeWindowMinutes: Number(p.timeWindowMinutes),
      suggestedAction: p.suggestedAction,
      timestamp: Number(p.timestamp),
    }));

  const highRiskCount = filtered.filter((p) => p.riskScore > 70).length;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Predictive Insights
          </CardTitle>
          <div className="flex items-center gap-2">
            {highRiskCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {highRiskCount} high-risk
              </Badge>
            )}
            <Badge variant="outline" className="text-xs">
              +10 / +15 min
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Clock className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              No predictions available yet.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Run a simulation tick to generate predictions.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filtered.map((p, i) => (
              <div
                key={`${p.zoneId}-${p.timeWindowMinutes}-${i}`}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/50"
              >
                <div className="mt-0.5">{getSuggestedActionIcon(p.suggestedAction)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-foreground">{p.zoneId}</span>
                    <Badge variant="outline" className="text-xs font-mono">
                      +{p.timeWindowMinutes}m
                    </Badge>
                    <Badge variant={getRiskBadgeVariant(p.riskScore)} className="text-xs">
                      {p.riskScore}% risk
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{p.suggestedAction}</p>
                  <p className="text-xs text-muted-foreground">
                    Predicted: <span className="font-mono font-medium text-foreground">{p.predictedCount.toLocaleString()}</span> people
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
