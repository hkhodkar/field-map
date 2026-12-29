import type { Feature, FeatureCollection, Point, Polygon, Position } from "geojson";
import type { Lang } from "../i18n/lang";

export type AreaId =
    | "al-reem"
    | "al-bateen"
    | "yas"
    | "al-zahiyah"
    | "khalifa-city"
    | "mussafah"
    | "al-maryah"
    | "saadiyat";

// GeoJSON properties: the id, and one name for each language
type Area = Feature<Polygon, { id: AreaId } & Record<Lang, string>>;

function createArea(
    id: AreaId,
    names: Record<Lang, string>,
    corners: Position[],
): Area {
    return {
        type: "Feature",
        properties: { id, ...names },
        // GeoJSON needs the last point to be the same as the first
        geometry: { type: "Polygon", coordinates: [[...corners, corners[0]]] },
    };
}

// Made-up work zones, drawn roughly over the real places. They are not official boundaries.
export const AREAS: FeatureCollection<Polygon, Area["properties"]> = {
    type: "FeatureCollection",
    features: [
        createArea("al-reem", { en: "Al Reem Island", ar: "جزيرة الريم" }, [
            [54.391, 24.491], [54.413, 24.47], [54.429, 24.482],
            [54.423, 24.503], [54.409, 24.515], [54.399, 24.51],
        ]),
        createArea("al-bateen", { en: "Al Bateen", ar: "البطين" }, [
            [54.316, 24.45], [54.341, 24.446], [54.357, 24.435],
            [54.367, 24.444], [54.339, 24.475], [54.323, 24.468],
        ]),
        createArea("yas", { en: "Yas Island", ar: "جزيرة ياس" }, [
            [54.572, 24.503], [54.586, 24.486], [54.593, 24.455], [54.609, 24.458],
            [54.611, 24.477], [54.633, 24.49], [54.63, 24.51], [54.603, 24.518],
        ]),
        createArea("al-zahiyah", { en: "Al Zahiyah", ar: "الزاهية" }, [
            [54.364, 24.501], [54.381, 24.487], [54.385, 24.497],
            [54.385, 24.508], [54.377, 24.512],
        ]),
        createArea("khalifa-city", { en: "Khalifa City", ar: "مدينة خليفة" }, [
            [54.504, 24.415], [54.527, 24.405], [54.541, 24.392],
            [54.626, 24.408], [54.64, 24.426], [54.614, 24.448],
        ]),
        createArea("mussafah", { en: "Mussafah", ar: "مصفح" }, [
            [54.468, 24.345], [54.5, 24.325], [54.527, 24.35],
            [54.5, 24.385], [54.478, 24.38],
        ]),
        createArea("al-maryah", { en: "Al Maryah Island", ar: "جزيرة الماريه" }, [
            [54.387, 24.508], [54.3875, 24.493], [54.3905, 24.492],
            [54.396, 24.511], [54.392, 24.512],
        ]),
        createArea("saadiyat", { en: "Saadiyat Island", ar: "جزيرة السعديات" }, [
            [54.4, 24.532], [54.416, 24.519], [54.459, 24.508], [54.463, 24.526],
            [54.456, 24.552], [54.46, 24.565], [54.433, 24.546],
        ]),
    ],
};

export function findArea(id: unknown) {
    return AREAS.features.find((area) => area.properties.id === id);
}

// The smallest box around an area: [west, south, east, north]
function getAreaBounds(area: Area): [number, number, number, number] {
    const corners = area.geometry.coordinates[0];
    const lngs = corners.map(([lng]) => lng);
    const lats = corners.map(([, lat]) => lat);
    return [
        Math.min(...lngs),
        Math.min(...lats),
        Math.max(...lngs),
        Math.max(...lats),
    ];
}

// The box around an area with some free space on each side, for the camera
export function getAreaView(area: Area): [number, number, number, number] {
    const [west, south, east, north] = getAreaBounds(area);
    const marginX = (east - west) * 0.15;
    const marginY = (north - south) * 0.15;
    return [west - marginX, south - marginY, east + marginX, north + marginY];
}

// One point for each name. A label on a polygon is drawn again in every map tile it touches.
export const AREA_LABELS: FeatureCollection<Point, Area["properties"]> = {
    type: "FeatureCollection",
    features: AREAS.features.map((area) => {
        const [west, south, east, north] = getAreaBounds(area);
        return {
            type: "Feature",
            properties: area.properties,
            geometry: {
                type: "Point",
                coordinates: [(west + east) / 2, (south + north) / 2],
            },
        };
    }),
};
