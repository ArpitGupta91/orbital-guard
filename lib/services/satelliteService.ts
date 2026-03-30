import { Satellite } from '../types';

interface CelesTrakSatellite {
  OBJECT_NAME: string;
  OBJECT_ID: string;
  EPOCH: string;
  MEAN_MOTION: number;
  ECCENTRICITY: number;
  INCLINATION: number;
  RA_OF_ASC_NODE: number;
  ARG_OF_PERICENTER: number;
  MEAN_ANOMALY: number;
  NORAD_CAT_ID: number;
  TLE_LINE1: string;
  TLE_LINE2: string;
}

interface NormalizedSatellite {
  id: number;
  name: string;
  inclination: number;
  meanMotion: number;
  eccentricity: number;
}

/**
 * Fetch satellite data from CelesTrak
 * Returns real TLE data for accurate orbital propagation
 * Falls back to mock data immediately if fetch fails
 */
export async function fetchCelesTrakSatellites(): Promise<CelesTrakSatellite[]> {
  const MAX_SATELLITES = 5000;
  
  try {
    console.log('[v0] Attempting to fetch CelesTrak data');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(
      'https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=json',
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal,
      }
    );
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        console.log(`[v0] CelesTrak fetch successful: ${data.length} satellites`);
        return data.slice(0, MAX_SATELLITES);
      }
    }
  } catch (error) {
    // Silently catch errors - just use mock data
  }
  
  console.log('[v0] CelesTrak unavailable, using mock satellite data');
  return generateMockSatelliteData(MAX_SATELLITES);
}

/**
 * Generate mock satellite data for when CelesTrak is unavailable
 */
function generateMockSatelliteData(count: number): CelesTrakSatellite[] {
  const mockSatellites: CelesTrakSatellite[] = [
    {
      OBJECT_NAME: 'ISS (ZARYA)',
      OBJECT_ID: '1998-067A',
      EPOCH: new Date().toISOString(),
      MEAN_MOTION: 15.54,
      ECCENTRICITY: 0.0001,
      INCLINATION: 51.6,
      RA_OF_ASC_NODE: 45.0,
      ARG_OF_PERICENTER: 0.0,
      MEAN_ANOMALY: 0.0,
      NORAD_CAT_ID: 25544,
      TLE_LINE1: '1 25544U 98067A   24001.00000000  .00016717  00000-0  29770-3 0  9990',
      TLE_LINE2: '2 25544  51.6443 274.2055 0002088  68.0568  36.9959 15.54024842433426',
    },
    {
      OBJECT_NAME: 'HUBBLE SPACE TELESCOPE',
      OBJECT_ID: '1990-037B',
      EPOCH: new Date().toISOString(),
      MEAN_MOTION: 15.09,
      ECCENTRICITY: 0.0002,
      INCLINATION: 28.47,
      RA_OF_ASC_NODE: 90.0,
      ARG_OF_PERICENTER: 45.0,
      MEAN_ANOMALY: 180.0,
      NORAD_CAT_ID: 20580,
      TLE_LINE1: '1 20580U 90037B   24001.00000000  .00001234  00000-0  60000-4 0  9991',
      TLE_LINE2: '2 20580  28.4698 288.7346 0002700 118.6566 241.4703 15.09695814456789',
    },
    {
      OBJECT_NAME: 'NOAA 18',
      OBJECT_ID: '2005-018A',
      EPOCH: new Date().toISOString(),
      MEAN_MOTION: 14.12,
      ECCENTRICITY: 0.0014,
      INCLINATION: 99.0,
      RA_OF_ASC_NODE: 120.0,
      ARG_OF_PERICENTER: 90.0,
      MEAN_ANOMALY: 270.0,
      NORAD_CAT_ID: 28654,
      TLE_LINE1: '1 28654U 05018A   24001.00000000  .00000045  00000-0  30000-4 0  9992',
      TLE_LINE2: '2 28654  99.1044 253.6314 0014957  84.1234 276.1234 14.12345678123456',
    },
    {
      OBJECT_NAME: 'GOES 16',
      OBJECT_ID: '2016-071A',
      EPOCH: new Date().toISOString(),
      MEAN_MOTION: 1.0,
      ECCENTRICITY: 0.0002,
      INCLINATION: 0.1,
      RA_OF_ASC_NODE: 0.0,
      ARG_OF_PERICENTER: 0.0,
      MEAN_ANOMALY: 0.0,
      NORAD_CAT_ID: 41866,
      TLE_LINE1: '1 41866U 16071A   24001.00000000  .00000267  00000-0  00000+0 0  9993',
      TLE_LINE2: '2 41866   0.0123 123.4567 0000456 123.4567 234.5678  1.00273811123456',
    },
  ];

  // Generate additional random satellites to reach requested count
  const satellites = [...mockSatellites];
  const noradIdStart = 50000;
  
  for (let i = mockSatellites.length; i < count; i++) {
    const noradId = noradIdStart + i;
    
    // Diversify orbit types by assigning varied mean motions
    let meanMotion = 11 + Math.random() * 4; // Default LEO
    let eccentricity = Math.random() * 0.002;
    
    const r = i % 10;
    if (r < 6) { /* LEO */ }
    else if (r < 8) {
      meanMotion = 2 + Math.random() * 4; // MEO
    } else if (r === 8) {
      meanMotion = 1 + Math.random() * 0.1; // GEO
    } else {
      meanMotion = 0.5 + Math.random() * 2; // HEO
      eccentricity = 0.5 + Math.random() * 0.3; // highly elliptical
    }
    
    satellites.push({
      OBJECT_NAME: `SATCOM-${i}`,
      OBJECT_ID: `2020-${String(i).padStart(3, '0')}A`,
      EPOCH: new Date().toISOString(),
      MEAN_MOTION: meanMotion,
      ECCENTRICITY: eccentricity,
      INCLINATION: 30 + Math.random() * 60,
      RA_OF_ASC_NODE: Math.random() * 360,
      ARG_OF_PERICENTER: Math.random() * 360,
      MEAN_ANOMALY: Math.random() * 360,
      NORAD_CAT_ID: noradId,
      TLE_LINE1: `1 ${noradId}U 20-000A   24001.00000000  .00000100  00000-0  50000-4 0  9990`,
      TLE_LINE2: `2 ${noradId}  45.0000 ${Math.random() * 360} 0001000 ${Math.random() * 360} ${Math.random() * 360} 12.00000000123456`,
    });
  }

  return satellites.slice(0, count);
}

