import { cacheLife } from "next/cache";
import { getImageUrl } from "@/lib/images";
import { serverClient } from "@/lib/supabase/server";
import {
  type AwaitedTranslation,
  type CatalogSummary,
  type GameEntry,
  type RankedGame,
  summarizeCatalog,
} from "./summarize-catalog";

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
export type StatsAwaited = Shown<AwaitedTranslation>;

interface CatalogStats extends Omit<CatalogSummary, "ranking" | "awaited"> {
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
    throw new Error(`Supabase steam_apps error: ${error.message}`);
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

  const [games, playtime] = await Promise.all([
    serverClient()
      .from("games")
      .select(
        "id, slug, name, team, downloads, downloads_30d, capsule_path, banner_path, created_at, updated_at, is_adult, steam_app_id, steam_tag_ids, status, subscriptions"
      )
      .eq("approved", true)
      .eq("hide", false),
    serverClient().from("translation_hours").select("game_id, hours"),
  ]);

  if (games.error) {
    throw new Error(`Supabase games error: ${games.error.message}`);
  }
  if (playtime.error) {
    throw new Error(
      `Supabase translation_hours error: ${playtime.error.message}`
    );
  }

  const hours = new Map(playtime.data.map((row) => [row.game_id, row.hours]));
  const { ranking, awaited, ...summary } = summarizeCatalog(
    games.data.map((row) => ({ ...row, hours: hours.get(row.id) ?? 0 })),
    new Date()
  );
  const steamNames = await fetchSteamNames([...ranking, ...awaited]);

  return {
    ...summary,
    ranking: ranking.map((game) => toShown(game, steamNames)),
    awaited: awaited.map((translation) => toShown(translation, steamNames)),
  };
}
