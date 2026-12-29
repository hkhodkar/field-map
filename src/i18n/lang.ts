import { createContext, useContext } from "react";
import type { VehicleStatus } from "../vehicles/vehicles";

export type Lang = "en" | "ar";

type LangContent = {
    dir: "ltr" | "rtl";
    locale: string;
    name: string;
    title: string;
    mapLabel: string;
    vehicles: string;
    summary: (moving: number, total: number) => string;
    status: Record<VehicleStatus, string>;
};

export const CONTENT: Record<Lang, LangContent> = {
    en: {
        dir: "ltr",
        locale: "en-AE",
        name: "English",
        title: "Field map",
        mapLabel: "Live map",
        vehicles: "Vehicles",
        summary: (moving, total) => `${moving} of ${total} vehicles are moving`,
        status: { moving: "Moving", stopped: "Stopped", offline: "Offline" },
    },
    ar: {
        dir: "rtl",
        locale: "ar-AE",
        name: "العربية",
        title: "خريطة الميدان",
        mapLabel: "الخريطة المباشرة",
        vehicles: "المركبات",
        summary: (moving, total) => `المركبات المتحركة: ${moving} من ${total}`,
        status: { moving: "متحركة", stopped: "متوقفة", offline: "غير متصلة" },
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