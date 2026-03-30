'use client';

import { AlertTriangle, Satellite, Zap, Shield } from 'lucide-react';
import { DashboardStats } from '@/lib/types';

interface StatCardsProps {
  stats: DashboardStats;
}

export function StatCards({ stats }: StatCardsProps) {
  const statItems = [
    {
      label: 'Active Satellites',
      value: stats.activeSatellites,
      icon: Satellite,
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10',
    },
    {
      label: 'Space Debris',
      value: stats.debrisObjects,
      icon: Zap,
      color: 'text-orange-400',
      bg: 'bg-orange-400/10',
    },
    {
      label: 'Active Alerts',
      value: stats.activeAlerts,
      icon: AlertTriangle,
      color: 'text-red-400',
      bg: 'bg-red-400/10',
    },
    {
      label: 'System Status',
      value: stats.systemStatus.charAt(0).toUpperCase() + stats.systemStatus.slice(1),
      icon: Shield,
      color: stats.systemStatus === 'operational' ? 'text-green-400' : 'text-yellow-400',
      bg: stats.systemStatus === 'operational' ? 'bg-green-400/10' : 'bg-yellow-400/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="glass border hover:border-primary/50 glass-hover group relative overflow-hidden"
          >
            {/* Glow effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="p-6 relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{item.label}</p>
                  <p className="text-4xl font-bold text-foreground mt-3">{item.value}</p>
                </div>
                <div className={`${item.bg} p-3 rounded-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-6 h-6 ${item.color}`} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
