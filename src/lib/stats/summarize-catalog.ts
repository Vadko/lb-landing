import { teamToSlug } from "@/lib/transliterate";
import type { Game } from "@/lib/types";
import { GENRE_TAGS, GENRES, type Genre } from "./genres";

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
> & { hours: number };

type EntryRow = Pick<
  CatalogRow,
  | "slug"
  | "name"
  | "team"
  | "capsule_path"
  | "banner_path"
  | "updated_at"
  | "steam_app_id"
>;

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
  genres: GenreDownloads[];
  growth: CatalogMonth[];
}

function lastMonths(now: Date, count: number): string[] {
  const first = now.getUTCMonth() - count + 1;
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(now.getUTCFullYear(), first + index, 1))
      .toISOString()
      .slice(0, 7)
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

const teamPath = (row: EntryRow) =>
  `/games/${row.slug}/${teamToSlug(row.team)}`;

export function toEntry(row: EntryRow, path = teamPath(row)): GameEntry {
  return {
    slug: row.slug,
    name: row.name,
    path,
    steamAppId: row.steam_app_id,
    imagePath: row.capsule_path ?? row.banner_path,
    updatedAt: row.updated_at,
  };
}

function toRankedGame(translations: CatalogRow[]): RankedGame {
  // Translations of one game can name it differently, and the query returns them in no order
  const main = translations.reduce((best, t) =>
    (t.downloads ?? 0) > (best.downloads ?? 0) ? t : best
  );
  return {
    ...toEntry(
      main,
      translations.length === 1 ? undefined : `/games/${main.slug}`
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
  const added = rows.map((row) => row.created_at.slice(0, 7));

  return {
    games: games.length,
    translations: rows.length,
    ranking: games
      .filter((translations) => !translations.some((t) => t.is_adult))
      .map(toRankedGame)
      .sort((a, b) => b.downloads - a.downloads),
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
