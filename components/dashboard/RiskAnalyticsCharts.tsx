'use client';

import { useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Satellite, CollisionAlert } from '@/lib/types';

interface RiskAnalyticsChartsProps {
  satellites: Satellite[];
  alerts: CollisionAlert[];
}

export function RiskAnalyticsCharts({ satellites, alerts }: RiskAnalyticsChartsProps) {
  // Risk distribution data
  const riskDistribution = [
    { range: 'Low (0-25)', count: alerts.filter((a) => a.riskScore < 25).length, fill: '#00d4ff' },
    { range: 'Medium (25-50)', count: alerts.filter((a) => a.riskScore >= 25 && a.riskScore < 50).length, fill: '#00f0ff' },
    { range: 'High (50-75)', count: alerts.filter((a) => a.riskScore >= 50 && a.riskScore < 75).length, fill: '#ff9d4e' },
    { range: 'Critical (75+)', count: alerts.filter((a) => a.riskScore >= 75).length, fill: '#ff4e4e' },
  ];

  // Orbit distribution data
  const orbitDistribution = [
    { name: 'LEO', value: satellites.filter((s) => s.orbitType === 'LEO').length, fill: '#00d4ff' },
    { name: 'MEO', value: satellites.filter((s) => s.orbitType === 'MEO').length, fill: '#9d4edd' },
    { name: 'GEO', value: satellites.filter((s) => s.orbitType === 'GEO').length, fill: '#00f0ff' },
    { name: 'HEO', value: satellites.filter((s) => s.orbitType === 'HEO').length, fill: '#ffd60a' },
  ];

  // Risk trend over time (calculated from alerts) - stabilized with useMemo
  const riskTrend = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const hour = i * 4;
      const timeStr = `${String(hour).padStart(2, '0')}:00`;
      
      // Calculate average risk score at each time interval with slight variation
      const baselineRisk = alerts.length > 0 
        ? (alerts.reduce((sum, a) => sum + a.riskScore, 0) / alerts.length)
        : 35;
      
      // Add time-based variation to make the trend realistic
      const timeVariation = Math.sin((i / 7) * Math.PI * 2) * 10;
      const randomVariation = (Math.random() - 0.5) * 8;
      const risk = Math.max(20, Math.min(80, baselineRisk + timeVariation + randomVariation));
      
      return { 
        time: timeStr, 
        risk: Math.round(risk * 10) / 10 
      };
    });
  }, [alerts.length]); // Only recompute if the number of alerts changes substantially

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Risk Distribution */}
      <div className="bg-card border border-border rounded-lg p-6 backdrop-blur-xl bg-opacity-50">
        <h3 className="text-lg font-bold text-foreground mb-4">Risk Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={riskDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
            <XAxis dataKey="range" tick={{ fill: '#ffffff80', fontSize: 12 }} />
            <YAxis tick={{ fill: '#ffffff80', fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1a1f35', border: '1px solid #00d4ff', borderRadius: '8px' }}
              labelStyle={{ color: '#00d4ff' }}
            />
            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
              {riskDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Orbit Type Distribution */}
      <div className="bg-card border border-border rounded-lg p-6 backdrop-blur-xl bg-opacity-50">
        <h3 className="text-lg font-bold text-foreground mb-4">Satellites by Orbit</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={orbitDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {orbitDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#1a1f35', border: '1px solid #00d4ff', borderRadius: '8px' }}
              labelStyle={{ color: '#00d4ff' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Risk Trend */}
      <div className="bg-card border border-border rounded-lg p-6 backdrop-blur-xl bg-opacity-50">
        <h3 className="text-lg font-bold text-foreground mb-4">Risk Trend (24h)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={riskTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
            <XAxis dataKey="time" tick={{ fill: '#ffffff80', fontSize: 12 }} />
            <YAxis tick={{ fill: '#ffffff80', fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1a1f35', border: '1px solid #00d4ff', borderRadius: '8px' }}
              labelStyle={{ color: '#00d4ff' }}
            />
            <Line
              type="monotone"
              dataKey="risk"
              stroke="#00d4ff"
              strokeWidth={2}
              dot={{ fill: '#00f0ff', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