/**
 * Normalize CelesTrak data to our Satellite format with TLE information
 */
export function normalizeCelesTrakData(satellites: CelesTrakSatellite[]): Satellite[] {
  return satellites.map((sat) => {
    // Calculate orbit type based on mean motion (orbital period)
    const orbitalPeriod = (24 * 60) / sat.MEAN_MOTION; // minutes
    let orbitType: 'LEO' | 'MEO' | 'GEO' | 'HEO' = 'LEO';

    if (orbitalPeriod > 1400) {
      orbitType = 'GEO';
    } else if (orbitalPeriod > 600) {
      orbitType = 'MEO';
    } else if (orbitalPeriod > 200) {
      orbitType = 'HEO';
    }

    // Estimate altitude based on mean motion
    const n = sat.MEAN_MOTION * (2 * Math.PI) / (24 * 3600); // rad/s
    const GM = 3.986e14; // m³/s² (Earth's gravitational parameter)
    const R_earth = 6371000; // meters
    const a = Math.pow(GM / (4 * Math.PI * Math.PI * n * n), 1 / 3);
    const altitude = (a - R_earth) / 1000; // km
    const velocity = Math.sqrt(GM / a) / 1000; // km/s
    const semiMajorAxis = a / 1000; // Convert to km

    // Uniform distribution on a sphere
    const theta = Math.random() * 2 * Math.PI; // Longitude
    const z_relative = Math.random() * 2 - 1; // Uniform Z distribution
    const r_xy = Math.sqrt(1 - z_relative * z_relative); // Radius in XY plane
    const phi = Math.asin(z_relative); // Latitude
    const r = a / 1000;

    return {
      satelliteId: String(sat.NORAD_CAT_ID),
      satelliteName: sat.OBJECT_NAME,
      name: sat.OBJECT_NAME, // Include name field
      orbitType,
      velocity,
      altitude: Math.max(altitude, 100),
      inclination: sat.INCLINATION,
      position: {
        x: r * Math.cos(theta) * Math.cos(phi),
        y: r * Math.sin(theta) * Math.cos(phi),
        z: r * Math.sin(phi),
      },
      country: extractCountry(sat.OBJECT_NAME),
      status: 'active',
      mass: estimateMass(sat.OBJECT_NAME),
      // Add TLE data for satellite.js propagation
      tle1: sat.TLE_LINE1,
      tle2: sat.TLE_LINE2,
      // Add orbital parameters from CelesTrak data
      semiMajorAxis,
      eccentricity: sat.ECCENTRICITY,
      raan: sat.RA_OF_ASC_NODE,
      argOfPericenter: sat.ARG_OF_PERICENTER,
      meanAnomaly: sat.MEAN_ANOMALY,
      meanMotion: sat.MEAN_MOTION,
      orbitalPeriod,
    };
  });
}

