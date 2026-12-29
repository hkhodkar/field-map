# Field Map

A map of Abu Dhabi that shows a fleet of motorbikes and cars moving between eight work areas, with a panel that lists them. It is a portfolio project, and all vehicle, route and area data is made up.

Live site: https://hkhodkar.github.io/field-map/

| Arabic | English |
| --- | --- |
| ![The app in Arabic, with the panel on the right](docs/screenshot-ar.png) | ![The app in English, with the panel on the left](docs/screenshot-en.png) |

## What it does

- Shows 40 vehicles that drive, slow down in corners, stop for a while and go on. Four are offline and stay still.
- Moves and turns each vehicle smoothly between two updates.
- Selects a vehicle or a work area, from the map or from the panel. The map moves to it.
- Filters the list by area.
- Works in Arabic (right to left) and English, and remembers the choice.
- Shows a message when the map cannot load or the updates stop.

## How it stays fast

React does not render on every frame. It renders once per update, and the movement between two updates happens outside React.

The path of one update:

1. TanStack Query calls `fetchVehicles()` and waits 2 seconds after each answer. The function stands in for a real API: it works out each position from the clock and a timetable.
2. `App` renders once with the new list. The panel and the map get the same list.
3. An effect in `useVehicleLayers` takes the place where each vehicle is on the screen now, from a ref, as the start of the move.
4. `requestAnimationFrame` blends the position and the heading, and writes the result straight to one GeoJSON source of the map. No React state changes.

If the movement were React state, the whole app would render on every frame to change something only the map draws.

Measured over three periods of 10 seconds with 40 vehicles: `App` rendered 4 to 5 times, and the map source was written 604 to 605 times.

How it was measured: a `performance.mark` in `App` and one before each write to the map source, both in a temporary copy of the code. It was a production build with Mapbox, in headless Chromium 159 on an Apple M4, at 1280 × 800.

## Decisions worth knowing

- **One map type for two libraries.** Mapbox GL JS and MapLibre GL JS share most of their methods. `SharedMap` in `src/map/liveMap.ts` lists only the ones the app uses, and each library has one file for what it does differently. The rest of the code does not know which library draws the map.
- **MapLibre as a fallback.** The app uses Mapbox when there is a token. Without one, or if Mapbox rejects the token, has no quota left or does not load within 10 seconds, it switches to MapLibre with OpenFreeMap. Only the library in use is downloaded.
- **One source of truth for selection.** `App` holds the id of the selected area and of the selected vehicle, never a copy of the object. The map and the panel both read these ids. The click handlers keep the two in agreement, so no effect has to correct them later.
- **Logical CSS for right to left.** The layout uses start and end instead of left and right, so one set of styles works in both directions.

## Run it

You need Node.js 24.

```bash
npm install
npm run dev
```

Open http://localhost:5173/field-map/. Without a token the app uses MapLibre, which needs no account.

To use Mapbox, copy the example file and add your public token (it starts with `pk.`):

```bash
cp .env.example .env.local
```

The token becomes part of the built site, where anyone can read it. Restrict it to your own site address in your Mapbox account.

Other commands: `npm run lint`, `npm run build` and `npm run preview`.

## Data

The vehicles, their movement, the routes and the work areas are made up. The areas are not official boundaries. The routes follow real roads: most were traced with [OSRM](https://project-osrm.org/) on OpenStreetMap data and then simplified.

Map data and styles:

- © [Mapbox](https://www.mapbox.com/about/maps/)
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- [OpenFreeMap](https://openfreemap.org/), © [OpenMapTiles](https://openmaptiles.org/)
