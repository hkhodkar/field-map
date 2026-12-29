// A hidden tab does not draw, so a map cannot load there. Count only the seconds the tab is visible.
export function startVisibleTimeout(onTimeout: () => void, seconds: number) {
    let secondsLeft = seconds;

    const timer = setInterval(() => {
        if (document.visibilityState === "hidden") return;

        secondsLeft -= 1;
        if (secondsLeft > 0) return;

        clearInterval(timer);
        onTimeout();
    }, 1000);

    return () => clearInterval(timer);
}
