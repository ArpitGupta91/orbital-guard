'use client';

import dynamic from 'next/dynamic';
import { Satellite, CollisionAlert } from '@/lib/types';

const Earth3DClient = dynamic(() => import('./Earth3DClient'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-slate-900" />,
});

export function Earth3D({
  satellites,
  collisionAlerts,
  showAllOrbits = true,
  satelliteColor = '#00ffcc',
  orbitDensity = 100,
  orbitFilter = 'ALL',
  onVisualizationUpdate,
}: {
  satellites: Satellite[];
  collisionAlerts?: CollisionAlert[];
  showAllOrbits?: boolean;
  satelliteColor?: string;
  orbitDensity?: number;
  orbitFilter?: string;
  onVisualizationUpdate?: (state: { showAllOrbits: boolean; satelliteColor: string; orbitDensity: number }) => void;
}) {
  return (
    <Earth3DClient
      satellites={satellites}
      collisionAlerts={collisionAlerts}
      showAllOrbits={showAllOrbits}
      satelliteColor={satelliteColor}
      orbitDensity={orbitDensity}
      orbitFilter={orbitFilter}
      onVisualizationUpdate={onVisualizationUpdate}
    />
  );
}
