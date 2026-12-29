import { createContext, useContext } from "react";

export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];

type LangContent = {
    dir: "ltr" | "rtl";
    name: string;
    selectLabel: string;
    title: string;
    mapLabel: string;
    panelTitle: string;
    panelEmpty: string;
};

export const CONTENT: Record<Lang, LangContent> = {
    en: {
        dir: "ltr",
        name: "English",
        selectLabel: "Language",
        title: "Field map",
        mapLabel: "Live map",
        panelTitle: "Vehicles",
        panelEmpty: "No vehicles yet.",
    },
    ar: {
        dir: "rtl",
        name: "العربية",
        selectLabel: "اللغة",
        title: "خريطة الميدان",
        mapLabel: "الخريطة المباشرة",
        panelTitle: "المركبات",
        panelEmpty: "لا توجد مركبات بعد.",
    },
};

export const isLang = (value: string): value is Lang =>
    LANGS.some((lang) => lang === value);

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