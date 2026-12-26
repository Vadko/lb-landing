import { cacheLife } from "next/cache";
import { serverClient } from "@/lib/supabase/server";

const MONTHS_SHOWN = 12;

export interface ActivityMonth {
  month: string;
  players: number;
  // null in a month without complete data
  returning: number | null;
  downloads: number;
  hours: number | null;
}

// Whole months only, oldest first; throws like getCatalogStats, so the last good page stays
export async function getMonthlyActivity(): Promise<ActivityMonth[]> {
  "use cache";
  cacheLife("hours");

  const { data, error } = await serverClient()
    .from("monthly_activity")
    .select(
      "month, players:active_players, returning:returning_players, downloads, hours"
    )
    .order("month", { ascending: false })
    .limit(MONTHS_SHOWN)
    .overrideTypes<ActivityMonth[], { merge: false }>();

  if (error) {
    throw new Error(`Supabase monthly_activity error: ${error.message}`);
  }

  return data.toReversed();
}
