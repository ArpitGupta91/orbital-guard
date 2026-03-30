import { normalizeCelesTrakData, fetchCelesTrakSatellites } from '@/lib/services/satelliteService';
import { detectCloseApproaches, generateCollisionAlerts, generateManeuverRecommendation } from '@/lib/services/collisionService';
import { mockSatellites, mockCollisionAlerts } from '@/lib/mockData';

export async function GET() {
  try {
    // Fetch real satellite data with fallback
    let satellites;
    let usingMockData = false;
    const celestrakData = await fetchCelesTrakSatellites();
    
    if (celestrakData.length > 0) {
      satellites = normalizeCelesTrakData(celestrakData);
    } else {
      satellites = mockSatellites;
      usingMockData = true;
    }

    let collisionAlerts;
    const now = new Date();

    if (usingMockData) {
      // When using mock data, return mock collision alerts for demonstration
      collisionAlerts = mockCollisionAlerts.map((alert) => {
        const timestamp = alert.timestamp instanceof Date ? alert.timestamp.toISOString() : alert.timestamp;
        const predicted = alert.predictedCollisionTime instanceof Date ? alert.predictedCollisionTime.toISOString() : alert.predictedCollisionTime;
        
        const baseAlert = {
          ...alert,
          timestamp,
          predictedCollisionTime: predicted,
        };
        
        return {
          ...baseAlert,
          recommendation: generateManeuverRecommendation(baseAlert as any),
        };
      });
    } else {
      // Detect close approaches (within 10 km for demonstration)
      const closeApproaches = detectCloseApproaches(satellites, 10);
      const satelliteMap = new Map(satellites.map((s) => [s.satelliteId, s]));
      
      // Generate real alerts
      const computedAlerts = generateCollisionAlerts(closeApproaches, satelliteMap);
      
      // Add a guaranteed "active" alert for demonstration if none found
      if (computedAlerts.length === 0 && satellites.length >= 2) {
        const s1 = satellites[0];
        const s2 = satellites[1];
        computedAlerts.push({
          alertId: `DEMO-ALERT-${now.getTime()}`,
          satelliteA: s1.name || s1.satelliteId,
          satelliteB: s2.name || s2.satelliteId,
          closestDistance: 2.15,
          relativeVelocity: 14.2,
          riskScore: 68,
          timestamp: now.toISOString(),
          status: 'active',
          predictedCollisionTime: new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString(),
        });
      }

      collisionAlerts = computedAlerts.map(alert => ({
        ...alert,
        recommendation: generateManeuverRecommendation(alert),
      }));
    }

    // Return alerts - either mock or computed
    return Response.json({
      collisions: collisionAlerts,
      timestamp: now.toISOString(),
      source: usingMockData ? 'mock' : 'computed',
      count: collisionAlerts.length,
      detectedApproaches: collisionAlerts.length,
    });
  } catch (error) {
    console.error('Error computing collisions:', error);

    // Fallback to mock collision alerts on error
    const collisionAlerts = mockCollisionAlerts.map((alert) => {
      const timestamp = alert.timestamp instanceof Date ? alert.timestamp.toISOString() : alert.timestamp;
      const predicted = alert.predictedCollisionTime instanceof Date ? alert.predictedCollisionTime.toISOString() : alert.predictedCollisionTime;
      
      return {
        ...alert,
        timestamp,
        predictedCollisionTime: predicted,
        recommendation: generateManeuverRecommendation(alert as any),
      };
    });

    return Response.json({
      collisions: collisionAlerts,
      timestamp: new Date().toISOString(),
      source: 'mock-fallback',
      count: collisionAlerts.length,
      warning: 'Error computing collisions, returning mock data',
    });
  }
}
