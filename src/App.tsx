import { useState } from "react";
import type { AreaId } from "./areas/areas";
import { AreaSelect } from "./areas/AreaSelect";
import { LanguageButton } from "./components/LanguageButton";
import { useLang } from "./i18n/lang";
import { FleetSummary } from "./vehicles/FleetSummary";
import { VehicleList } from "./vehicles/VehicleList";
import { VEHICLES } from "./vehicles/vehicles";
import { MapView } from "./map/MapView";

function App() {
  const { content } = useLang();
  const [selectedAreaId, setSelectedAreaId] = useState<AreaId | null>(null);
  const areaVehicles = selectedAreaId
    ? VEHICLES.filter((vehicle) => vehicle.areaId === selectedAreaId)
    : VEHICLES;

  return (
    <div className="relative h-dvh overflow-hidden bg-salt">
      {/* On a short screen the whole panel scrolls, because the list alone has no room */}
      <aside className="absolute inset-x-0 bottom-0 z-10 flex h-3/5 flex-col rounded-t-3xl bg-mangrove text-white shadow-2xl shadow-mangrove/40 md:inset-x-auto md:inset-y-4 md:start-4 md:h-auto md:w-92 md:rounded-3xl short:overflow-y-auto">
        <header className="flex items-center justify-between gap-4 p-5">
          <h1 className="text-lg font-semibold">{content.title}</h1>
          <LanguageButton />
        </header>

        <FleetSummary vehicles={VEHICLES} />
        <AreaSelect
          selectedAreaId={selectedAreaId}
          onSelectArea={setSelectedAreaId}
        />
        <VehicleList vehicles={areaVehicles} />
      </aside>

      <main className="absolute inset-0" aria-label={content.mapLabel}>
        <MapView
          selectedAreaId={selectedAreaId}
          onSelectArea={setSelectedAreaId}
        />
      </main>
    </div>
  );
}

export default App;
