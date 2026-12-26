import { cacheLife } from "next/cache";
import { getImageUrl } from "@/lib/images";
import { serverClient } from "@/lib/supabase/server";
import {
  type CatalogSummary,
  type GameEntry,
  type RankedGame,
  summarizeCatalog,
  toEntry,
} from "./summarize-catalog";

const AWAITED_LIMIT = 10;
const HAS_CYRILLIC = /\p{Script=Cyrillic}/u;

type Shown<Entry extends GameEntry> = Omit<
  Entry,
  "steamAppId" | "imagePath" | "updatedAt"
> & {
  // The Steam name of a game the catalog lists under a Ukrainian one
  latinName: string;
  imageUrl: string | null;
};

export type StatsGame = Shown<RankedGame>;
export type StatsAwaited = Shown<GameEntry & { subscriptions: number }>;

interface CatalogStats extends Omit<CatalogSummary, "ranking"> {
  ranking: StatsGame[];
  awaited: StatsAwaited[];
}

async function fetchSteamNames(
  entries: GameEntry[]
): Promise<Map<number, string>> {
  const appIds = entries
    .filter((entry) => HAS_CYRILLIC.test(entry.name))
    .flatMap((entry) => entry.steamAppId ?? []);

  const { data, error } = await serverClient()
    .from("steam_apps")
    .select("app_id, name")
    .in("app_id", appIds);

  if (error) {
    console.error("Supabase steam_apps error:", error);
    return new Map();
  }

  return new Map(data.map((app) => [app.app_id, app.name]));
}

function toShown<Entry extends GameEntry>(
  { steamAppId, imagePath, updatedAt, ...entry }: Entry,
  steamNames: Map<number, string>
): Shown<Entry> {
  const steamName = HAS_CYRILLIC.test(entry.name)
    ? steamNames.get(steamAppId ?? 0)
    : undefined;
  return {
    ...entry,
    latinName: steamName ?? entry.name,
    imageUrl: getImageUrl(imagePath, updatedAt),
  };
}

// Throws instead of returning an empty value: Next then keeps serving the last good /stats page
export async function getCatalogStats(): Promise<CatalogStats> {
  "use cache";
  cacheLife("hours");

  const [games, planned] = await Promise.all([
    serverClient()
      .from("games")
      .select(
        "slug, name, team, downloads, downloads_30d, capsule_path, banner_path, created_at, updated_at, is_adult, steam_app_id, steam_tag_ids, translation_hours(hours)"
      )
      .eq("approved", true)
      .eq("hide", false),
    serverClient()
      .from("games")
      .select(
        "slug, name, team, capsule_path, banner_path, updated_at, steam_app_id, subscriptions"
      )
      .eq("approved", true)
      .eq("hide", false)
      .eq("status", "planned")
      .eq("is_adult", false)
      .gt("subscriptions", 0)
      .order("subscriptions", { ascending: false })
      .order("name")
      .limit(AWAITED_LIMIT),
  ]);

  if (games.error) {
    throw new Error(`Supabase games error: ${games.error.message}`);
  }
  if (planned.error) {
    throw new Error(`Supabase planned games error: ${planned.error.message}`);
  }

  const { ranking, ...summary } = summarizeCatalog(
    games.data.map(({ translation_hours, ...row }) => ({
      ...row,
      hours: translation_hours[0]?.hours ?? 0,
    })),
    new Date()
  );
  const awaited = planned.data.map((row) => ({
    ...toEntry(row),
    subscriptions: row.subscriptions ?? 0,
  }));
  const steamNames = await fetchSteamNames([...ranking, ...awaited]);

  return {
    ...summary,
    ranking: ranking.map((game) => toShown(game, steamNames)),
    awaited: awaited.map((translation) => toShown(translation, steamNames)),
  };
}
