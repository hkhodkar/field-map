import { useEffect } from "react";
import { useLang } from "../i18n/lang";
import { PITCH, type LiveMap } from "../map/liveMap";
import { readColor } from "../map/readColor";
import { AREA_LABELS, AREAS, findArea, getAreaView, type AreaId } from "./areas";

export const AREA_SOURCE = "areas";
export const AREA_LAYER = "area-fill";
const LABEL_LAYER = "area-label";

function addAreaLayers(live: LiveMap) {
  const { map, addLayerBelowLabels, hidePlaceNames, labelFont } = live;
  const lagoon = readColor("lagoon");
  const signal = readColor("signal");
  const mangrove = readColor("mangrove");
  const salt = readColor("salt");

  // promoteId uses our own id for feature-state
  map.addSource(AREA_SOURCE, { type: "geojson", data: AREAS, promoteId: "id" });

  addLayerBelowLabels({
    id: AREA_LAYER,
    type: "fill",
    source: AREA_SOURCE,
    paint: {
      "fill-color": ["case", ["boolean", ["feature-state", "selected"], false], signal, lagoon],
      "fill-opacity": [
        "case",
        ["boolean", ["feature-state", "selected"], false], 0.45,
        ["boolean", ["feature-state", "hover"], false], 0.4,
        0.2,
      ],
    },
  });
  addLayerBelowLabels({
    id: "area-border",
    type: "line",
    source: AREA_SOURCE,
    paint: {
      "line-color": ["case", ["boolean", ["feature-state", "selected"], false], signal, lagoon],
      "line-width": ["case", ["boolean", ["feature-state", "selected"], false], 4, 1.5],
    },
  });

  // Without this, the map's own name for a place shows next to ours
  hidePlaceNames(AREAS);
  map.addSource(LABEL_LAYER, { type: "geojson", data: AREA_LABELS });
  map.addLayer({
    id: LABEL_LAYER,
    type: "symbol",
    source: LABEL_LAYER,
    layout: {
      "text-font": labelFont,
      "text-size": ["interpolate", ["linear"], ["zoom"], 9.5, 11, 11, 14],
      "text-max-width": 7,
      // A narrow area can show its name above or below, if the middle is taken
      "text-variable-anchor": ["center", "bottom", "top"],
      "text-radial-offset": 2,
    },
    paint: { "text-color": mangrove, "text-halo-color": salt, "text-halo-width": 2 },
  });
}

// Draws the areas on the map, and keeps them in step with the language and the selection
export function useAreaLayers(
  live: LiveMap | null,
  selectedAreaId: AreaId | null,
) {
  const { lang } = useLang();

  // No cleanup: the layers belong to the map, and are gone when MapView removes it.
  // The check stops a second add when Fast Refresh runs the effect again on the same map.
  useEffect(() => {
    if (live && !live.map.getSource(AREA_SOURCE)) addAreaLayers(live);
  }, [live]);

  // Each area has its names in the properties "en" and "ar"
  useEffect(() => {
    live?.map.setLayoutProperty(LABEL_LAYER, "text-field", ["get", lang]);
  }, [live, lang]);

  // Show the selected area, and move the map to it
  useEffect(() => {
    if (!live) return;

    for (const { properties } of AREAS.features) {
      live.map.setFeatureState(
        { source: AREA_SOURCE, id: properties.id },
        { selected: properties.id === selectedAreaId },
      );
    }

    const area = findArea(selectedAreaId);
    if (!area) return;
    // Fits inside the map's own padding, so the panel does not cover the area
    live.map.fitBounds(getAreaView(area), {
      pitch: PITCH,
      maxZoom: 13.5,
      linear: true,
      duration: 800,
    });
  }, [live, selectedAreaId]);
}
