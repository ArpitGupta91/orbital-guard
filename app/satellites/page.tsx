'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Search, Info } from 'lucide-react';
import type { Satellite } from '@/lib/types';

export default function SatellitesPage() {
  const [satellites, setSatellites] = useState<Satellite[]>([]);
  const [filteredSatellites, setFilteredSatellites] = useState<Satellite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [orbitFilter, setOrbitFilter] = useState('ALL');
  const [displayCount, setDisplayCount] = useState(50);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/satellites');
        const data = await res.json();
        setSatellites(data.satellites || []);
        setFilteredSatellites(data.satellites || []);
      } catch (error) {
        console.error('Failed to fetch satellites:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    const filtered = satellites.filter((sat) => {
      const matchesSearch = sat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            sat.satelliteId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            sat.country?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesOrbit = orbitFilter === 'ALL' || sat.orbitType === orbitFilter;
      return matchesSearch && matchesOrbit;
    });
    setFilteredSatellites(filtered);
    setDisplayCount(50); // Reset display count on new search/filter
  }, [searchTerm, orbitFilter, satellites]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="glass sticky top-0 z-50 border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-5 h-5" />
            Back
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Satellite Catalog</h1>
          <div className="text-sm text-muted-foreground">
            {Math.min(displayCount, filteredSatellites.length)} of {filteredSatellites.length} shown ({satellites.length} total)
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Search & Filters */}
        <div className="mb-8 space-y-4">
          <div className="glass border rounded-lg p-4 flex items-center gap-3">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, ID, or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent text-foreground placeholder-muted-foreground outline-none"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            {['ALL', 'LEO', 'MEO', 'GEO', 'HEO'].map(type => (
              <button
                key={type}
                onClick={() => setOrbitFilter(type)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                  orbitFilter === type 
                    ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(0,255,204,0.5)]' 
                    : 'glass border border-border/50 text-muted-foreground hover:border-primary/50'
                }`}
              >
                {type} Orbit
              </button>
            ))}
          </div>
        </div>

        {/* Satellites Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin mb-4">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full" />
            </div>
            <p className="text-muted-foreground">Loading satellites...</p>
          </div>
        ) : filteredSatellites.length === 0 ? (
          <div className="glass border rounded-lg p-12 text-center">
            <p className="text-muted-foreground">No satellites found matching your search.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSatellites.slice(0, displayCount).map((sat) => (
                <Link key={sat.satelliteId} href={`/satellites/${sat.satelliteId}`}>
                  <div className="glass border hover:border-primary/50 glass-hover rounded-lg p-6 group cursor-pointer h-full relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg" />
                    
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-foreground text-lg line-clamp-1">{sat.name}</h3>
                          <p className="text-xs text-muted-foreground font-mono mt-1">{sat.satelliteId}</p>
                        </div>
                        <Info className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Country</span>
                          <span className="font-semibold text-foreground">{sat.country || 'Unknown'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status</span>
                          <span className={`font-semibold ${sat.status === 'active' ? 'text-primary' : 'text-muted-foreground'}`}>
                            {sat.status || 'Unknown'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Altitude</span>
                          <span className="font-mono font-semibold text-foreground">{sat.altitude?.toFixed(0) || 'N/A'} km</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <span className="text-xs font-semibold text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                          View Details →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {filteredSatellites.length > displayCount && (
              <div className="mt-12 text-center">
                <button
                  onClick={() => setDisplayCount(prev => prev + 50)}
                  className="px-8 py-3 glass border border-primary/30 hover:border-primary text-primary font-bold rounded-lg transition-all transform hover:scale-105"
                >
                  Load More Satellites
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
