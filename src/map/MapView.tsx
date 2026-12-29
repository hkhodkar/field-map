import { useEffect, useRef, useState } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import { useLang } from "../i18n/lang";
import { getPanelPadding } from "./panelPadding";

const ABU_DHABI: [number, number] = [54.4, 24.46];

export function MapView() {
  const { lang, content } = useLang();
  const { dir } = content;
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<mapboxgl.Map | null>(null);

  // Create the map once, and remove it on unmount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const instance = new mapboxgl.Map({
      accessToken: import.meta.env.VITE_MAPBOX_TOKEN,
      container,
      style: "mapbox://styles/mapbox/standard",
      config: { basemap: { theme: "faded" } },
      center: ABU_DHABI,
      zoom: 11.5,
      pitch: 40,
    });
    instance.addControl(new mapboxgl.NavigationControl());
    instance.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
      }),
    );
    instance.on("load", () => setMap(instance));

    return () => {
      instance.remove();
      setMap(null);
    };
  }, []);

  // Keep the map labels in the app's language
  useEffect(() => {
    map?.setLanguage(lang);
  }, [map, lang]);

  // The panel changes side with the direction, so move the map's centre too
  useEffect(() => {
    map?.easeTo({ padding: getPanelPadding(map.getContainer(), dir) });
  }, [map, dir]);

  return <div ref={containerRef} className="size-full" />;
}
