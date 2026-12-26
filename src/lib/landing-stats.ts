import { cacheLife } from "next/cache";
import { getFromCache, setCache } from "@/lib/cache";
import { serverClient } from "@/lib/supabase/server";

const CACHE_KEY = "landing:stats";
const CACHE_TTL_SECONDS = 86400;

interface LandingStats {
  totalDownloads: number;
  totalPlaytimeHours: number;
  totalUniquePlayers: number;
  totalCreators: number;
  totalSupporters: number;
  dau: number;
}

async function fetchFromSupabase(): Promise<LandingStats> {
  const supabase = serverClient();
  const { data, error } = await supabase.rpc("get_landing_stats").single();

  if (error) {
    throw new Error(`Supabase RPC error: ${error.message}`);
  }

  return {
    totalDownloads: Number(data.total_downloads),
    totalPlaytimeHours: Math.round(Number(data.total_playtime_hours)),
    totalUniquePlayers: Number(data.total_unique_players),
    totalCreators: Number(data.total_creators),
    totalSupporters: Number(data.total_supporters),
    dau: Number(data.dau),
  };
}

// A deploy prerenders /stats without Redis, so its totals can be newer than the home page's until it refreshes
export async function loadLandingStats(): Promise<{
  stats: LandingStats;
  cached: boolean;
}> {
  const cached = await getFromCache<LandingStats>(CACHE_KEY);
  if (cached) {
    return { stats: cached, cached: true };
  }

  const stats = await fetchFromSupabase();
  await setCache(CACHE_KEY, stats, CACHE_TTL_SECONDS);
  return { stats, cached: false };
}

export async function getLandingStats(): Promise<LandingStats> {
  "use cache";
  cacheLife("hours");

  const { stats } = await loadLandingStats();
  return stats;
}
