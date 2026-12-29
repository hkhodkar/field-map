import { useState } from "react";
import type { AreaId } from "./areas/areas";
import { AreaSelect } from "./areas/AreaSelect";
import { LanguageButton } from "./components/LanguageButton";
import { useLang } from "./i18n/lang";
import { FleetSummary } from "./vehicles/FleetSummary";
import { VehicleList } from "./vehicles/VehicleList";
import { useVehicles } from "./vehicles/useVehicles";
import { MapView } from "./map/MapView";

function App() {
  const { content } = useLang();
  const [selectedAreaId, setSelectedAreaId] = useState<AreaId | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  // Goes up by one each time the user asks for the start view
  const [resetViewCount, setResetViewCount] = useState(0);
  const { vehicles, hasFailed } = useVehicles();
  const areaVehicles = selectedAreaId
    ? vehicles?.filter((vehicle) => vehicle.areaId === selectedAreaId)
    : vehicles;

  const findVehicle = (id: string | null) =>
    vehicles?.find((vehicle) => vehicle.id === id);

  // The two selections must agree, so each handler clears the other one if it does not fit
  const selectArea = (areaId: AreaId | null) => {
    setSelectedAreaId(areaId);
    if (areaId && findVehicle(selectedVehicleId)?.areaId !== areaId) {
      setSelectedVehicleId(null);
    }
  };
  // Only here, because a click on the empty map also clears the area but must not move the map
  const selectAreaFromList = (areaId: AreaId | null) => {
    selectArea(areaId);
    if (!areaId) setResetViewCount((count) => count + 1);
  };
  const selectVehicle = (vehicleId: string | null) => {
    setSelectedVehicleId(vehicleId);
    if (vehicleId && findVehicle(vehicleId)?.areaId !== selectedAreaId) {
      setSelectedAreaId(null);
    }
  };

  return (
    <div className="relative h-dvh overflow-hidden bg-salt">
      {/* On a short screen the whole panel scrolls, because the list alone has no room */}
      <aside className="absolute inset-x-0 bottom-0 z-10 flex h-3/5 flex-col rounded-t-3xl bg-mangrove text-white shadow-2xl shadow-mangrove/40 md:inset-x-auto md:inset-y-4 md:start-4 md:h-auto md:w-92 md:rounded-3xl short:overflow-y-auto">
        <header className="flex items-center justify-between gap-4 px-5 py-4 md:py-5">
          <h1 className="text-lg font-semibold">{content.title}</h1>
          <LanguageButton />
        </header>

        {hasFailed && (
          <p role="alert" className="px-5 pb-4 text-sm text-coral">
            {content.vehiclesError}
          </p>
        )}
        {!vehicles && !hasFailed && (
          <p role="status" className="px-5 text-shallow">
            {content.vehiclesLoading}
          </p>
        )}
        {vehicles && areaVehicles && (
          <>
            <FleetSummary vehicles={vehicles} />
            <AreaSelect
              selectedAreaId={selectedAreaId}
              onSelectArea={selectAreaFromList}
            />
            <VehicleList
              vehicles={areaVehicles}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={selectVehicle}
            />
          </>
        )}
      </aside>

      <main className="absolute inset-0" aria-label={content.mapLabel}>
        <MapView
          vehicles={vehicles}
          selectedAreaId={selectedAreaId}
          selectedVehicleId={selectedVehicleId}
          resetViewCount={resetViewCount}
          onSelectArea={selectArea}
          onSelectVehicle={selectVehicle}
        />
      </main>
    </div>
  );
}

export default App;
