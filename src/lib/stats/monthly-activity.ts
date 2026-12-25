import { cacheLife } from "next/cache";
import { serverClient } from "@/lib/supabase/server";

const MONTHS_SHOWN = 12;

export interface ActivityMonth {
  month: string;
  players: number;
  downloads: number;
}

// Whole months only, oldest first; throws like getCatalogStats, so the last good page stays
export async function getMonthlyActivity(): Promise<ActivityMonth[]> {
  "use cache";
  cacheLife("hours");

  const { data, error } = await serverClient()
    .from("monthly_activity")
    .select("month, active_players, downloads")
    .order("month", { ascending: false })
    .limit(MONTHS_SHOWN);

  if (error) {
    throw new Error(`Supabase monthly_activity error: ${error.message}`);
  }

  return data
    .flatMap(({ month, active_players, downloads }) =>
      month === null
        ? []
        : {
            month: month.slice(0, 7),
            players: active_players ?? 0,
            downloads: downloads ?? 0,
          }
    )
    .toReversed();
}
