import { useEffect, useEffectEvent } from "react";
import { AREA_LAYER, AREA_SOURCE } from "../areas/useAreaLayers";
import { findArea, type AreaId } from "../areas/areas";
import { BADGE_LAYER } from "../vehicles/useVehicleLayers";
import type { LiveMap } from "./liveMap";

// A small badge is hard to hit with a finger, so look this far around the point (CSS pixels)
const REACH = 12;

type PointerEvent = { point: { x: number; y: number } };

// Hover and click for everything on the map. It is one place, because a vehicle lies
// on top of an area, and only one of them may react.
export function useMapPointer(
  live: LiveMap | null,
  onSelectArea: (id: AreaId | null) => void,
  onSelectVehicle: (id: string | null) => void,
) {
  // Always the newest handlers, without adding the listeners again
  const selectArea = useEffectEvent(onSelectArea);
  const selectVehicle = useEffectEvent(onSelectVehicle);

  useEffect(() => {
    if (!live) return;
    const { map } = live;
    let hoveredAreaId: AreaId | null = null;

    // Vehicles can cover each other, so take the nearest one and not the top one
    const getVehicleIdAt = ({ point }: PointerEvent) => {
      const features = map.queryRenderedFeatures(
        [
          [point.x - REACH, point.y - REACH],
          [point.x + REACH, point.y + REACH],
        ],
        { layers: [BADGE_LAYER] },
      );

      let nearestId: string | null = null;
      let nearestDistance = Infinity;
      for (const { geometry, properties } of features) {
        if (geometry.type !== "Point") continue;
        const { x, y } = map.project(geometry.coordinates as [number, number]);
        const distance = Math.hypot(x - point.x, y - point.y);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestId = String(properties?.id);
        }
      }
      return nearestId;
    };
    const getTargetAt = (event: PointerEvent) => {
      const vehicleId = getVehicleIdAt(event);
      if (vehicleId) return { vehicleId, areaId: null };

      const [feature] = map.queryRenderedFeatures([event.point.x, event.point.y], {
        layers: [AREA_LAYER],
      });
      const area = findArea(feature?.properties?.id);
      return { vehicleId: null, areaId: area?.properties.id ?? null };
    };

    const setHoveredArea = (id: AreaId | null) => {
      if (id === hoveredAreaId) return;
      if (hoveredAreaId) {
        map.setFeatureState({ source: AREA_SOURCE, id: hoveredAreaId }, { hover: false });
      }
      if (id) map.setFeatureState({ source: AREA_SOURCE, id }, { hover: true });
      hoveredAreaId = id;
    };

    const handleMove = (event: PointerEvent) => {
      const { vehicleId, areaId } = getTargetAt(event);
      setHoveredArea(areaId);
      map.getCanvas().style.cursor = vehicleId || areaId ? "pointer" : "";
    };
    const handleOut = () => setHoveredArea(null);
    const handleClick = (event: PointerEvent) => {
      const { vehicleId, areaId } = getTargetAt(event);
      if (vehicleId) {
        selectVehicle(vehicleId);
        return;
      }
      selectArea(areaId);
      // A click on the empty map clears everything
      if (!areaId) selectVehicle(null);
    };

    map.on("mousemove", handleMove);
    map.on("mouseout", handleOut);
    map.on("click", handleClick);
    // Only `off` is safe here, because MapView may have removed the map already
    return () => {
      map.off("mousemove", handleMove);
      map.off("mouseout", handleOut);
      map.off("click", handleClick);
    };
  }, [live]);
}
