import type { AreaId } from "../areas/areas";

export type VehicleKind = "motorbike" | "car";

export const STATUSES = ["moving", "stopped", "offline"] as const;
export type VehicleStatus = (typeof STATUSES)[number];

// Only a moving vehicle has a speed
export type Vehicle = {
    id: string;
    kind: VehicleKind;
    areaId: AreaId;
} & (
    | { status: "moving"; speed: number } // km/h
    | { status: Exclude<VehicleStatus, "moving"> }
);

// Made-up data. Al Zahiyah has no vehicles, to show the empty list.
export const VEHICLES: Vehicle[] = [
    { id: "M-01", kind: "motorbike", status: "moving", speed: 42, areaId: "al-reem" },
    { id: "M-02", kind: "motorbike", status: "moving", speed: 36, areaId: "al-bateen" },
    { id: "C-01", kind: "car", status: "moving", speed: 78, areaId: "yas" },
    { id: "M-03", kind: "motorbike", status: "stopped", areaId: "al-reem" },
    { id: "C-02", kind: "car", status: "moving", speed: 61, areaId: "khalifa-city" },
    { id: "C-03", kind: "car", status: "stopped", areaId: "mussafah" },
    { id: "M-04", kind: "motorbike", status: "offline", areaId: "al-maryah" },
    { id: "C-04", kind: "car", status: "moving", speed: 54, areaId: "saadiyat" },
];