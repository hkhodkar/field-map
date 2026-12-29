import { useQuery } from "@tanstack/react-query";
import { fetchVehicles } from "./fakeServer";

export const POLL_INTERVAL = 2000; // ms

// By default polling pauses in a hidden tab, and a tab that comes back fetches at once
export function useVehicles() {
  // Read only the needed fields: a component renders again only for the fields it reads,
  // and `isFetching`, for example, changes twice per update
  const { data, dataUpdatedAt, errorUpdatedAt } = useQuery({
    queryKey: ["vehicles"],
    queryFn: fetchVehicles,
    refetchInterval: POLL_INTERVAL,
    retry: 1, // the next poll is a retry too
    networkMode: "always", // without a network, fail and say so, instead of waiting silently
  });

  // Not `isError`: before the first data, every new try would switch it off for a moment
  return { vehicles: data, hasFailed: errorUpdatedAt > dataUpdatedAt };
}
