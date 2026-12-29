import { getPlacementOnRoute, getRouteLength, getTurn, type LngLat } from "./motion";

// Pure maths, like motion.ts: how one lap of a route goes in time

const STEP = 10; // metres between two rows of the table
const ACCELERATION = 1.5; // m/s per second, also for braking
const STOP_DISTANCE = 1500; // metres between two stops
const STOP_SECONDS = 20;

type Row = { seconds: number; metres: number; speed: number }; // speed in m/s

function getCornerSpeed(turn: number) {
    if (turn > 45) return 15 / 3.6;
    if (turn > 15) return 30 / 3.6;
    return Infinity;
}

// A lap starts and ends with a stop, so the next lap goes on without a jump
export function createTimetable(route: LngLat[], topSpeed: number): Row[] {
    const length = getRouteLength(route);
    const count = Math.ceil(length / STEP);
    const step = length / count;
    const stops = Math.max(1, Math.round(length / STOP_DISTANCE));
    const stopRows = new Set(
        Array.from({ length: stops + 1 }, (_, i) => Math.round((count * i) / stops)),
    );

    // The highest speed at each row: 0 at a stop, slow in a corner
    const headings = Array.from(
        { length: count + 1 },
        (_, i) => getPlacementOnRoute(route, i * step).heading,
    );
    const speeds = headings.map((heading, i) => {
        if (stopRows.has(i)) return 0;
        const turnBefore = Math.abs(getTurn(headings[i - 1], heading));
        const turnAfter = Math.abs(getTurn(heading, headings[i + 1]));
        return Math.min(topSpeed / 3.6, getCornerSpeed(Math.max(turnBefore, turnAfter)));
    });

    // From v² = u² + 2as: go forward to limit speeding up, and backward to limit braking
    const gain = 2 * ACCELERATION * step;
    for (let i = 1; i <= count; i++) {
        speeds[i] = Math.min(speeds[i], Math.sqrt(speeds[i - 1] ** 2 + gain));
    }
    for (let i = count - 1; i >= 0; i--) {
        speeds[i] = Math.min(speeds[i], Math.sqrt(speeds[i + 1] ** 2 + gain));
    }

    const rows: Row[] = [{ seconds: 0, metres: 0, speed: 0 }];
    let seconds = 0;
    for (let i = 1; i <= count; i++) {
        seconds += (2 * step) / (speeds[i - 1] + speeds[i]);
        rows.push({ seconds, metres: i * step, speed: speeds[i] });
        if (stopRows.has(i)) {
            // A second row at the same place is the wait
            seconds += STOP_SECONDS;
            rows.push({ seconds, metres: i * step, speed: 0 });
        }
    }
    return rows;
}

export function getLapSeconds(timetable: Row[]) {
    return timetable[timetable.length - 1].seconds;
}

// How far along the route, and how fast, at any time
export function readTimetable(timetable: Row[], seconds: number) {
    const time = seconds % getLapSeconds(timetable);
    const index = timetable.findIndex((row) => row.seconds > time);
    const from = timetable[index - 1];
    const to = timetable[index];

    const passed = time - from.seconds;
    const acceleration = (to.speed - from.speed) / (to.seconds - from.seconds);
    return {
        metres: from.metres + from.speed * passed + (acceleration * passed ** 2) / 2,
        speed: from.speed + acceleration * passed,
        isStopped: from.metres === to.metres,
    };
}
