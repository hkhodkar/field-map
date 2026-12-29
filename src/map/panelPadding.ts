const PANEL_WIDTH = 384; // 23rem panel + 1rem gap
const WIDE_SCREEN = 768; // Tailwind's md breakpoint

// A phone, where the panel is under the map and not beside it
export function isNarrow(container: HTMLElement) {
    return container.clientWidth < WIDE_SCREEN;
}

// The panel floats over the map, so centre the map in the part you can see
export function getPanelPadding(container: HTMLElement, dir: "ltr" | "rtl") {
    const none = { top: 0, right: 0, bottom: 0, left: 0 };

    if (isNarrow(container)) {
        return { ...none, bottom: container.clientHeight * 0.6 };
    }
    return dir === "rtl"
        ? { ...none, right: PANEL_WIDTH }
        : { ...none, left: PANEL_WIDTH };
}