import { teamToSlug } from "@/lib/transliterate";
import type { Game } from "@/lib/types";
import { GENRE_TAGS, GENRES, type Genre } from "./genres";

const TOP_GAMES_LIMIT = 15;
const GROWTH_MONTHS = 12;

export type CatalogRow = Pick<
  Game,
  | "slug"
  | "name"
  | "team"
  | "downloads"
  | "downloads_30d"
  | "capsule_path"
  | "banner_path"
  | "created_at"
  | "updated_at"
  | "is_adult"
  | "steam_app_id"
  | "steam_tag_ids"
>;

export interface TopGame {
  slug: string;
  name: string;
  path: string;
  steamAppId: number | null;
  imagePath: string | null;
  updatedAt: string;
  downloads: number;
  downloads30d: number;
}

export interface GenreDownloads {
  genre: Genre;
  downloads: number;
}

export interface CatalogMonth {
  month: string;
  translations: number;
}

export interface CatalogSummary {
  games: number;
  translations: number;
  topGames: TopGame[];
  genres: GenreDownloads[];
  growth: CatalogMonth[];
}

// sv-SE prints a year and month as 2026-12
const kyivMonth = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric",
  month: "2-digit",
  timeZone: "Europe/Kyiv",
});

function lastMonths(now: Date, count: number): string[] {
  const [year, month] = kyivMonth.format(now).split("-").map(Number);
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(year, month - count + index, 1)).toISOString().slice(0, 7)
  );
}

function groupBySlug(rows: CatalogRow[]): CatalogRow[][] {
  const groups = new Map<string, CatalogRow[]>();
  for (const row of rows) {
    const group = groups.get(row.slug) ?? [];
    group.push(row);
    groups.set(row.slug, group);
  }
  return [...groups.values()];
}

function toTopGame(translations: CatalogRow[]): TopGame {
  // Translations of one game can name it differently, and the query returns them in no order
  const main = translations.reduce((best, t) =>
    (t.downloads ?? 0) > (best.downloads ?? 0) ? t : best
  );
  return {
    slug: main.slug,
    name: main.name,
    path:
      translations.length === 1
        ? `/games/${main.slug}/${teamToSlug(main.team)}`
        : `/games/${main.slug}`,
    steamAppId: main.steam_app_id,
    imagePath: main.capsule_path ?? main.banner_path,
    updatedAt: main.updated_at,
    downloads: translations.reduce((sum, t) => sum + (t.downloads ?? 0), 0),
    downloads30d: translations.reduce((sum, t) => sum + t.downloads_30d, 0),
  };
}

export function summarizeCatalog(
  rows: CatalogRow[],
  now: Date
): CatalogSummary {
  const games = groupBySlug(rows);
  const added = rows.map((row) => kyivMonth.format(new Date(row.created_at)));

  return {
    games: games.length,
    translations: rows.length,
    topGames: games
      .filter((translations) => !translations.some((t) => t.is_adult))
      .map(toTopGame)
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, TOP_GAMES_LIMIT),
    genres: GENRES.map((genre) => ({
      genre,
      downloads: rows
        .filter((row) => row.steam_tag_ids?.includes(GENRE_TAGS[genre]))
        .reduce((sum, row) => sum + (row.downloads ?? 0), 0),
    })).sort((a, b) => b.downloads - a.downloads),
    growth: lastMonths(now, GROWTH_MONTHS).map((month) => ({
      month,
      translations: added.filter((addedMonth) => addedMonth <= month).length,
    })),
  };
}
