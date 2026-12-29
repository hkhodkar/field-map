import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import { CONTROL_LABELS, translateControls } from "./controlLabels";
import { START_VIEW, type CreateMap } from "./liveMap";

export const createMapboxMap: CreateMap = (container, lang) => {
    const map = new mapboxgl.Map({
        ...START_VIEW,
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
        setLanguage: (newLang) => {
            map.setLanguage(newLang);
            translateControls(container, newLang);
        },
    };
};