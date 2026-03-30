'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Earth3D } from '@/components/3d/Earth3D';
import { Visualization3DControls } from '@/components/3d/Visualization3DControls';
import type { Satellite, CollisionAlert } from '@/lib/types';

export default function VisualizationPage() {
  const [satellites, setSatellites] = useState<Satellite[]>([]);
  const [collisionAlerts, setCollisionAlerts] = useState<CollisionAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllOrbits, setShowAllOrbits] = useState(true);
  const [satelliteColor, setSatelliteColor] = useState('#00ffcc');
  const [orbitDensity, setOrbitDensity] = useState(100);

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

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="glass border-b z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-5 h-5" />
            Back to Dashboard
          </Link>
          <h1 className="text-xl font-bold text-foreground">3D Space Visualization</h1>
          <div className="text-sm text-muted-foreground">
            {satellites.length} Satellites
          </div>
        </div>
      </div>

      {/* Main Visualization */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full flex flex-col">
          {/* 3D Earth - Takes up most space */}
          <div className="flex-1 min-h-0 relative">
            {loading ? (
              <div className="h-full flex items-center justify-center bg-background">
                <div className="text-center">
                  <div className="inline-block animate-spin mb-4">
                    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full" />
                  </div>
                  <p className="text-muted-foreground">Loading 3D visualization...</p>
                </div>
              </div>
            ) : (
              <Earth3D
                satellites={satellites}
                collisionAlerts={collisionAlerts}
                showAllOrbits={showAllOrbits}
                satelliteColor={satelliteColor}
                orbitDensity={orbitDensity}
              />
            )}
          </div>

          {/* Controls - Fixed bottom */}
          <div className="glass border-t p-6 backdrop-blur-md">
            <div className="max-w-7xl mx-auto">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Visualization Controls</p>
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
      </div>
    </div>
  );
}
