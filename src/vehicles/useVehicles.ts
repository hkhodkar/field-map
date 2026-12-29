import { useQuery } from "@tanstack/react-query";
import { fetchVehicles } from "./fakeServer";

export const POLL_INTERVAL = 2000; // ms

// By default polling pauses in a hidden tab, and a tab that comes back fetches at once
export function useVehicles() {
  // Read only `data`: a component renders again only for the fields it reads,
  // and `isFetching`, for example, changes twice per update
  const { data } = useQuery({
    queryKey: ["vehicles"],
    queryFn: fetchVehicles,
    refetchInterval: POLL_INTERVAL,
  });
  return data;
}
