
import type { Lang } from "./lang";

const KEY = "field-map:lang";

// localStorage throws when the browser blocks storage, so never let it stop the app
export function readSavedLang(): Lang {
    try {
        return localStorage.getItem(KEY) === "en" ? "en" : "ar";
    } catch {
        return "ar";
    }
}

export function saveLang(lang: Lang) {
    try {
        localStorage.setItem(KEY, lang);
    } catch {
        // The choice still works until the next refresh
    }
}