import { findArea } from "../areas/areas";
import { useLang } from "../i18n/lang";
import { VehicleIcon } from "./VehicleIcon";
import type { Vehicle, VehicleStatus } from "./vehicles";

const ICON_COLOR: Record<VehicleStatus, string> = {
  moving: "bg-signal text-mangrove",
  stopped: "bg-lagoon text-shallow",
  offline: "border border-coral text-coral",
};

export function VehicleList({ vehicles }: { vehicles: Vehicle[] }) {
  const { lang, content } = useLang();
  const speedFormat = new Intl.NumberFormat(content.locale, {
    style: "unit",
    unit: "kilometer-per-hour",
  });

  if (vehicles.length === 0) {
    return (
      <p className="border-t border-lagoon p-5 text-sm text-shallow">
        {content.noVehicles}
      </p>
    );
  }

  return (
    <ul
      aria-label={content.vehicles}
      className="min-h-0 flex-1 divide-y divide-lagoon overflow-y-auto border-t border-lagoon px-5 short:flex-none short:overflow-visible"
    >
      {vehicles.map((vehicle) => (
        <li key={vehicle.id} className="flex items-center gap-3 py-3">
          <span
            className={`relative grid size-10 shrink-0 place-items-center rounded-full ${ICON_COLOR[vehicle.status]}`}
          >
            <VehicleIcon kind={vehicle.kind} />
            <span className="sr-only">{content.kind[vehicle.kind]}</span>
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate">{findArea(vehicle.areaId)?.properties[lang]}</p>
            <p className="text-sm text-shallow">
              <bdi>{vehicle.id}</bdi>
            </p>
          </div>

          <p className="text-sm tabular-nums">
            {vehicle.status === "moving"
              ? speedFormat.format(vehicle.speed)
              : content.status[vehicle.status]}
          </p>
        </li>
      ))}
    </ul>
  );
}
