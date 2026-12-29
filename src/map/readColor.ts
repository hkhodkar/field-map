// The map draws on a canvas, so it needs the real values of the colours in index.css
export function readColor(name: "mangrove" | "lagoon" | "shallow" | "salt" | "signal" | "coral") {
    return getComputedStyle(document.documentElement)
        .getPropertyValue(`--color-${name}`)
        .trim();
}
