import { useEffect } from "react";
import { useLang } from "../i18n/lang";
import { START_VIEW, type LiveMap } from "../map/liveMap";
import { AREA_LABELS, AREAS, findArea, getAreaView, type AreaId } from "./areas";

const SOURCE = "areas";
const FILL_LAYER = "area-fill";
const LABEL_LAYER = "area-label";

// The map draws on a canvas, so it needs the real values of the colours in index.css
function readColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function addAreaLayers(live: LiveMap) {
  const { map, addLayerBelowLabels, hidePlaceNames, labelFont } = live;
  const lagoon = readColor("--color-lagoon");
  const signal = readColor("--color-signal");
  const mangrove = readColor("--color-mangrove");
  const salt = readColor("--color-salt");

  // promoteId uses our own id for feature-state
  map.addSource(SOURCE, { type: "geojson", data: AREAS, promoteId: "id" });

  addLayerBelowLabels({
    id: FILL_LAYER,
    type: "fill",
    source: SOURCE,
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
    source: SOURCE,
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
      "text-size": 14,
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
  onSelectArea: (id: AreaId | null) => void,
) {
  const { lang } = useLang();

  // No cleanup: the layers belong to the map, and are gone when MapView removes it.
  // The check stops a second add when Fast Refresh runs the effect again on the same map.
  useEffect(() => {
    if (live && !live.map.getSource(SOURCE)) addAreaLayers(live);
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
        { source: SOURCE, id: properties.id },
        { selected: properties.id === selectedAreaId },
      );
    }

    const area = findArea(selectedAreaId);
    if (!area) return;
    // Fits inside the map's own padding, so the panel does not cover the area
    live.map.fitBounds(getAreaView(area), {
      pitch: START_VIEW.pitch,
      maxZoom: 13.5,
      linear: true,
      duration: 800,
    });
  }, [live, selectedAreaId]);

  // Hover and click
  useEffect(() => {
    if (!live) return;
    const { map } = live;
    let hoveredId: AreaId | null = null;

    const getAreaIdAt = (point: { x: number; y: number }) => {
      const [feature] = map.queryRenderedFeatures([point.x, point.y], {
        layers: [FILL_LAYER],
      });
      return findArea(feature?.properties?.id)?.properties.id ?? null;
    };
    const setHovered = (id: AreaId | null) => {
      if (id === hoveredId) return;
      if (hoveredId) map.setFeatureState({ source: SOURCE, id: hoveredId }, { hover: false });
      if (id) map.setFeatureState({ source: SOURCE, id }, { hover: true });
      map.getCanvas().style.cursor = id ? "pointer" : "";
      hoveredId = id;
    };

    const handleMove = (event: { point: { x: number; y: number } }) =>
      setHovered(getAreaIdAt(event.point));
    const handleOut = () => setHovered(null);
    // Outside all areas the id is null, and that clears the selection
    const handleClick = (event: { point: { x: number; y: number } }) =>
      onSelectArea(getAreaIdAt(event.point));

    map.on("mousemove", handleMove);
    map.on("mouseout", handleOut);
    map.on("click", handleClick);
    // Only `off` is safe here, because MapView may have removed the map already
    return () => {
      map.off("mousemove", handleMove);
      map.off("mouseout", handleOut);
      map.off("click", handleClick);
    };
  }, [live, onSelectArea]);
}
