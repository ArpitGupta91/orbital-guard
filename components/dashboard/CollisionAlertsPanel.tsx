'use client';

import { AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { CollisionAlert } from '@/lib/types';
import { formatTimeToCollision, getRiskLevel } from '@/lib/calculations';

interface CollisionAlertsPanelProps {
  alerts: CollisionAlert[];
}

export function CollisionAlertsPanel({ alerts }: CollisionAlertsPanelProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-red-400/20 border-red-400 text-red-200';
      case 'high':
        return 'bg-orange-400/20 border-orange-400 text-orange-200';
      case 'medium':
        return 'bg-yellow-400/20 border-yellow-400 text-yellow-200';
      default:
        return 'bg-blue-400/20 border-blue-400 text-blue-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <AlertCircle className="w-5 h-5 animate-pulse" />;
      case 'resolved':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  return (
    <div className="glass border rounded-lg p-6">
      <h2 className="text-lg font-bold text-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-primary glow-pulse" />
        Collision Alerts
      </h2>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-8 h-8 text-primary mx-auto mb-2 opacity-60" />
            <p className="text-muted-foreground">All systems clear</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const riskLevel = getRiskLevel(alert.riskScore);
            return (
              <div
                key={alert.alertId}
                className={`glass border-l-4 rounded-lg p-4 transition-all duration-300 hover:border-primary/50 ${getRiskColor(riskLevel)} group`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      {getStatusIcon(alert.status)}
                    </div>
                    <span className="font-semibold capitalize text-sm">{alert.status}</span>
                  </div>
                  <span className="text-2xl font-bold text-primary">{alert.riskScore}%</span>
                </div>

                <p className="text-sm font-medium mb-2 truncate">
                  {alert.satelliteA} ↔ {alert.satelliteB}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">Distance</p>
                    <p className="font-mono text-sm font-bold">{alert.closestDistance} km</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground text-xs uppercase tracking-wider">Velocity</p>
                    <p className="font-mono text-sm font-bold">{alert.relativeVelocity.toFixed(2)} km/s</p>
                  </div>
                </div>

                {alert.predictedCollisionTime && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Collision in
                    </p>
                    <p className="font-mono font-bold text-primary text-sm">{formatTimeToCollision(new Date(alert.predictedCollisionTime as any))}</p>
                  </div>
                )}

                {alert.recommendation && (
                  <div className="mt-3 pt-3 border-t border-border/50 bg-primary/5 -mx-4 px-4 pb-1">
                    <p className="text-[10px] text-primary uppercase font-bold tracking-widest mb-2">Avoidance Maneuver</p>
                    <div className="flex items-start gap-2">
                       <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                       <div className="space-y-1">
                         <p className="text-xs text-foreground font-medium leading-tight">
                           {alert.recommendation.description}
                         </p>
                         <div className="flex items-center gap-3 mt-1">
                           <span className="text-[10px] bg-green-400/10 text-green-400 px-1.5 py-0.5 rounded border border-green-400/20">
                             Eff: {alert.recommendation.effectiveness}%
                           </span>
                           <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                             Type: {alert.recommendation.type.toUpperCase()}
                           </span>
                         </div>
                       </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
