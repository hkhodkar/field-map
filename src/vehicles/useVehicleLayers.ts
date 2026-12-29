import type { GeoJSONSource } from "mapbox-gl/esm";
import { useEffect, useRef } from "react";
import type { LiveMap } from "../map/liveMap";
import { isNarrow } from "../map/panelPadding";
import { blendHeading, blendPosition, stepBack, type Placement } from "./motion";
import { POLL_INTERVAL } from "./useVehicles";
import { addVehicleImages, getBadgeName } from "./vehicleImages";
import type { Vehicle } from "./vehicles";

const SOURCE = "vehicles";
const RING_LAYER = "vehicle-ring";
const POINTER_LAYER = "vehicle-pointer";
export const BADGE_LAYER = "vehicle-badge";

// A bit longer than the time between two updates, so a vehicle never waits for the next one
const MOVE_DURATION = POLL_INTERVAL + 500;
// After a longer gap (a hidden tab, a lost connection) the old position is too old to move from
const MAX_GAP = POLL_INTERVAL * 2;
const CLOSE_ZOOM = 14.5;
const SELECTED_SIZE = 1.4;
const PHONE_SIZE = 0.7;

// After a jump: a little behind the new place, so a moving vehicle drives on at once.
// It is as far as a vehicle always is behind its newest position.
function getJumpStart(vehicle: Vehicle): Placement {
  if (vehicle.status !== "moving") return vehicle;
  const metres = (vehicle.speed / 3.6) * (MOVE_DURATION / 1000);
  return { position: stepBack(vehicle, metres), heading: vehicle.heading };
}

function createFeatures(vehicles: Vehicle[], shown: Map<string, Placement>) {
  return {
    type: "FeatureCollection" as const,
    features: vehicles.map((vehicle) => {
      const { position, heading } = shown.get(vehicle.id) ?? vehicle;
      return {
        type: "Feature" as const,
        properties: {
          id: vehicle.id,
          heading,
          badge: getBadgeName(vehicle.kind, vehicle.status),
        },
        geometry: { type: "Point" as const, coordinates: position },
      };
    }),
  };
}

function addVehicleLayers({ map }: LiveMap) {
  addVehicleImages(map);
  map.addSource(SOURCE, { type: "geojson", data: createFeatures([], new Map()) });

  // Always draw every vehicle, and do not push the place names away
  const alwaysVisible = {
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
  };
  map.addLayer({
    id: RING_LAYER,
    type: "symbol",
    source: SOURCE,
    layout: { ...alwaysVisible, "icon-image": "vehicle-ring" },
  });
  map.addLayer({
    id: POINTER_LAYER,
    type: "symbol",
    source: SOURCE,
    layout: {
      ...alwaysVisible,
      "icon-image": "vehicle-pointer",
      "icon-rotate": ["get", "heading"],
      // Turns with the map, but stays as round as the badge when the map is tilted
      "icon-rotation-alignment": "map",
      "icon-pitch-alignment": "viewport",
    },
  });
  map.addLayer({
    id: BADGE_LAYER,
    type: "symbol",
    source: SOURCE,
    layout: { ...alwaysVisible, "icon-image": ["get", "badge"] },
  });
}

// Draws the vehicles, moves them between two updates, and shows the selected one
export function useVehicleLayers(
  live: LiveMap | null,
  vehicles: Vehicle[] | undefined,
  selectedVehicleId: string | null,
) {
  // Where each vehicle is on the screen now. In a ref, so a frame never renders React.
  const shownRef = useRef(new Map<string, Placement>());
  const lastUpdateRef = useRef(0);

  // No cleanup, and the same check, for the same reasons as in useAreaLayers
  useEffect(() => {
    if (live && !live.map.getSource(SOURCE)) addVehicleLayers(live);
  }, [live]);

  // Runs once per update, and moves each vehicle from where it is now to its new place
  useEffect(() => {
    if (!live || !vehicles) return;

    const source = live.map.getSource<GeoJSONSource>(SOURCE);
    const shown = shownRef.current;
    const from = new Map(shown);

    // Date.now also counts the time a laptop sleeps
    const gap = Date.now() - lastUpdateRef.current;
    lastUpdateRef.current = Date.now();
    const isLate = gap > MAX_GAP;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const startTime = performance.now();
    let frame = 0;
    const draw = () => {
      const progress = isStill
        ? 1
        : Math.min((performance.now() - startTime) / MOVE_DURATION, 1);

      for (const vehicle of vehicles) {
        const start = (!isLate && from.get(vehicle.id)) || getJumpStart(vehicle);
        shown.set(vehicle.id, {
          position: blendPosition(start.position, vehicle.position, progress),
          heading: blendHeading(start.heading, vehicle.heading, progress),
        });
      }
      source?.setData(createFeatures(vehicles, shown));

      if (progress < 1) frame = requestAnimationFrame(draw);
    };
    draw();

    return () => cancelAnimationFrame(frame);
  }, [live, vehicles]);

  // The selected vehicle is bigger, has a ring, and is drawn over the others
  useEffect(() => {
    if (!live) return;
    const { map } = live;
    const isSelected = ["==", ["get", "id"], selectedVehicleId ?? ""] as const;

    const size = isNarrow(map.getContainer()) ? PHONE_SIZE : 1;

    map.setFilter(RING_LAYER, [...isSelected]);
    for (const layer of [RING_LAYER, POINTER_LAYER, BADGE_LAYER]) {
      // Smaller when zoomed out, so that vehicles cover each other less
      map.setLayoutProperty(layer, "icon-size", [
        "interpolate", ["linear"], ["zoom"],
        9.5, ["case", isSelected, SELECTED_SIZE * 0.34, 0.34],
        11, ["case", isSelected, SELECTED_SIZE * size * 0.6, size * 0.6],
        14, ["case", isSelected, SELECTED_SIZE * size, size],
      ]);
      map.setLayoutProperty(layer, "symbol-sort-key", ["case", isSelected, 1, 0]);
    }
  }, [live, selectedVehicleId]);

  // Move to the selected vehicle once. It reads the ref, so new positions do not move the map again.
  useEffect(() => {
    const placement = selectedVehicleId && shownRef.current.get(selectedVehicleId);
    if (!live || !placement) return;

    live.map.easeTo({
      center: placement.position,
      zoom: Math.max(live.map.getZoom(), CLOSE_ZOOM),
      duration: 800,
    });
  }, [live, selectedVehicleId]);
}
