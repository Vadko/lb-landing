import { cacheLife } from "next/cache";
import { serverClient } from "@/lib/supabase/server";
import {
  type CatalogSummary,
  summarizeCatalog,
  type TopGame,
} from "./summarize-catalog";

const HAS_CYRILLIC = /\p{Script=Cyrillic}/u;

export interface StatsGame extends TopGame {
  // The Steam name of a game the catalog lists under a Ukrainian one
  latinName: string;
}

interface CatalogStats extends Omit<CatalogSummary, "topGames"> {
  topGames: StatsGame[];
}

async function withLatinNames(games: TopGame[]): Promise<StatsGame[]> {
  const appIds = games
    .filter((game) => HAS_CYRILLIC.test(game.name))
    .flatMap((game) => game.steamAppId ?? []);

  const { data, error } = await serverClient()
    .from("steam_apps")
    .select("app_id, name")
    .in("app_id", appIds);

  if (error) {
    throw new Error(`Supabase steam_apps error: ${error.message}`);
  }

  const steamNames = new Map(data.map((app) => [app.app_id, app.name]));

  return games.map((game) => ({
    ...game,
    latinName: steamNames.get(game.steamAppId ?? 0) ?? game.name,
  }));
}

// Throws instead of returning an empty value: Next then keeps serving the last good /stats page
export async function getCatalogStats(): Promise<CatalogStats> {
  "use cache";
  cacheLife("hours");

  const { data, error } = await serverClient()
    .from("games")
    .select(
      "slug, name, team, downloads, downloads_30d, capsule_path, banner_path, created_at, updated_at, is_adult, steam_app_id, steam_tag_ids"
    )
    .eq("approved", true)
    .eq("hide", false);

  if (error) {
    throw new Error(`Supabase games error: ${error.message}`);
  }

  const summary = summarizeCatalog(data, new Date());
  return { ...summary, topGames: await withLatinNames(summary.topGames) };
}
