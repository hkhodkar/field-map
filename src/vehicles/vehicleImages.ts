import type { SharedMap } from "../map/liveMap";
import { readColor } from "../map/readColor";
import { ICON_PATHS } from "./iconPaths";
import { KINDS, STATUSES, type VehicleKind, type VehicleStatus } from "./vehicles";

const PIXEL_RATIO = 3; // sharp on phones, and when the selected vehicle is bigger

// Sizes in CSS pixels
const BADGE_RADIUS = 17;
const BADGE_SIZE = 38; // no bigger than the badge, because the whole image reacts to a click
const POINTER_SIZE = 64;
const RING_SIZE = 50;
const ICON_SIZE = 24;

// The same colours as the badges in the panel
function getBadgeColors(status: VehicleStatus) {
    const mangrove = readColor("mangrove");
    const coral = readColor("coral");
    return {
        moving: { fill: readColor("signal"), line: mangrove, border: mangrove },
        stopped: { fill: readColor("lagoon"), line: readColor("shallow"), border: readColor("shallow") },
        offline: { fill: mangrove, line: coral, border: coral },
    }[status];
}

// Gives a square canvas to `draw`, with 0,0 in the middle
function createImage(size: number, draw: (context: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = size * PIXEL_RATIO;
    canvas.height = size * PIXEL_RATIO;

    const context = canvas.getContext("2d")!;
    context.scale(PIXEL_RATIO, PIXEL_RATIO);
    context.translate(size / 2, size / 2);
    context.lineCap = "round";
    context.lineJoin = "round";
    draw(context);
    return context.getImageData(0, 0, canvas.width, canvas.height);
}

function drawCircle(context: CanvasRenderingContext2D, radius: number) {
    context.beginPath();
    context.arc(0, 0, radius, 0, 2 * Math.PI);
}

function createBadge(kind: VehicleKind, status: VehicleStatus) {
    const { fill, line, border } = getBadgeColors(status);

    return createImage(BADGE_SIZE, (context) => {
        drawCircle(context, BADGE_RADIUS);
        context.fillStyle = fill;
        context.fill();
        context.strokeStyle = border;
        context.lineWidth = 2;
        context.stroke();

        context.translate(-ICON_SIZE / 2, -ICON_SIZE / 2);
        context.strokeStyle = line;
        context.stroke(new Path2D(ICON_PATHS[kind]));
    });
}

// Points north, and the map turns it to the heading
function createPointer() {
    return createImage(POINTER_SIZE, (context) => {
        context.fillStyle = readColor("mangrove");
        context.strokeStyle = readColor("salt");
        context.lineWidth = 2;
        const triangle = new Path2D("M0 -30 L8.5 -16 L-8.5 -16 Z");
        context.stroke(triangle);
        context.fill(triangle);
    });
}

function createRing() {
    return createImage(RING_SIZE, (context) => {
        drawCircle(context, BADGE_RADIUS + 3.5);
        context.strokeStyle = readColor("mangrove");
        context.lineWidth = 7;
        context.stroke();
        context.strokeStyle = "white";
        context.lineWidth = 4;
        context.stroke();
    });
}

export function getBadgeName(kind: VehicleKind, status: VehicleStatus) {
    return `vehicle-${kind}-${status}`;
}

export function addVehicleImages(map: SharedMap) {
    const options = { pixelRatio: PIXEL_RATIO };
    for (const kind of KINDS) {
        for (const status of STATUSES) {
            map.addImage(getBadgeName(kind, status), createBadge(kind, status), options);
        }
    }
    map.addImage("vehicle-pointer", createPointer(), options);
    map.addImage("vehicle-ring", createRing(), options);
}
