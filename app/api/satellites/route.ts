import { normalizeCelesTrakData, fetchCelesTrakSatellites } from '@/lib/services/satelliteService';
import { mockSatellites } from '@/lib/mockData';

export async function GET() {
  try {
    // Try to fetch real satellite data from CelesTrak
    const celestrakData = await fetchCelesTrakSatellites();
    
    // If CelesTrak returns data, use it; otherwise use mock
    const satellites = celestrakData.length > 0 
      ? normalizeCelesTrakData(celestrakData)
      : mockSatellites;

    return Response.json({
      satellites,
      timestamp: new Date().toISOString(),
      source: celestrakData.length > 0 ? 'celestrak' : 'mock',
      count: satellites.length,
    });
  } catch (error) {
    console.error('Satellite API error:', error);
    
    // Always fallback to mock data on error
    return Response.json({
      satellites: mockSatellites,
      timestamp: new Date().toISOString(),
      source: 'mock',
      count: mockSatellites.length,
      warning: 'Using mock data due to API error',
    });
  }
}
