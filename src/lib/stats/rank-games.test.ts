import { describe, expect, it } from "vitest";
import type { StatsGame } from "./catalog-stats";
import { rankGames } from "./rank-games";

function game(name: string, overrides: Partial<StatsGame> = {}): StatsGame {
  return {
    slug: name,
    name,
    latinName: name,
    path: `/games/${name}`,
    imageUrl: null,
    downloads: 0,
    downloads30d: 0,
    hours: 0,
    ...overrides,
  };
}

const found = (names: string[], query: string) =>
  rankGames(
    names.map((name) => game(name)),
    query,
    "downloads"
  ).map(({ name }) => name);

describe("rankGames", () => {
  it("orders all games by the chosen measure without touching the input", () => {
    const games = [
      game("a", { downloads: 3, downloads30d: 1, hours: 2 }),
      game("b", { downloads: 2, downloads30d: 3, hours: 1 }),
      game("c", { downloads: 1, downloads30d: 2, hours: 3 }),
    ];
    const order = (measure: Parameters<typeof rankGames>[2]) =>
      rankGames(games, " ", measure)
        .map(({ name }) => name)
        .join("");

    expect(order("downloads30d")).toBe("bca");
    expect(order("hours")).toBe("cab");
    expect(order("downloads")).toBe("abc");
    expect(games.map(({ name }) => name).join("")).toBe("abc");
  });

  it("finds a whole series by words in any order", () => {
    const names = ["Resident Evil 2", "RESIDENT EVIL 4", "Evil Genius"];

    expect(found(names, "resident evil")).toEqual(names.slice(0, 2));
    expect(found(names, "evil 4 resident")).toEqual(["RESIDENT EVIL 4"]);
    expect(found(names, "silent hill")).toEqual([]);
  });

  it.each([
    ["Baldur's Gate 3", "baldurs gate"],
    ["Baldur’s Gate 3", "baldur's"],
    ["F.E.A.R. 2: Project Origin", "fear 2"],
    ["NieR:Automata™", "nier automata"],
    ["Pokémon", "pokemon"],
    ["Half-Life 2", "half life"],
    ["Half-Life 2", "halflife 2"],
  ])("finds %s as %s", (name, query) => {
    expect(found([name, "Other"], query)).toEqual([name]);
  });

  it("finds a game by its Steam name too", () => {
    const local = game("local", { latinName: "The Witcher" });

    expect(rankGames([local], "witcher", "hours")).toEqual([local]);
    expect(rankGames([local], "local", "hours")).toEqual([local]);
  });
});
