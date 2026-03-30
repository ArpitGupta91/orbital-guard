'use client';

import { Orbit, Menu, Sun, Moon, Zap } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';

export function TopNav() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [systemStatus] = useState('operational');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="glass sticky top-0 z-50 border-b">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg glow-cyan">
              <Orbit className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">OrbitalGuard AI</h1>
              <p className="text-xs text-muted-foreground">Mission Control Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2 glass rounded-lg border border-primary/50">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse glow-pulse" />
                <span className="text-sm font-medium text-primary">Live</span>
              </div>
            </div>
            <button className="p-2 hover:bg-primary/10 rounded-lg transition">
              <Menu className="w-6 h-6 text-foreground" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass sticky top-0 z-50 border-b">
      <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg glow-cyan">
            <Orbit className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">OrbitalGuard AI</h1>
            <p className="text-xs text-muted-foreground">Mission Control Dashboard</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground px-4 py-2 glass rounded-lg border border-border/50">
          <Zap className="w-4 h-4 text-primary" />
          <span>System: <span className="text-primary font-semibold">{systemStatus.toUpperCase()}</span></span>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-4 py-2 glass rounded-lg border border-primary/50">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse glow-pulse" />
              <span className="text-sm font-medium text-primary">Live</span>
            </div>
          </div>
          
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 hover:bg-primary/10 rounded-lg transition glass border border-border/30"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-primary" />
            ) : (
              <Moon className="w-5 h-5 text-primary" />
            )}
          </button>
          
          <button className="p-2 hover:bg-primary/10 rounded-lg transition glass border border-border/30">
            <Menu className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}
