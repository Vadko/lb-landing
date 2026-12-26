"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import type { StatsGame } from "@/lib/stats/catalog-stats";

async function fetchStatsGames(): Promise<StatsGame[]> {
  const response = await fetch("/api/stats-games");

  if (!response.ok) {
    throw new Error("Failed to fetch the games ranking");
  }

  return response.json();
}

export function useStatsGames({ enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: queryKeys.stats.games,
    queryFn: fetchStatsGames,
    staleTime: 60 * 60 * 1000,
    // Offline the default mode pauses the query, and the table would show neither progress nor an error
    networkMode: "always",
    enabled,
  });
}
