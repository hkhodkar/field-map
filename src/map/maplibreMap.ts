import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Lang } from "../i18n/lang";
import { CONTROL_LABELS, translateControls } from "./controlLabels";
import { START_VIEW, type CreateMap, type LiveMap } from "./liveMap";

maplibregl.setWorkerUrl(workerUrl);

const NAME_FIELD: Record<Lang, maplibregl.ExpressionSpecification> = {
    en: ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]],
    ar: ["coalesce", ["get", "name:ar"], ["get", "name"]],
};

// MapLibre has no setLanguage, so change the text of each label layer
function setLabelLanguage(map: maplibregl.Map, lang: Lang) {
    for (const layer of map.getStyle().layers) {
        if (layer.type !== "symbol") continue;

        // Road shields show a route number, not a name, so leave them alone
        const textField = JSON.stringify(layer.layout?.["text-field"] ?? "");
        if (!textField.includes("name")) continue;

        map.setLayoutProperty(layer.id, "text-field", NAME_FIELD[lang]);
    }
}

export const createMapLibreMap: CreateMap = (container, lang) => {
    const map = new maplibregl.Map({
        ...START_VIEW,
        container,
        style: "https://tiles.openfreemap.org/styles/liberty",
        locale: CONTROL_LABELS[lang],
    });

    // Runs before the first labels are drawn
    map.on("style.load", () => setLabelLanguage(map, lang));

    map.addControl(new maplibregl.NavigationControl());
    const geolocate = new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
    });
    map.addControl(geolocate);

    let currentLang = lang;
    // On an error the control writes a label in the first language again
    geolocate.on("error", () => translateControls(container, currentLang));

    return {
        // MapLibre began as a copy of Mapbox GL, and the methods we use are the same
        map: map as unknown as LiveMap["map"],
        setLanguage: (newLang) => {
            currentLang = newLang;
            setLabelLanguage(map, newLang);
            translateControls(container, newLang);
        },
    };
};