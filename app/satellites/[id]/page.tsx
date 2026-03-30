'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ChevronLeft, MapPin, Clock, Activity, Database } from 'lucide-react';
import type { Satellite } from '@/lib/types';

interface SatelliteDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function SatelliteDetailsPage({ params }: SatelliteDetailsPageProps) {
  const { id } = use(params);
  const [satellite, setSatellite] = useState<Satellite | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/satellites');
        const data = await res.json();
        const sat = data.satellites?.find((s: Satellite) => s.satelliteId === id);
        setSatellite(sat || null);
      } catch (error) {
        console.error('Failed to fetch satellite:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin mb-4">
            <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full" />
          </div>
          <p className="text-muted-foreground">Loading satellite data...</p>
        </div>
      </div>
    );
  }

  if (!satellite) {
    return (
      <div className="min-h-screen bg-background">
        <div className="glass border-b">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <Link href="/satellites" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="w-5 h-5" />
              Back to Catalog
            </Link>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-6 py-12 text-center">
          <p className="text-muted-foreground text-lg">Satellite not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="glass border-b sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/satellites" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-5 h-5" />
            Back to Catalog
          </Link>
          <h1 className="text-2xl font-bold text-foreground">{satellite.name}</h1>
          <div className="w-8" />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Hero Section */}
        <div className="glass border rounded-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-4">{satellite.name}</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Satellite ID (NORAD)</p>
                  <p className="font-mono font-bold text-primary text-lg">{satellite.satelliteId}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Launch Country</p>
                  <p className="font-semibold text-foreground text-lg">{satellite.country || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Status</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`w-3 h-3 rounded-full ${satellite.status === 'active' ? 'bg-primary' : 'bg-muted-foreground'} animate-pulse`} />
                    <p className="font-semibold text-foreground capitalize">{satellite.status || 'Unknown'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass border rounded-lg p-4 bg-primary/5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Altitude</p>
                <p className="text-2xl font-bold text-primary">{satellite.altitude?.toFixed(0) || 'N/A'}</p>
                <p className="text-xs text-muted-foreground">kilometers</p>
              </div>
              <div className="glass border rounded-lg p-4 bg-accent/5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Speed</p>
                <p className="text-2xl font-bold text-accent">{satellite.velocity ? satellite.velocity.toFixed(2) : 'N/A'}</p>
                <p className="text-xs text-muted-foreground">km/s</p>
              </div>
              <div className="glass border rounded-lg p-4 bg-primary/5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Period</p>
                <p className="text-2xl font-bold text-primary">{satellite.orbitalPeriod?.toFixed(1) || 'N/A'}</p>
                <p className="text-xs text-muted-foreground">minutes</p>
              </div>
              <div className="glass border rounded-lg p-4 bg-accent/5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Inclination</p>
                <p className="text-2xl font-bold text-accent">{satellite.inclination?.toFixed(2) || 'N/A'}°</p>
                <p className="text-xs text-muted-foreground">degrees</p>
              </div>
            </div>
          </div>
        </div>

        {/* Orbital Information */}
        <div className="glass border rounded-lg p-8">
          <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Orbital Parameters
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Semi-major Axis</p>
              <p className="text-2xl font-bold text-foreground">{satellite.semiMajorAxis?.toFixed(0) || 'N/A'} km</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Eccentricity</p>
              <p className="text-2xl font-bold text-foreground">{satellite.eccentricity?.toFixed(4) || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Right Ascension of Ascending Node</p>
              <p className="text-2xl font-bold text-foreground">{satellite.raan?.toFixed(2) || 'N/A'}°</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Argument of Perigee</p>
              <p className="text-2xl font-bold text-foreground">{satellite.argOfPerigee?.toFixed(2) || 'N/A'}°</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Mean Anomaly</p>
              <p className="text-2xl font-bold text-foreground">{satellite.meanAnomaly?.toFixed(2) || 'N/A'}°</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Mean Motion</p>
              <p className="text-2xl font-bold text-foreground">{satellite.meanMotion?.toFixed(3) || 'N/A'} rev/day</p>
            </div>
          </div>
        </div>

        {/* Position Information */}
        <div className="glass border rounded-lg p-8">
          <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Current Position
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">X Position</p>
              <p className="font-mono font-semibold text-foreground">{satellite.position?.x?.toFixed(2) || 'N/A'} km</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Y Position</p>
              <p className="font-mono font-semibold text-foreground">{satellite.position?.y?.toFixed(2) || 'N/A'} km</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Z Position</p>
              <p className="font-mono font-semibold text-foreground">{satellite.position?.z?.toFixed(2) || 'N/A'} km</p>
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="glass border rounded-lg p-8">
          <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            Additional Information
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-border/50">
              <span className="text-muted-foreground">Last Updated</span>
              <span className="font-mono text-sm text-foreground">{new Date().toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-4 border-b border-border/50">
              <span className="text-muted-foreground">Data Source</span>
              <span className="font-semibold text-foreground">CelesTrak TLE Database</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">System Status</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="font-semibold text-primary">Tracked</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
