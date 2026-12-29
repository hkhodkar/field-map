import type { Lang } from "../i18n/lang";

export type VehicleKind = "motorbike" | "car";

export const STATUSES = ["moving", "stopped", "offline"] as const;
export type VehicleStatus = (typeof STATUSES)[number];

export type Vehicle = {
    id: string;
    kind: VehicleKind;
    status: VehicleStatus;
    speed: number; // km/h
    area: Record<Lang, string>;
};

// Made-up data
export const VEHICLES: Vehicle[] = [
    { id: "M-01", kind: "motorbike", status: "moving", speed: 42, area: { en: "Al Reem Island", ar: "جزيرة الريم" } },
    { id: "M-02", kind: "motorbike", status: "moving", speed: 36, area: { en: "Al Bateen", ar: "البطين" } },
    { id: "C-01", kind: "car", status: "moving", speed: 78, area: { en: "Yas Island", ar: "جزيرة ياس" } },
    { id: "M-03", kind: "motorbike", status: "stopped", speed: 0, area: { en: "Al Zahiyah", ar: "الزاهية" } },
    { id: "C-02", kind: "car", status: "moving", speed: 61, area: { en: "Khalifa City", ar: "مدينة خليفة" } },
    { id: "C-03", kind: "car", status: "stopped", speed: 0, area: { en: "Mussafah", ar: "مصفح" } },
    { id: "M-04", kind: "motorbike", status: "offline", speed: 0, area: { en: "Al Maryah Island", ar: "جزيرة الماريه" } },
    { id: "C-04", kind: "car", status: "moving", speed: 54, area: { en: "Saadiyat Island", ar: "جزيرة السعديات" } },
];