import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { CreateMap, LiveMap } from "./liveMap";
import { useLang } from "../i18n/lang";
import { getPanelPadding } from "./panelPadding";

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

const LOAD_TIMEOUT = 10_000;
const REJECTED = [401, 402, 403, 429]; // bad token, or no quota left

function isRejected(error: unknown) {
  return (
    error instanceof Error &&
    "status" in error &&
    REJECTED.includes(Number(error.status))
  );
}

export function MapView() {
  const { lang, content } = useLang();
  const { dir } = content;
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine>(FIRST_ENGINE);
  const [live, setLive] = useState<LiveMap | null>(null);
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
    const switchToFallback = () => setEngine("maplibre");
    const timer = setTimeout(switchToFallback, LOAD_TIMEOUT);

    ENGINES[engine]().then((createMap) => {
      if (cancelled) return;

      created = createInCurrentLang(createMap, container);
      created.map.on("load", () => {
        clearTimeout(timer);
        setLive(created);
      });
      created.map.on("error", (event) => {
        if (isRejected(event.error)) switchToFallback();
      });
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      created?.map.remove();
      setLive(null);
    };
  }, [engine]);

  // Keep the map labels in the app's language
  useEffect(() => {
    live?.setLanguage(lang);
  }, [live, lang]);

  // The panel changes side with the direction, so move the map's centre too
  useEffect(() => {
    if (!live) return;
    const padding = getPanelPadding(live.map.getContainer(), dir);
    live.map.easeTo({ padding });
  }, [live, dir]);

  return <div ref={containerRef} className="size-full" />;
}
