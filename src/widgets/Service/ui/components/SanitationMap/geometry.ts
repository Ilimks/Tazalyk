import { BASES } from '@/shared/ui/CityMap';
import type { District, MapPoint } from '@/entities/cleaning-map';

const GRID = 24;
const KEEP_CLEAR = 0.02;
const BASE_POINTS: MapPoint[] = BASES.map((base) => [base.lat, base.lon]);

const ringArea = (ring: MapPoint[]) =>
    Math.abs(ring.reduce((sum, [lat, lon], i) => {
        const [nextLat, nextLon] = ring[(i + 1) % ring.length];
        return sum + lon * nextLat - nextLon * lat;
    }, 0)) / 2;

const insideRing = ([lat, lon]: MapPoint, ring: MapPoint[]) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [latI, lonI] = ring[i];
        const [latJ, lonJ] = ring[j];
        if (latI > lat !== latJ > lat && lon < ((lonJ - lonI) * (lat - latI)) / (latJ - latI) + lonI) inside = !inside;
    }
    return inside;
};

const edgeDistance = ([lat, lon]: MapPoint, ring: MapPoint[]) => {
    let best = Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ay, ax] = ring[j];
        const [by, bx] = ring[i];
        const dx = bx - ax;
        const dy = by - ay;
        const t = dx || dy ? Math.max(0, Math.min(1, ((lon - ax) * dx + (lat - ay) * dy) / (dx * dx + dy * dy))) : 0;
        best = Math.min(best, Math.hypot(lon - ax - t * dx, lat - ay - t * dy));
    }
    return best;
};

export const labelPoint = (district: District): MapPoint => {
    const ring = [...district.rings].sort((a, b) => ringArea(b) - ringArea(a))[0];
    const lats = ring.map(([lat]) => lat);
    const lons = ring.map(([, lon]) => lon);
    const [south, north, west, east] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
    let best: MapPoint = ring[0];
    let bestDistance = -1;
    for (let row = 1; row < GRID; row++) {
        for (let col = 1; col < GRID; col++) {
            const point: MapPoint = [south + ((north - south) * row) / GRID, west + ((east - west) * col) / GRID];
            if (!insideRing(point, ring)) continue;
            if (BASE_POINTS.some(([lat, lon]) => Math.hypot(point[0] - lat, point[1] - lon) < KEEP_CLEAR)) continue;
            const distance = edgeDistance(point, ring);
            if (distance > bestDistance) {
                best = point;
                bestDistance = distance;
            }
        }
    }
    return best;
};
