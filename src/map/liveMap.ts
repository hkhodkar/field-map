import type { Map as MapboxMap } from "mapbox-gl/esm";
import type { Lang } from "../i18n/lang";

// What the app needs from a map, whichever library draws it
export type LiveMap = {
    map: MapboxMap;
    setLanguage: (lang: Lang) => void;
};

const ABU_DHABI: [number, number] = [54.4, 24.46];

export const START_VIEW = { center: ABU_DHABI, zoom: 11.5, pitch: 40 };

export type CreateMap = (container: HTMLElement, lang: Lang) => LiveMap;