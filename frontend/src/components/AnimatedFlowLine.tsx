import React from 'react';

interface AnimatedFlowLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  delay?: number;
}

export function AnimatedFlowLine({ x1, y1, x2, y2, color = '#00ced1', delay = 0 }: AnimatedFlowLineProps) {
  const id = `flow-${x1}-${y1}-${x2}-${y2}`.replace(/\./g, '_');

  return (
    <g>
      {/* Background line */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color}
        strokeWidth="1"
        strokeOpacity="0.2"
      />
      {/* Animated dashed line */}
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="6 4"
        strokeOpacity="0.8"
        style={{
          animation: `flow-dash 1.2s linear infinite`,
          animationDelay: `${delay}s`,
        }}
      />
      {/* Moving dot */}
      <circle r="3" fill={color} opacity="0.9">
        <animateMotion
          dur={`${1.5 + delay * 0.3}s`}
          repeatCount="indefinite"
          begin={`${delay}s`}
        >
          <mpath href={`#path-${id}`} />
        </animateMotion>
      </circle>
      <path id={`path-${id}`} d={`M${x1},${y1} L${x2},${y2}`} fill="none" />
    </g>
  );
}
