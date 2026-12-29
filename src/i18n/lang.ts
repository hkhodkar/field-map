import { createContext, useContext } from "react";
import type { VehicleKind, VehicleStatus } from "../vehicles/vehicles";

export type Lang = "en" | "ar";

type LangContent = {
    dir: "ltr" | "rtl";
    locale: string;
    name: string;
    title: string;
    mapLabel: string;
    mapLoading: string;
    mapError: string;
    vehicles: string;
    vehiclesLoading: string;
    vehiclesError: string;
    noVehicles: string;
    area: string;
    allAreas: string;
    summary: (moving: number, total: number) => string;
    status: Record<VehicleStatus, string>;
    kind: Record<VehicleKind, string>;
};

export const CONTENT: Record<Lang, LangContent> = {
    en: {
        dir: "ltr",
        locale: "en-AE",
        name: "English",
        title: "Field map",
        mapLabel: "Live map",
        mapLoading: "Loading map…",
        mapError: "The map could not load. Refresh the page to try again.",
        vehicles: "Vehicles",
        vehiclesLoading: "Loading vehicles…",
        vehiclesError: "Live updates have stopped. Trying again…",
        noVehicles: "No vehicles in this area.",
        area: "Area",
        allAreas: "All areas",
        summary: (moving, total) => `${moving} of ${total} vehicles are moving`,
        status: { moving: "Moving", stopped: "Stopped", offline: "Offline" },
        kind: { motorbike: "Motorbike", car: "Car" },
    },
    ar: {
        dir: "rtl",
        locale: "ar-AE",
        name: "العربية",
        title: "خريطة الميدان",
        mapLabel: "الخريطة المباشرة",
        mapLoading: "جارٍ تحميل الخريطة…",
        mapError: "تعذّر تحميل الخريطة. حدّث الصفحة للمحاولة مرة أخرى.",
        vehicles: "المركبات",
        vehiclesLoading: "جارٍ تحميل المركبات…",
        vehiclesError: "توقفت التحديثات المباشرة. جارٍ إعادة المحاولة…",
        noVehicles: "لا توجد مركبات في هذه المنطقة.",
        area: "المنطقة",
        allAreas: "كل المناطق",
        summary: (moving, total) => `المركبات المتحركة: ${moving} من ${total}`,
        status: { moving: "متحركة", stopped: "متوقفة", offline: "غير متصلة" },
        kind: { motorbike: "دراجة نارية", car: "سيارة" },
    },
};

type LangContextValue = {
    lang: Lang;
    setLang: (lang: Lang) => void;
};

export const LangContext = createContext<LangContextValue | null>(null);

export function useLang() {
    const value = useContext(LangContext);
    if (!value) throw new Error("useLang must be used inside LangProvider");
    return { ...value, content: CONTENT[value.lang] };
}