'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Visualization3DControlsProps {
  showAllOrbits: boolean;
  onShowAllOrbitsChange: (show: boolean) => void;
  satelliteColor: string;
  onSatelliteColorChange: (color: string) => void;
  orbitDensity: number;
  onOrbitDensityChange: (density: number) => void;
}

export function Visualization3DControls({
  showAllOrbits,
  onShowAllOrbitsChange,
  satelliteColor,
  onSatelliteColorChange,
  orbitDensity,
  onOrbitDensityChange,
}: Visualization3DControlsProps) {
  return (
    <Card className="p-4 space-y-4 bg-card/50 backdrop-blur-sm border-border">
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">3D Visualization</h3>

        {/* Orbit Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="show-orbits" className="text-xs text-muted-foreground cursor-pointer">
            Show Satellite Orbits
          </Label>
          <Button
            id="show-orbits"
            variant={showAllOrbits ? 'default' : 'outline'}
            size="sm"
            onClick={() => onShowAllOrbitsChange(!showAllOrbits)}
            className="w-16"
          >
            {showAllOrbits ? 'On' : 'Off'}
          </Button>
        </div>

        {/* Satellite Color Picker */}
        <div className="space-y-2">
          <Label htmlFor="satellite-color" className="text-xs text-muted-foreground">
            Satellite Color
          </Label>
          <div className="flex gap-2 items-center">
            <Input
              id="satellite-color"
              type="color"
              value={satelliteColor}
              onChange={(e) => onSatelliteColorChange(e.target.value)}
              className="w-12 h-8 p-1 cursor-pointer"
            />
            <span className="text-xs text-muted-foreground font-mono">{satelliteColor}</span>
          </div>
        </div>

        {/* Orbit Density */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="orbit-density" className="text-xs text-muted-foreground">
              Orbit Density
            </Label>
            <span className="text-xs font-mono text-primary">{orbitDensity}</span>
          </div>
          <Input
            id="orbit-density"
            type="range"
            min="10"
            max="200"
            value={orbitDensity}
            onChange={(e) => onOrbitDensityChange(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>
    </Card>
  );
}
