import { teamToSlug } from "@/lib/transliterate";
import type { Game } from "@/lib/types";
import { GENRE_TAGS, GENRES, type Genre } from "./genres";

const AWAITED_LIMIT = 10;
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
  | "status"
  | "subscriptions"
> & { hours: number };

export interface GameEntry {
  slug: string;
  name: string;
  path: string;
  steamAppId: number | null;
  imagePath: string | null;
  updatedAt: string;
}

export interface RankedGame extends GameEntry {
  downloads: number;
  downloads30d: number;
  hours: number;
}

export interface AwaitedTranslation extends GameEntry {
  subscriptions: number;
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
  ranking: RankedGame[];
  awaited: AwaitedTranslation[];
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

function toEntry(row: CatalogRow, path: string): GameEntry {
  return {
    slug: row.slug,
    name: row.name,
    path,
    steamAppId: row.steam_app_id,
    imagePath: row.capsule_path ?? row.banner_path,
    updatedAt: row.updated_at,
  };
}

const teamPath = (row: CatalogRow) =>
  `/games/${row.slug}/${teamToSlug(row.team)}`;

function toRankedGame(translations: CatalogRow[]): RankedGame {
  // Translations of one game can name it differently, and the query returns them in no order
  const main = translations.reduce((best, t) =>
    (t.downloads ?? 0) > (best.downloads ?? 0) ? t : best
  );
  return {
    ...toEntry(
      main,
      translations.length === 1 ? teamPath(main) : `/games/${main.slug}`
    ),
    downloads: translations.reduce((sum, t) => sum + (t.downloads ?? 0), 0),
    downloads30d: translations.reduce((sum, t) => sum + t.downloads_30d, 0),
    hours: translations.reduce((sum, t) => sum + t.hours, 0),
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
    ranking: games
      .filter((translations) => !translations.some((t) => t.is_adult))
      .map(toRankedGame)
      .sort((a, b) => b.downloads - a.downloads),
    awaited: rows
      .filter((row) => row.status === "planned" && !row.is_adult)
      .map((row) => ({
        ...toEntry(row, teamPath(row)),
        subscriptions: row.subscriptions ?? 0,
      }))
      .filter((translation) => translation.subscriptions > 0)
      .sort((a, b) => b.subscriptions - a.subscriptions)
      .slice(0, AWAITED_LIMIT),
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
