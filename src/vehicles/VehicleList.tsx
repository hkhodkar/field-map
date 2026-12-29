import { useEffect, useRef } from "react";
import { findArea } from "../areas/areas";
import { useLang } from "../i18n/lang";
import { VehicleIcon } from "./VehicleIcon";
import type { Vehicle, VehicleStatus } from "./vehicles";

const ICON_COLOR: Record<VehicleStatus, string> = {
  moving: "bg-signal text-mangrove",
  stopped: "bg-lagoon text-shallow",
  offline: "border border-coral text-coral",
};

type Props = {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  onSelectVehicle: (id: string | null) => void;
};

export function VehicleList({
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
}: Props) {
  const { lang, content } = useLang();
  const listRef = useRef<HTMLUListElement>(null);

  // A vehicle selected on the map may have its row far down the list
  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedVehicleId]);

  const speedFormat = new Intl.NumberFormat(content.locale, {
    style: "unit",
    unit: "kilometer-per-hour",
    maximumFractionDigits: 0,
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
      ref={listRef}
      aria-label={content.vehicles}
      className="min-h-0 flex-1 divide-y divide-lagoon overflow-y-auto border-t border-lagoon short:flex-none short:overflow-visible"
    >
      {vehicles.map((vehicle) => {
        const isSelected = vehicle.id === selectedVehicleId;
        return (
          <li key={vehicle.id}>
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectVehicle(isSelected ? null : vehicle.id)}
              className="flex w-full cursor-pointer items-center gap-3 px-5 py-2 text-start md:py-3 hover:bg-lagoon/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal aria-pressed:bg-lagoon/50"
            >
              <span
                className={`grid size-8 shrink-0 md:size-10 place-items-center rounded-full ${ICON_COLOR[vehicle.status]}`}
              >
                <VehicleIcon kind={vehicle.kind} />
                <span className="sr-only">{content.kind[vehicle.kind]}</span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate">
                  {findArea(vehicle.areaId)?.properties[lang]}
                </span>
                <span className="block text-sm text-shallow">
                  <bdi>{vehicle.id}</bdi>
                </span>
              </span>

              <span className="text-sm tabular-nums">
                {vehicle.status === "moving"
                  ? speedFormat.format(vehicle.speed)
                  : content.status[vehicle.status]}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
