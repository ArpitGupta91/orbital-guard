'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Zap, Gauge, Orbit, Satellite as SatelliteIcon, ArrowRight } from 'lucide-react';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const features = [
    {
      icon: Gauge,
      title: 'Real-Time Dashboard',
      description: 'Monitor satellites and collision alerts with live data',
      href: '/dashboard',
      color: 'text-primary',
    },
    {
      icon: Orbit,
      title: '3D Visualization',
      description: 'Explore satellites in 3D space with orbital paths',
      href: '/visualization',
      color: 'text-accent',
    },
    {
      icon: SatelliteIcon,
      title: 'Satellite Catalog',
      description: 'Browse detailed information about tracked satellites',
      href: '/satellites',
      color: 'text-primary',
    },
  ];

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="text-center space-y-6 mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-primary/50">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">AI-Powered Space Defense</span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="text-foreground">Real-Time Satellite</span>
              <br />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">Collision Detection</span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Monitor 30,000+ satellites in real-time, predict collision risks, and protect critical space infrastructure with advanced AI and orbital mechanics.
            </p>

            <div className="flex gap-4 justify-center pt-4">
              <Link href="/dashboard" className="px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-semibold flex items-center gap-2 transition-colors glow-cyan">
                Enter Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/visualization" className="px-8 py-3 glass border hover:border-primary/50 text-foreground rounded-lg font-semibold transition-colors">
                View 3D Space
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="glass border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary">30,000+</p>
              <p className="text-sm text-muted-foreground">Tracked Objects</p>
            </div>
            <div className="glass border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary">Real-Time</p>
              <p className="text-sm text-muted-foreground">Updates</p>
            </div>
            <div className="glass border rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary">99.9%</p>
              <p className="text-sm text-muted-foreground">Uptime</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-foreground mb-4">Powerful Tools</h2>
          <p className="text-muted-foreground mb-12 max-w-2xl">Everything you need to understand and monitor the space environment</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.href} href={feature.href}>
                  <div className="glass border hover:border-primary/50 glass-hover rounded-lg p-6 h-full group cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg" />
                    
                    <div className="relative z-10 space-y-4">
                      <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon className={`w-6 h-6 ${feature.color}`} />
                      </div>
                      
                      <div>
                        <h3 className="font-bold text-foreground text-lg">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{feature.description}</p>
                      </div>

                      <div className="pt-2">
                        <span className="text-sm font-semibold text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                          Explore <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>OrbitalGuard AI - Space Situational Awareness Platform © 2024</p>
        </div>
      </footer>
    </div>
  );
}