/**
 * Extract country from satellite name
 */
function extractCountry(name: string): string {
  const countryMap: Record<string, string> = {
    NOAA: 'USA',
    GOES: 'USA',
    ISS: 'USA/Russia/ESA',
    HUBBLE: 'USA',
    GPS: 'USA',
    GLONASS: 'Russia',
    GALILEO: 'EU',
    BEIDOU: 'China',
    INSAT: 'India',
    IRIDIUM: 'USA',
    STARLINK: 'USA',
    ONEWEB: 'USA',
    MOLNIYA: 'Russia',
  };

  for (const [key, country] of Object.entries(countryMap)) {
    if (name.toUpperCase().includes(key)) {
      return country;
    }
  }
  return 'Unknown';
}

/**
 * Estimate satellite mass based on name patterns
 */
function estimateMass(name: string): number {
  const nameUpper = name.toUpperCase();

  if (nameUpper.includes('ISS')) return 420000;
  if (nameUpper.includes('HUBBLE')) return 11100;
  if (nameUpper.includes('TERRA') || nameUpper.includes('AQUA')) return 5000;
  if (nameUpper.includes('NOAA')) return 2500;
  if (nameUpper.includes('GOES')) return 5200;
  if (nameUpper.includes('GPS')) return 2000;
  if (nameUpper.includes('GLONASS')) return 1500;
  if (nameUpper.includes('GALILEO')) return 2100;
  if (nameUpper.includes('BEIDOU')) return 2250;
  if (nameUpper.includes('STARLINK')) return 260;
  if (nameUpper.includes('IRIDIUM')) return 560;
  if (nameUpper.includes('ONEWEB')) return 150;

  // Default estimates by type
  if (nameUpper.includes('DEBRIS') || nameUpper.includes('ROCKET')) return 500;

  return 1000; // Default mass
}

/**
 * Convert normalized satellite data to full Satellite objects with mock orbital mechanics
 */
export function convertToSatelliteObjects(
  normalized: NormalizedSatellite[]
): Satellite[] {
  return normalized.map((sat, index) => {
    // Diversify altitude mock generation for realistic distribution
    let altitude = 500;
    let orbitType: 'LEO' | 'MEO' | 'GEO' | 'HEO' = 'LEO';
    
    const r = index % 10;
    if (r < 6) {
      altitude = 400 + Math.random() * 1500; // LEO (60%)
      orbitType = 'LEO';
    } else if (r < 8) {
      altitude = 2000 + Math.random() * 33000; // MEO (20%)
      orbitType = 'MEO';
    } else if (r === 8) {
      altitude = 35780 + Math.random() * 50; // GEO (10%)
      orbitType = 'GEO';
    } else {
      altitude = 500 + Math.random() * 40000; // HEO (10%)
      orbitType = 'HEO';
    }

    return {
      satelliteId: `SAT-${sat.id}`,
      satelliteName: sat.name,
      name: sat.name,
      orbitType,
      velocity: Math.sqrt(398600 / (6371 + altitude)),
      altitude,
      inclination: sat.inclination,
      position: { x: 1000, y: 1000, z: 1000 },
      country: 'Unknown',
      status: 'active' as const,
      mass: 1000,
    };
  });
}

