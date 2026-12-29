import { getPlacementOnRoute, getRouteLength } from "./motion";
import { ROUTES } from "./routes";
import type { Vehicle } from "./vehicles";

const VEHICLES_PER_ROUTE = 5;
const RESPONSE_TIME = 150; // ms, to feel like a network

// What the server knows about a vehicle. It never changes: the clock does the rest.
// The odd numbers only spread the values, so that the vehicles do not all act the same.
const PLANS = ROUTES.flatMap((route, routeIndex) =>
    Array.from({ length: VEHICLES_PER_ROUTE }, (_, i) => {
        const index = routeIndex * VEHICLES_PER_ROUTE + i;
        const isCar = index % 3 === 0;
        const number = String(index + 1).padStart(2, "0");
        return {
            id: `${isCar ? "C" : "M"}-${number}`,
            kind: isCar ? ("car" as const) : ("motorbike" as const),
            route,
            startMetres: (getRouteLength(route.points) * i) / VEHICLES_PER_ROUTE,
            speed: route.speed - ((index * 7) % 15), // km/h
            isOffline: index % 10 === 7,
            driveSeconds: 60 + ((index * 13) % 60),
            stopSeconds: 15 + ((index * 11) % 30),
            clockOffset: index * 37, // seconds, or many vehicles would stop at the same time
        };
    }),
);
type Plan = (typeof PLANS)[number];

// The same time always gives the same answer, so there is no state to keep
function getVehicleAt(plan: Plan, now: number): Vehicle {
    const { id, kind, route, startMetres, speed, driveSeconds, stopSeconds } = plan;
    const base = { id, kind, areaId: route.areaId };

    if (plan.isOffline) {
        return { ...base, ...getPlacementOnRoute(route.points, startMetres), status: "offline" };
    }

    // Drive, stop, drive again: count the seconds of driving since 1970
    const seconds = now + plan.clockOffset;
    const cycleSeconds = driveSeconds + stopSeconds;
    const fullCycles = Math.floor(seconds / cycleSeconds);
    const secondsInCycle = seconds % cycleSeconds;
    const drivenSeconds =
        fullCycles * driveSeconds + Math.min(secondsInCycle, driveSeconds);

    const metres = startMetres + drivenSeconds * (speed / 3.6);
    const placement = getPlacementOnRoute(route.points, metres);

    return secondsInCycle < driveSeconds
        ? { ...base, ...placement, status: "moving", speed }
        : { ...base, ...placement, status: "stopped" };
}

// Stands in for a real API. Only this function has to change when there is one.
export async function fetchVehicles(): Promise<Vehicle[]> {
    await new Promise((resolve) => setTimeout(resolve, RESPONSE_TIME));
    const now = Date.now() / 1000;
    return PLANS.map((plan) => getVehicleAt(plan, now));
}
