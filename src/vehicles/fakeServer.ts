import { getPlacementOnRoute } from "./motion";
import { ROUTES } from "./routes";
import { createTimetable, getLapSeconds, readTimetable } from "./timetable";
import type { Vehicle } from "./vehicles";

const RESPONSE_TIME = 150; // ms, to feel like a network

// What the server knows about a vehicle. It never changes: the clock does the rest.
const PLANS = ROUTES.flatMap(({ areaId, points, topSpeed, vehicles }) => {
    const timetable = createTimetable(points, topSpeed);
    return Array.from({ length: vehicles }, (_, i) => ({
        areaId,
        points,
        timetable,
        // All vehicles on a route follow the same timetable, spread evenly over the lap
        secondsAhead: (getLapSeconds(timetable) * i) / vehicles,
    }));
}).map((plan, index) => {
    const isCar = index % 3 === 0;
    const number = String(index + 1).padStart(2, "0");
    return {
        ...plan,
        id: `${isCar ? "C" : "M"}-${number}`,
        kind: isCar ? ("car" as const) : ("motorbike" as const),
        isOffline: index % 10 === 7,
    };
});
type Plan = (typeof PLANS)[number];

// The same time always gives the same answer, so there is no state to keep
function getVehicleAt(plan: Plan, now: number): Vehicle {
    const { id, kind, areaId, points, timetable, secondsAhead, isOffline } = plan;

    // An offline vehicle stays where it was at time 0
    const seconds = isOffline ? secondsAhead : now + secondsAhead;
    const { metres, speed, isStopped } = readTimetable(timetable, seconds);
    const base = { id, kind, areaId, ...getPlacementOnRoute(points, metres) };

    if (isOffline) return { ...base, status: "offline" };
    if (isStopped) return { ...base, status: "stopped" };
    return { ...base, status: "moving", speed: speed * 3.6 };
}

// Stands in for a real API. Only this function has to change when there is one.
export async function fetchVehicles(): Promise<Vehicle[]> {
    await new Promise((resolve) => setTimeout(resolve, RESPONSE_TIME));
    const now = Date.now() / 1000;
    return PLANS.map((plan) => getVehicleAt(plan, now));
}
