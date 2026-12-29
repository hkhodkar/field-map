import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import { CONTROL_LABELS, translateControls } from "./controlLabels";
import { getStartView, type CreateMap } from "./liveMap";

export const createMapboxMap: CreateMap = (container, lang) => {
    const map = new mapboxgl.Map({
        ...getStartView(container),
        accessToken: import.meta.env.VITE_MAPBOX_TOKEN,
        container,
        style: "mapbox://styles/mapbox/standard",
        language: lang,
        locale: CONTROL_LABELS[lang],
    });

    map.addControl(new mapboxgl.NavigationControl());
    map.addControl(
        new mapboxgl.GeolocateControl({
            positionOptions: { enableHighAccuracy: true },
        }),
    );

    return {
        map,
        // Mapbox Standard hides its layers, but has slots to put ours between them
        addLayerBelowLabels: (layer) => {
            map.addLayer({ ...layer, slot: "middle" });
        },
        hidePlaceNames: (polygons) => {
            map.addSource("hidden-names", { type: "geojson", data: polygons });
            map.addLayer({
                id: "hidden-names",
                type: "clip",
                source: "hidden-names",
                // Hides only the names below this layer, so ours must be added after it
                layout: { "clip-layer-types": ["symbol"] },
            });

            // The clip layer misses island names, because they are points of interest.
            // They can only be found once they are drawn, so look again twice a second.
            // The "idle" event would fit better, but moving vehicles never let the map rest.
            let lastCheck = 0;
            map.on("render", () => {
                if (performance.now() - lastCheck < 500) return;
                lastCheck = performance.now();

                const target = { featuresetId: "poi", importId: "basemap" };
                for (const feature of map.queryRenderedFeatures({ target })) {
                    const isIsland = feature.properties.class === "landform";
                    // Every state change draws the map again, so do it only once
                    if (isIsland && !feature.state?.hide) {
                        map.setFeatureState(feature, { hide: true });
                    }
                }
            });
        },
        labelFont: ["DIN Pro Bold", "Arial Unicode MS Bold"],
        setLanguage: (newLang) => {
            map.setLanguage(newLang);
            translateControls(container, newLang);
        },
    };
};