import React from 'react';
import { Panel } from './DashboardLayout';
import { AnimatedFlowLine } from './AnimatedFlowLine';

interface Node {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  color: string;
  icon: string;
}

const NODES: Node[] = [
  { id: 'cameras', label: 'Campus Cameras', sublabel: '4× CCTV', x: 60, y: 80, color: '#00ced1', icon: '📷' },
  { id: 'edge', label: 'Edge Node', sublabel: 'AMD Ryzen AI', x: 200, y: 80, color: '#f59e0b', icon: '⚡' },
  { id: 'yolo', label: 'YOLO Engine', sublabel: 'YOLOv8n NPU', x: 340, y: 80, color: '#a78bfa', icon: '🧠' },
  { id: 'aggregator', label: 'Aggregator', sublabel: 'Local Analytics', x: 480, y: 80, color: '#22c55e', icon: '📊' },
  { id: 'cloud', label: 'Cloud Sync', sublabel: 'ICP Backend', x: 560, y: 180, color: '#60a5fa', icon: '☁️' },
  { id: 'dashboard', label: 'Dashboard', sublabel: 'React Frontend', x: 480, y: 260, color: '#f59e0b', icon: '🖥️' },
];

const EDGES = [
  { from: 'cameras', to: 'edge', color: '#00ced1', delay: 0 },
  { from: 'edge', to: 'yolo', color: '#f59e0b', delay: 0.3 },
  { from: 'yolo', to: 'aggregator', color: '#a78bfa', delay: 0.6 },
  { from: 'aggregator', to: 'cloud', color: '#22c55e', delay: 0.9 },
  { from: 'cloud', to: 'dashboard', color: '#60a5fa', delay: 1.2 },
  { from: 'aggregator', to: 'dashboard', color: '#22c55e', delay: 0.5 },
];

function getNode(id: string) {
  return NODES.find((n) => n.id === id)!;
}

export function ArchitectureDiagramPanel() {
  return (
    <Panel title="System Architecture" subtitle="Edge + Cloud Data Flow" accentColor="teal">
      <div className="p-3 flex flex-col gap-3">
        {/* SVG Diagram */}
        <div className="rounded border border-panel-border bg-[oklch(0.1_0.01_240)] overflow-hidden">
          <svg viewBox="0 0 640 320" className="w-full" style={{ height: '220px' }}>
            {/* Background grid */}
            <defs>
              <pattern id="arch-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="640" height="320" fill="url(#arch-grid)" />

            {/* Flow lines */}
            {EDGES.map((edge, i) => {
              const from = getNode(edge.from);
              const to = getNode(edge.to);
              return (
                <AnimatedFlowLine
                  key={i}
                  x1={from.x + 40}
                  y1={from.y + 20}
                  x2={to.x}
                  y2={to.y + 20}
                  color={edge.color}
                  delay={edge.delay}
                />
              );
            })}

            {/* Nodes */}
            {NODES.map((node) => (
              <g key={node.id}>
                {/* Node box */}
                <rect
                  x={node.x - 40}
                  y={node.y}
                  width={80}
                  height={40}
                  rx="4"
                  fill="oklch(0.16 0.01 240)"
                  stroke={node.color}
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                />
                {/* Glow */}
                <rect
                  x={node.x - 40}
                  y={node.y}
                  width={80}
                  height={40}
                  rx="4"
                  fill={node.color}
                  fillOpacity="0.05"
                />
                {/* Icon */}
                <text x={node.x - 28} y={node.y + 16} fontSize="12" textAnchor="middle">
                  {node.icon}
                </text>
                {/* Label */}
                <text
                  x={node.x + 8}
                  y={node.y + 14}
                  fontSize="8"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="bold"
                  fill={node.color}
                  textAnchor="middle"
                >
                  {node.label}
                </text>
                {/* Sublabel */}
                <text
                  x={node.x + 8}
                  y={node.y + 26}
                  fontSize="7"
                  fontFamily="JetBrains Mono, monospace"
                  fill="rgba(255,255,255,0.4)"
                  textAnchor="middle"
                >
                  {node.sublabel}
                </text>
              </g>
            ))}

            {/* Labels for edge types */}
            <text x="130" y="68" fontSize="7" fontFamily="monospace" fill="#00ced1" opacity="0.7">Raw Video</text>
            <text x="268" y="68" fontSize="7" fontFamily="monospace" fill="#f59e0b" opacity="0.7">Frames</text>
            <text x="400" y="68" fontSize="7" fontFamily="monospace" fill="#a78bfa" opacity="0.7">Detections</text>
          </svg>
        </div>

        {/* Deployment Strategy */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-mono font-bold text-neon-amber uppercase tracking-wider">Deployment Strategy</span>
            {[
              '⚡ Edge-first: AMD NPU inference on-site',
              '☁️ ICP blockchain for tamper-proof logs',
              '🔄 Async cloud sync every 30s',
              '📡 MQTT for real-time alert streaming',
            ].map((item, i) => (
              <div key={i} className="text-[10px] font-mono text-muted-foreground">{item}</div>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-mono font-bold text-neon-teal uppercase tracking-wider">Smart City Scale</span>
            {[
              '🏙️ 10,000+ camera nodes city-wide',
              '🔗 Federated edge mesh network',
              '📊 Central analytics aggregation',
              '🚦 Traffic signal integration ready',
            ].map((item, i) => (
              <div key={i} className="text-[10px] font-mono text-muted-foreground">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}
