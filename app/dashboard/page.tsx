'use client';

import { useEffect, useState, useMemo } from 'react';
import { StatCards } from '@/components/dashboard/StatCards';
import { CollisionAlertsPanel } from '@/components/dashboard/CollisionAlertsPanel';
import { RiskAnalyticsCharts } from '@/components/dashboard/RiskAnalyticsCharts';
import { RiskPredictionWidget } from '@/components/dashboard/RiskPredictionWidget';
import { Earth3D } from '@/components/3d/Earth3D';
import { Visualization3DControls } from '@/components/3d/Visualization3DControls';
import { getSystemStatus } from '@/lib/calculations';
import type { Satellite, CollisionAlert, DashboardStats } from '@/lib/types';

export default function DashboardPage() {
  const [satellites, setSatellites] = useState<Satellite[]>([]);
  const [collisionAlerts, setCollisionAlerts] = useState<CollisionAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllOrbits, setShowAllOrbits] = useState(true);
  const [satelliteColor, setSatelliteColor] = useState('#00ffcc');
  const [orbitDensity, setOrbitDensity] = useState(100);
  const [orbitFilter, setOrbitFilter] = useState('ALL');

  const filteredSatellites = useMemo(() => {
    return orbitFilter === 'ALL' 
      ? satellites 
      : satellites.filter(s => s.orbitType === orbitFilter);
  }, [satellites, orbitFilter]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [satRes, collisionRes] = await Promise.all([
          fetch('/api/satellites'),
          fetch('/api/collisions'),
        ]);

        const satData = await satRes.json();
        const collisionData = await collisionRes.json();

        setSatellites(satData.satellites || []);
        setCollisionAlerts(collisionData.collisions || []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();

    // Poll for updates every 5 seconds
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const stats: DashboardStats = {
    activeSatellites: satellites.filter((s) => s.status === 'active').length,
    debrisObjects: satellites.filter((s) => s.status !== 'active').length,
    activeAlerts: collisionAlerts.filter((a) => a.status === 'active').length,
    systemStatus: getSystemStatus(collisionAlerts),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin mb-4">
            <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full" />
          </div>
          <p className="text-muted-foreground">Initializing OrbitalGuard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Stats Overview - Mission Control Header */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">System Status</h2>
          <StatCards stats={stats} />
        </div>

        {/* Main Grid - 3D Visualization + Right Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 3D Earth Visualization - 3/4 width */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex justify-between items-end">
              <h3 className="text-lg font-bold tracking-tight text-foreground">Orbital Map</h3>
              <div className="bg-card/50 border border-border/50 rounded-full p-1 flex">
                {['ALL', 'LEO', 'MEO', 'GEO', 'HEO'].map(type => (
                  <button
                    key={type}
                    onClick={() => setOrbitFilter(type)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-all ${
                      orbitFilter === type 
                        ? 'bg-primary text-primary-foreground shadow-[0_0_10px_rgba(0,255,204,0.4)]' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="glass border rounded-lg overflow-hidden">
              <div className="h-[500px]">
                <Earth3D
                  satellites={filteredSatellites}
                  collisionAlerts={collisionAlerts}
                  showAllOrbits={showAllOrbits}
                  satelliteColor={satelliteColor}
                  orbitDensity={orbitDensity}
                  orbitFilter={orbitFilter}
                />
              </div>
              <div className="p-4 border-t border-border/50">
                <Visualization3DControls
                  showAllOrbits={showAllOrbits}
                  onShowAllOrbitsChange={setShowAllOrbits}
                  satelliteColor={satelliteColor}
                  onSatelliteColorChange={setSatelliteColor}
                  orbitDensity={orbitDensity}
                  onOrbitDensityChange={setOrbitDensity}
                />
              </div>
            </div>
          </div>

          {/* Right Sidebar - Collision Alerts */}
          <div className="space-y-6">
            <CollisionAlertsPanel alerts={collisionAlerts} />
            <RiskPredictionWidget alerts={collisionAlerts} />
          </div>
        </div>

        {/* Bottom Section - Analytics Charts */}
        <div>
          <RiskAnalyticsCharts satellites={satellites} alerts={collisionAlerts} />
        </div>
      </main>
    </div>
  );
}
