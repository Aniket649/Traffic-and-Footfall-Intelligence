import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Cpu, Wifi, Zap } from "lucide-react";

interface EdgeMetric {
  label: string;
  value: number;
  unit: string;
}

function useEdgeAISimulation() {
  const [metrics, setMetrics] = useState<EdgeMetric[]>([
    { label: "Inference Latency", value: 12, unit: "ms" },
    { label: "Model Accuracy", value: 94, unit: "%" },
    { label: "GPU Utilization", value: 67, unit: "%" },
    { label: "Frames Processed", value: 30, unit: "fps" },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) =>
        prev.map((m) => ({
          ...m,
          value: Math.max(
            1,
            Math.min(
              m.label === "Model Accuracy" ? 99 : m.label === "Frames Processed" ? 60 : 100,
              m.value + (Math.random() - 0.5) * (m.label === "Inference Latency" ? 4 : 6)
            )
          ),
        }))
      );
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return metrics;
}

export default function EdgeAIPanel() {
  const metrics = useEdgeAISimulation();
  const [nodeStatus] = useState([
    { id: "Node-A1", zone: "Main Entrance", online: true },
    { id: "Node-B2", zone: "Library", online: true },
    { id: "Node-C3", zone: "Cafeteria", online: true },
    { id: "Node-D4", zone: "Sports Complex", online: false },
  ]);

  return (
    <Card className="border-border">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Cpu className="w-4 h-4 text-primary" />
          Edge AI Nodes
          <Badge variant="outline" className="text-xs ml-auto">
            Simulated
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-4">
        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3">
          {metrics.map((m) => (
            <div key={m.label} className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{m.label}</span>
                <span className="font-mono font-semibold text-foreground">
                  {Math.round(m.value)}{m.unit}
                </span>
              </div>
              {m.unit === "%" && (
                <Progress value={m.value} className="h-1" />
              )}
            </div>
          ))}
        </div>

        {/* Node status */}
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-2">
            Node Status
          </p>
          <div className="space-y-1.5">
            {nodeStatus.map((node) => (
              <div
                key={node.id}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/40"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${node.online ? "bg-success" : "bg-muted-foreground"}`}
                  />
                  <span className="text-xs font-mono text-foreground">{node.id}</span>
                  <span className="text-xs text-muted-foreground">{node.zone}</span>
                </div>
                <div className="flex items-center gap-1">
                  {node.online ? (
                    <><Wifi className="w-3 h-3 text-success" /><Zap className="w-3 h-3 text-success" /></>
                  ) : (
                    <span className="text-xs text-muted-foreground">Offline</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
