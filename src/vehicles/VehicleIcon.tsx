import { ICON_PATHS } from "./iconPaths";
import type { VehicleKind } from "./vehicles";

export function VehicleIcon({ kind }: { kind: VehicleKind }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4.5 md:size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[kind]} />
    </svg>
  );
}
