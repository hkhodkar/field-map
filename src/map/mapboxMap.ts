import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import { START_VIEW, type LiveMap } from "./liveMap";

export function createMapboxMap(container: HTMLElement): LiveMap {
    const map = new mapboxgl.Map({
        ...START_VIEW,
        accessToken: import.meta.env.VITE_MAPBOX_TOKEN,
        container,
        style: "mapbox://styles/mapbox/standard",
        config: { basemap: { theme: "faded" } },
    });

    map.addControl(new mapboxgl.NavigationControl());
    map.addControl(
        new mapboxgl.GeolocateControl({
            positionOptions: { enableHighAccuracy: true },
        }),
    );

    return { map, setLanguage: (lang) => map.setLanguage(lang) };
}

