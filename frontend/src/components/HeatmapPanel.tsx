import { useQuery } from "@tanstack/react-query";
import { useActor } from "../hooks/useActor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Map } from "lucide-react";
import type { Heatmap } from "../backend";

function useHeatmap() {
  const { actor, isFetching } = useActor();
  return useQuery<Heatmap>({
    queryKey: ["heatmap"],
    queryFn: async () => {
      if (!actor) return { data: [], lastUpdated: BigInt(0) };
      return actor.getHeatmap();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

function getRiskColor(value: number): string {
  if (value === 0) return "#1e293b";
  if (value < 33) return "#166534";
  if (value < 66) return "#92400e";
  return "#7f1d1d";
}

export default function HeatmapPanel() {
  const { data: heatmap, isLoading } = useHeatmap();

  const grid = heatmap?.data ?? [];

  return (
    <Card className="border-border">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Map className="w-4 h-4 text-primary" />
          Campus Density Heatmap
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {isLoading ? (
          <Skeleton className="h-48 rounded-lg" />
        ) : grid.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
            No heatmap data available
          </div>
        ) : (
          <div className="space-y-3">
            <div
              className="grid gap-0.5 rounded-lg overflow-hidden"
              style={{ gridTemplateColumns: `repeat(${grid[0]?.length ?? 10}, 1fr)` }}
            >
              {grid.map((row, i) =>
                row.map((cell, j) => {
                  const val = Number(cell);
                  return (
                    <div
                      key={`${i}-${j}`}
                      className="aspect-square rounded-sm transition-colors duration-500"
                      style={{ backgroundColor: getRiskColor(val) }}
                      title={`[${i},${j}]: ${val}%`}
                    />
                  );
                })
              )}
            </div>
            {/* Legend */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#166534" }} />
                <span>Low</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#92400e" }} />
                <span>Medium</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: "#7f1d1d" }} />
                <span>High</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
