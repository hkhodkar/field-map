import { useLang } from "../i18n/lang";
import { STATUSES, type Vehicle, type VehicleStatus } from "./vehicles";

const STATUS_COLOR: Record<VehicleStatus, string> = {
  moving: "bg-signal",
  stopped: "bg-shallow",
  offline: "bg-coral",
};

export function FleetSummary({ vehicles }: { vehicles: Vehicle[] }) {
  const { content } = useLang();

  const counts = STATUSES.map((status) => ({
    status,
    count: vehicles.filter((vehicle) => vehicle.status === status).length,
  }));
  const moving = vehicles.filter(
    (vehicle) => vehicle.status === "moving",
  ).length;

  return (
    <section className="px-5 pb-4 md:pb-5">
      <p className="text-xl leading-snug font-light text-balance md:text-2xl">
        {content.summary(moving, vehicles.length)}
      </p>

      <div className="mt-4 flex h-2.5 gap-1" aria-hidden="true">
        {counts.map(({ status, count }) => (
          <span
            key={status}
            className={`rounded-full ${STATUS_COLOR[status]}`}
            style={{ flexGrow: count }}
          />
        ))}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-salt">
        {counts.map(({ status, count }) => (
          <li key={status} className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${STATUS_COLOR[status]}`} />
            {content.status[status]} {count}
          </li>
        ))}
      </ul>
    </section>
  );
}
