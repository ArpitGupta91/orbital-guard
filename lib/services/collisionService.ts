import { Satellite, CollisionAlert } from '../types';

interface CloseApproach {
  satelliteA: string;
  satelliteB: string;
  distance: number; // km
  relativeVelocity: number; // km/s
}

/**
 * Detect close approaches between satellites
 * Uses Broad-phase Spatial Partitioning (altitude binning) for O(N) performance scaling
 */
export function detectCloseApproaches(
  satellites: Satellite[],
  distanceThresholdKm: number = 5 // Reduced from 50 to realistic 5 km
): CloseApproach[] {
  // Broad-phase: Bin satellites by altitude (50km bins)
  const bins = new Map<number, Satellite[]>();
  const binSize = 50;
  
  for (const sat of satellites) {
    const binKey = Math.floor(sat.altitude / binSize);
    if (!bins.has(binKey)) bins.set(binKey, []);
    bins.get(binKey)!.push(sat);
  }
  
  const closeApproaches: CloseApproach[] = [];
  const binKeys = Array.from(bins.keys());

  const checkPair = (sat1: Satellite, sat2: Satellite) => {
    // Calculate distance between satellites in 3D space
    const dx = sat2.position.x - sat1.position.x;
    const dy = sat2.position.y - sat1.position.y;
    const dz = sat2.position.z - sat1.position.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    // Only include truly close approaches
    if (distance < distanceThresholdKm && distance > 0) {
      const relativeVelocity = Math.abs((sat2.velocity || 0) - (sat1.velocity || 0));
      closeApproaches.push({
        satelliteA: sat1.satelliteId,
        satelliteB: sat2.satelliteId,
        distance,
        relativeVelocity,
      });
    }
  };

  for (const currentKey of binKeys) {
    const currentSats = bins.get(currentKey)!;
    
    // 1. Check within current bin
    for (let i = 0; i < currentSats.length; i++) {
      for (let j = i + 1; j < currentSats.length; j++) {
        checkPair(currentSats[i], currentSats[j]);
      }
    }
    
    // 2. Check against strictly adjacent altitude bins (above)
    const nextBinKey = currentKey + 1;
    if (bins.has(nextBinKey)) {
      const nextSats = bins.get(nextBinKey)!;
      for (const s1 of currentSats) {
        for (const s2 of nextSats) {
          checkPair(s1, s2);
        }
      }
    }
  }

  return closeApproaches;
}

/**
 * Calculate risk score for a close approach
 * More realistic scoring: only high when distance is very small (< 1km)
 */
export function calculateRiskScore(
  closestDistance: number,
  relativeVelocity: number,
  orbitIntersectionAngle?: number
): number {
  // Distance component: exponential decay from collision point
  // Critical only at very close range (< 1 km)
  let distanceScore = 0;
  if (closestDistance < 0.5) {
    distanceScore = 100; // Imminent collision
  } else if (closestDistance < 1) {
    distanceScore = 75; // Very close
  } else if (closestDistance < 2) {
    distanceScore = 50; // Close but manageable
  } else if (closestDistance < 5) {
    distanceScore = 25; // Moderate distance
  } else {
    distanceScore = 5; // Very far, minimal risk
  }

  // Velocity component: high velocity increases risk (0-20 points max)
  const velocityFactor = Math.min(1, relativeVelocity / 15);
  const velocityScore = velocityFactor * 20;

  // Orbit intersection angle: more aligned orbits = higher risk (0-10 points)
  let angleScore = 0;
  if (orbitIntersectionAngle !== undefined) {
    const angleNormalized = Math.max(0, 1 - (orbitIntersectionAngle / 90));
    angleScore = angleNormalized * 10;
  }

  const totalScore = Math.round(distanceScore + velocityScore + angleScore);
  return Math.min(100, Math.max(0, totalScore));
}

/**
 * Generate collision alerts from close approaches
 */
export function generateCollisionAlerts(
  closeApproaches: CloseApproach[],
  satelliteMap: Map<string, Satellite>
): CollisionAlert[] {
  return closeApproaches.map((approach, index) => {
    const riskScore = calculateRiskScore(approach.distance, approach.relativeVelocity);

    // Determine status based on risk score - stricter thresholds
    let status: 'active' | 'monitoring' | 'resolved' = 'resolved';
    if (riskScore > 75) {
      status = 'active';
    } else if (riskScore > 40) {
      status = 'monitoring';
    }

    // Estimate collision time based on distance and relative velocity
    let predictedCollisionTime: Date | undefined;
    if (approach.relativeVelocity > 0 && approach.distance < 1) {
      const timeToCollisionHours = approach.distance / (approach.relativeVelocity * 3600);
      if (timeToCollisionHours < 24 && riskScore > 60) {
        predictedCollisionTime = new Date(
          Date.now() + timeToCollisionHours * 60 * 60 * 1000
        );
      }
    }

    return {
      alertId: `ALERT-${Date.now()}-${index}`,
      satelliteA: approach.satelliteA,
      satelliteB: approach.satelliteB,
      closestDistance: Math.round(approach.distance * 100) / 100,
      relativeVelocity: Math.round(approach.relativeVelocity * 1000) / 1000,
      riskScore,
      timestamp: new Date().toISOString(),
      status,
      predictedCollisionTime: predictedCollisionTime?.toISOString(),
    };
  });
}

/**
 * Categorize risk level based on score
 * More conservative thresholds
 */
export function getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score < 25) return 'low';
  if (score < 50) return 'medium';
  if (score < 75) return 'high';
  return 'critical';
}

/**
 * Generate a maneuver recommendation for an active collision alert
 */
export function generateManeuverRecommendation(alert: CollisionAlert) {
  const riskLevel = getRiskLevel(alert.riskScore);
  
  if (riskLevel === 'low') return null;

  // Simple logic to suggest a maneuver based on relative velocity and risk
  const isHighVelocity = alert.relativeVelocity > 10;
  const maneuverType = isHighVelocity ? 'retrograde' : 'prograde';
  const deltaV = alert.riskScore / 10; // Simple heuristic: 1-10 m/s
  
  return {
    type: maneuverType,
    deltaV: Math.round(deltaV * 100) / 100,
    description: `${maneuverType.toUpperCase()} burn of ${deltaV.toFixed(2)} m/s to increase radial separation.`,
    effectiveness: Math.min(100, 150 - alert.riskScore), // Higher risk = harder to resolve
  };
}
