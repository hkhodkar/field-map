import type { Map as MapboxMap } from "mapbox-gl/esm";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Lang } from "../i18n/lang";
import { START_VIEW, type LiveMap } from "./liveMap";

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

export function createMapLibreMap(container: HTMLElement): LiveMap {
  const map = new maplibregl.Map({
    ...START_VIEW,
    container,
    style: "https://tiles.openfreemap.org/styles/liberty",
  });

  map.addControl(new maplibregl.NavigationControl());
  map.addControl(
    new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
    }),
  );

  return {
    // MapLibre began as a copy of Mapbox GL, and the methods we use are the same
    map: map as unknown as MapboxMap,
    setLanguage: (lang) => setLabelLanguage(map, lang),
  };
}
