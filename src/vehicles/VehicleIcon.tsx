import type { VehicleKind } from "./vehicles";

export function VehicleIcon({ kind }: { kind: VehicleKind }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "motorbike" ? (
        <>
          <circle cx="5" cy="16.5" r="3" />
          <circle cx="19" cy="16.5" r="3" />
          <path d="M8 16.5h4.5l4-5.5M19 16.5 15.5 7H13M4 10.5h5l2 2h4.5" />
        </>
      ) : (
        <>
          <path d="M5.5 16.5H3v-4l2.5-1L8 7h7l3.5 4.5 2.5 1v4h-2.5M9.5 16.5h5M5.5 11.5h13" />
          <circle cx="7.5" cy="16.5" r="2" />
          <circle cx="16.5" cy="16.5" r="2" />
        </>
      )}
    </svg>
  );
}
