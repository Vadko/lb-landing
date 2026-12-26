import type { Database } from "@/lib/database.types";
import { edgeFunction } from "./edgeFunction";

export type AdBanner = Pick<
  Database["public"]["Tables"]["banner_campaigns"]["Row"],
  "id" | "image_path" | "link" | "pricing_model"
>;

export type PageAd =
  | { kind: "banner"; banner: AdBanner; serveId: string }
  | { kind: "network" };

interface GetBannersResponse {
  banner: AdBanner | null;
  serve_id: string;
  network?: boolean;
}

// Null when there is nothing to show, whatever the reason: an ad blocker and a server failure included
export async function fetchPageAd(
  gameId: string,
  gameSlug: string,
  signal: AbortSignal
): Promise<PageAd | null> {
  const params = new URLSearchParams({
    placement: "site_game_page",
    type: "small_square",
    game_id: gameId,
    game_slug: gameSlug,
  });
  try {
    const response = await edgeFunction(`get-banners?${params}`, { signal });
    if (!response.ok) {
      return null;
    }
    const data: GetBannersResponse = await response.json();
    if (data.banner?.image_path) {
      return { kind: "banner", banner: data.banner, serveId: data.serve_id };
    }
    return data.network ? { kind: "network" } : null;
  } catch {
    return null;
  }
}
