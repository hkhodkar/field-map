// Pure maths for moving vehicles. No map and no React here.

export type LngLat = [number, number];
export type Placement = { position: LngLat; heading: number }; // degrees, 0 is north, 90 is east

const METRES_PER_DEGREE = 111_320; // of latitude

// How far b is from a, in metres. Treats the earth as flat, which is fine inside one city.
function getOffset(a: LngLat, b: LngLat) {
    const midLat = ((a[1] + b[1]) / 2) * (Math.PI / 180);
    return {
        east: (b[0] - a[0]) * METRES_PER_DEGREE * Math.cos(midLat),
        north: (b[1] - a[1]) * METRES_PER_DEGREE,
    };
}

function getDistance(a: LngLat, b: LngLat) {
    const { east, north } = getOffset(a, b);
    return Math.hypot(east, north);
}

function getHeading(a: LngLat, b: LngLat) {
    const { east, north } = getOffset(a, b);
    return (Math.atan2(east, north) * (180 / Math.PI) + 360) % 360;
}

export function getRouteLength(route: LngLat[]) {
    let length = 0;
    for (let i = 1; i < route.length; i++) {
        length += getDistance(route[i - 1], route[i]);
    }
    return length;
}

// A route ends where it starts, so after the last metre the next lap begins
export function getPlacementOnRoute(route: LngLat[], metres: number): Placement {
    let left = metres % getRouteLength(route);

    for (let i = 1; i < route.length; i++) {
        const from = route[i - 1];
        const to = route[i];
        const distance = getDistance(from, to);
        if (left < distance) {
            return {
                position: blendPosition(from, to, left / distance),
                heading: getHeading(from, to),
            };
        }
        left -= distance;
    }
    // Only rounding can bring us here, a hair past the end
    return { position: route[0], heading: getHeading(route[0], route[1]) };
}

// progress goes from 0 (at a) to 1 (at b)
export function blendPosition(a: LngLat, b: LngLat, progress: number): LngLat {
    return [a[0] + (b[0] - a[0]) * progress, a[1] + (b[1] - a[1]) * progress];
}

// The short way round: from 350 to 10 is +20, not -340
export function getTurn(a: number, b: number) {
    return ((b - a + 540) % 360) - 180;
}

export function blendHeading(a: number, b: number, progress: number) {
    return (a + getTurn(a, b) * progress + 360) % 360;
}

// The place some metres straight behind a vehicle
export function stepBack({ position, heading }: Placement, metres: number): LngLat {
    const angle = heading * (Math.PI / 180);
    const metresPerLngDegree =
        METRES_PER_DEGREE * Math.cos(position[1] * (Math.PI / 180));
    return [
        position[0] - (metres * Math.sin(angle)) / metresPerLngDegree,
        position[1] - (metres * Math.cos(angle)) / METRES_PER_DEGREE,
    ];
}
