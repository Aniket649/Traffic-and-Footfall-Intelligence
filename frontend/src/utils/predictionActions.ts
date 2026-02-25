export interface PredictionAction {
  action: string;
  icon: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export function getPredictionAction(riskScore: number, zoneName: string): PredictionAction {
  if (riskScore >= 85) {
    return {
      action: 'Trigger crowd safety alert immediately',
      icon: '🚨',
      severity: 'critical',
    };
  } else if (riskScore >= 70) {
    if (zoneName.toLowerCase().includes('shuttle') || zoneName.toLowerCase().includes('gate')) {
      return {
        action: 'Dispatch extra shuttle to reduce load',
        icon: '🚌',
        severity: 'high',
      };
    }
    return {
      action: 'Open additional access gate',
      icon: '🚪',
      severity: 'high',
    };
  } else if (riskScore >= 50) {
    return {
      action: 'Monitor closely — surge expected',
      icon: '👁️',
      severity: 'medium',
    };
  } else {
    return {
      action: 'No action required — flow is normal',
      icon: '✅',
      severity: 'low',
    };
  }
}

export function getConfidence(riskScore: number): number {
  // Higher risk = higher confidence in prediction (more data points)
  return Math.round(72 + (riskScore / 100) * 22);
}
