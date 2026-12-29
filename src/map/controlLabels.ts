import type { Lang } from "../i18n/lang";

const EN = {
    "Map.Title": "Map",
    "NavigationControl.ZoomIn": "Zoom in",
    "NavigationControl.ZoomOut": "Zoom out",
    "NavigationControl.ResetBearing": "Reset bearing to north",
    "GeolocateControl.FindMyLocation": "Find my location",
    "GeolocateControl.LocationNotAvailable": "Location not available",
    "AttributionControl.ToggleAttribution": "Toggle attribution",
    "LogoControl.Title": "Mapbox homepage",
};
type LabelKey = keyof typeof EN;

// Both libraries use the same keys for these texts
export const CONTROL_LABELS: Record<Lang, Record<LabelKey, string>> = {
    en: EN,
    ar: {
        "Map.Title": "خريطة",
        "NavigationControl.ZoomIn": "تكبير",
        "NavigationControl.ZoomOut": "تصغير",
        "NavigationControl.ResetBearing": "إعادة الاتجاه إلى الشمال",
        "GeolocateControl.FindMyLocation": "تحديد موقعي",
        "GeolocateControl.LocationNotAvailable": "الموقع غير متاح",
        "AttributionControl.ToggleAttribution": "إظهار أو إخفاء حقوق الخريطة",
        "LogoControl.Title": "موقع Mapbox",
    },
};

const KEYS = Object.keys(EN) as LabelKey[];

// Both libraries read `locale` only once, when the map is created.
// So find each label by its current text, and replace it with the same label in the new language.
export function translateControls(container: HTMLElement, lang: Lang) {
    for (const element of container.querySelectorAll("[aria-label], [title]")) {
        for (const attribute of ["aria-label", "title"]) {
            const text = element.getAttribute(attribute);
            const key = KEYS.find(
                (key) =>
                    CONTROL_LABELS.en[key] === text || CONTROL_LABELS.ar[key] === text,
            );
            if (key) element.setAttribute(attribute, CONTROL_LABELS[lang][key]);
        }
    }
}
