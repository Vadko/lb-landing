import { describe, expect, it } from "vitest";
import { GENRE_TAGS } from "./genres";
import { type CatalogRow, summarizeCatalog } from "./summarize-catalog";

const NOW = new Date("2026-12-25T00:00:00Z");

function row(overrides: Partial<CatalogRow>): CatalogRow {
  return {
    slug: "game",
    name: "Game",
    team: "Team",
    downloads: 0,
    downloads_30d: 0,
    capsule_path: null,
    banner_path: null,
    created_at: "2026-01-15T12:00:00Z",
    updated_at: "2026-01-15T12:00:00Z",
    is_adult: false,
    steam_app_id: null,
    steam_tag_ids: null,
    hours: 0,
    ...overrides,
  };
}

describe("summarizeCatalog", () => {
  it("adds up the translations of one game and links to their overview", () => {
    const { games, translations, ranking } = summarizeCatalog(
      [
        row({
          slug: "a",
          team: "One",
          downloads: 5,
          downloads_30d: 1,
          hours: 3,
        }),
        row({
          slug: "a",
          team: "Two",
          downloads: 7,
          downloads_30d: 2,
          hours: 4,
        }),
        row({ slug: "b", team: "One", downloads: 10, downloads_30d: 4 }),
      ],
      NOW
    );

    expect({ games, translations }).toEqual({ games: 2, translations: 3 });
    expect(
      ranking.map(({ path, downloads, downloads30d, hours }) => ({
        path,
        downloads,
        downloads30d,
        hours,
      }))
    ).toEqual([
      { path: "/games/a", downloads: 12, downloads30d: 3, hours: 7 },
      { path: "/games/b/one", downloads: 10, downloads30d: 4, hours: 0 },
    ]);
  });

  it("names a game after its most downloaded translation", () => {
    const rows = [
      row({ name: "Minor", downloads: 1 }),
      row({ name: "Main", downloads: 9 }),
    ];

    expect(summarizeCatalog(rows, NOW).ranking[0].name).toBe("Main");
    expect(summarizeCatalog(rows.reverse(), NOW).ranking[0].name).toBe("Main");
  });

  it("leaves adult games out of the ranking but not out of the counts", () => {
    const { games, ranking } = summarizeCatalog(
      [row({ slug: "a", downloads: 5 }), row({ slug: "b", is_adult: true })],
      NOW
    );

    expect(games).toBe(2);
    expect(ranking.map((game) => game.slug)).toEqual(["a"]);
  });

  it("counts a game in each of its genres and puts the largest first", () => {
    const { genres } = summarizeCatalog(
      [
        row({
          downloads: 3,
          steam_tag_ids: [GENRE_TAGS.rpg, GENRE_TAGS.horror],
        }),
        row({ downloads: 4, steam_tag_ids: [GENRE_TAGS.horror] }),
        row({ downloads: null, steam_tag_ids: [GENRE_TAGS.action] }),
      ],
      NOW
    );

    expect(genres.slice(0, 2)).toEqual([
      { genre: "horror", downloads: 7 },
      { genre: "rpg", downloads: 3 },
    ]);
    expect(genres.find(({ genre }) => genre === "action")?.downloads).toBe(0);
  });

  it("accumulates the catalog over the last twelve months", () => {
    const { growth } = summarizeCatalog(
      [
        row({ created_at: "2025-11-10T12:00:00Z" }),
        row({ created_at: "2026-02-01T00:00:00Z" }),
        row({ created_at: "2026-12-01T12:00:00Z" }),
      ],
      NOW
    );

    expect(growth).toHaveLength(12);
    expect(growth[0]).toEqual({ month: "2026-01", translations: 1 });
    expect(growth[1]).toEqual({ month: "2026-02", translations: 2 });
    expect(growth.at(-1)).toEqual({ month: "2026-12", translations: 3 });
  });

  it("crosses the year boundary", () => {
    const { growth } = summarizeCatalog([], new Date("2027-02-10T00:00:00Z"));

    expect(growth[0].month).toBe("2026-03");
    expect(growth.at(-1)?.month).toBe("2027-02");
  });
});
