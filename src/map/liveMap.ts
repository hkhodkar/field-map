import type { FeatureCollection, Polygon } from "geojson";
import type { LayerSpecification, Map as MapboxMap } from "mapbox-gl/esm";
import type { Lang } from "../i18n/lang";
import { WIDE_SCREEN } from "./panelPadding";

// Only the methods that work the same in both libraries
export type SharedMap = Pick<
    MapboxMap,
    | "on"
    | "off"
    | "setPadding"
    | "easeTo"
    | "fitBounds"
    | "getContainer"
    | "getCanvas"
    | "getZoom"
    | "project"
    | "addImage"
    | "addSource"
    | "getSource"
    | "addLayer"
    | "setLayoutProperty"
    | "setFilter"
    | "setFeatureState"
    | "queryRenderedFeatures"
    | "remove"
>;

// What the app needs from a map, whichever library draws it
export type LiveMap = {
    map: SharedMap;
    // Each library has its own way to put a layer under the place names
    addLayerBelowLabels: (layer: LayerSpecification) => void;
    // And its own way to hide the names it draws inside some polygons
    hidePlaceNames: (polygons: FeatureCollection<Polygon>) => void;
    labelFont: string[]; // the two styles have different fonts
    setLanguage: (lang: Lang) => void;
};

const ABU_DHABI: [number, number] = [54.4, 24.46];
const ALL_AREAS: [number, number] = [54.495, 24.445];

export const PITCH = 40;

// A phone has room for little of the map, so it starts further out, with all the areas in view
export function getStartView(container: HTMLElement) {
    return container.clientWidth < WIDE_SCREEN
        ? { center: ALL_AREAS, zoom: 9.4, pitch: PITCH }
        : { center: ABU_DHABI, zoom: 11.5, pitch: PITCH };
}

export type CreateMap = (container: HTMLElement, lang: Lang) => LiveMap;