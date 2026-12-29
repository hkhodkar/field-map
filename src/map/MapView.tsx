import { useEffect, useEffectEvent, useRef, useState } from "react";
import { getStartView, type CreateMap, type LiveMap } from "./liveMap";
import type { AreaId } from "../areas/areas";
import { useAreaLayers } from "../areas/useAreaLayers";
import { useLang } from "../i18n/lang";
import { useVehicleLayers } from "../vehicles/useVehicleLayers";
import type { Vehicle } from "../vehicles/vehicles";
import { getPanelPadding } from "./panelPadding";
import { useMapPointer } from "./useMapPointer";
import { startVisibleTimeout } from "./visibleTimeout";

// Each library is downloaded only when it is needed
const ENGINES = {
  mapbox: () => import("./mapboxMap").then((file) => file.createMapboxMap),
  maplibre: () =>
    import("./maplibreMap").then((file) => file.createMapLibreMap),
};
type Engine = keyof typeof ENGINES;

const FIRST_ENGINE: Engine = import.meta.env.VITE_MAPBOX_TOKEN
  ? "mapbox"
  : "maplibre";

const LOAD_TIMEOUT = 10; // seconds
const REJECTED = [401, 402, 403, 429]; // bad token, or no quota left

function isRejected(error: unknown) {
  return (
    error instanceof Error &&
    "status" in error &&
    REJECTED.includes(Number(error.status))
  );
}

type Props = {
  vehicles: Vehicle[] | undefined; // undefined until the first update
  selectedAreaId: AreaId | null;
  selectedVehicleId: string | null;
  resetViewCount: number;
  onSelectArea: (id: AreaId | null) => void;
  onSelectVehicle: (id: string | null) => void;
};

export function MapView({
  vehicles,
  selectedAreaId,
  selectedVehicleId,
  resetViewCount,
  onSelectArea,
  onSelectVehicle,
}: Props) {
  const { lang, content } = useLang();
  const { dir } = content;
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine>(FIRST_ENGINE);
  const [live, setLive] = useState<LiveMap | null>(null);
  const [failed, setFailed] = useState(false);
  // Uses the current language, but a language change must not rebuild the map
  const createInCurrentLang = useEffectEvent(
    (createMap: CreateMap, container: HTMLElement) => {
      const created = createMap(container, lang);
      created.map.setPadding(getPanelPadding(container, dir));
      return created;
    },
  );

  // Create the map, and replace it if the engine changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let created: LiveMap | null = null;
    const handleFailure = () => {
      // In the same render as the new engine, so no frame can draw on a removed map
      setLive(null);
      if (engine === "mapbox") setEngine("maplibre");
      else setFailed(true);
    };
    const stopTimeout = startVisibleTimeout(handleFailure, LOAD_TIMEOUT);

    ENGINES[engine]()
      .then((createMap) => {
        if (cancelled) return;

        created = createInCurrentLang(createMap, container);
        created.map.on("load", () => {
          stopTimeout();
          setLive(created); // also hides the message if a slow map loads late
        });
        created.map.on("error", (event) => {
          console.error(event.error);
          if (engine === "mapbox" && isRejected(event.error)) handleFailure();
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        console.error(error);
        stopTimeout();
        container.replaceChildren(); // a failed constructor leaves elements behind
        handleFailure();
      });

    return () => {
      cancelled = true;
      stopTimeout();
      created?.map.remove();
      setLive(null);
    };
  }, [engine]);

  // Keep the map labels in the app's language
  useEffect(() => {
    live?.setLanguage(lang);
  }, [live, lang]);

  // The panel moves with the direction and the screen size, so move the map's centre too
  useEffect(() => {
    if (!live) return;
    const { map } = live;
    const getPadding = () => getPanelPadding(map.getContainer(), dir);
    const updatePadding = () => {
      map.setPadding(getPadding());
    };

    map.easeTo({ padding: getPadding() });
    map.on("resize", updatePadding);
    return () => {
      map.off("resize", updatePadding);
    };
  }, [live, dir]);

  // Back to the start view, inside the padding that the map already has
  useEffect(() => {
    if (!live || resetViewCount === 0) return;
    const { map } = live;
    map.easeTo({ ...getStartView(map.getContainer()), bearing: 0, duration: 800 });
  }, [live, resetViewCount]);

  // Keep this order. On a new map the last camera move wins: padding, start view, then area, then vehicle.
  useAreaLayers(live, selectedAreaId);
  useVehicleLayers(live, vehicles, selectedVehicleId);
  useMapPointer(live, onSelectArea, onSelectVehicle);

  return (
    <>
      {/* isolate keeps the map buttons under the cover, inert keeps them out of the tab order */}
      <div ref={containerRef} className="isolate size-full" inert={!live} />

      {/* Hides the half-drawn map until it has loaded in the right language */}
      {!live && (
        <div className="absolute inset-0 bg-salt text-mangrove">
          {/* The part of the map outside the panel */}
          <div className="absolute inset-x-0 top-0 bottom-3/5 grid place-items-center p-6 text-center md:start-96 md:bottom-0">
            {!failed && <p role="status">{content.mapLoading}</p>}
            {failed && <p role="alert">{content.mapError}</p>}
          </div>
        </div>
      )}
    </>
  );
}
