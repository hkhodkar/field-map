import type { AreaId } from "../areas/areas";
import type { Placement } from "./motion";

export const KINDS = ["motorbike", "car"] as const;
export type VehicleKind = (typeof KINDS)[number];

export const STATUSES = ["moving", "stopped", "offline"] as const;
export type VehicleStatus = (typeof STATUSES)[number];

// Only a moving vehicle has a speed
export type Vehicle = Placement & {
    id: string;
    kind: VehicleKind;
    areaId: AreaId;
} & (
    | { status: "moving"; speed: number } // km/h
    | { status: Exclude<VehicleStatus, "moving"> }
);
