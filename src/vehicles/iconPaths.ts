import type { VehicleKind } from "./vehicles";

// Lines in a 24 x 24 box, drawn as SVG in the panel and on a canvas for the map
export const ICON_PATHS: Record<VehicleKind, string> = {
    motorbike:
        "M2 16.5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 16.5a3 3 0 1 0 6 0a3 3 0 1 0-6 0" +
        "M8 16.5h4.5l4-5.5M19 16.5 15.5 7H13M4 10.5h5l2 2h4.5",
    car:
        "M5.5 16.5H3v-4l2.5-1L8 7h7l3.5 4.5 2.5 1v4h-2.5M9.5 16.5h5M5.5 11.5h13" +
        "M5.5 16.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14.5 16.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
};
