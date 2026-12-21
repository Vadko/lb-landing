import { useSyncExternalStore } from "react";
import { isSnowEnabled, subscribeSnowPreference } from "@/lib/snow-preference";

export function useSnowEnabled(): boolean {
  return useSyncExternalStore(
    subscribeSnowPreference,
    isSnowEnabled,
    () => true
  );
}
