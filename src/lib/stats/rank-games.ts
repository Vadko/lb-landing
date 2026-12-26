import type { StatsGame } from "./catalog-stats";

export const GAME_MEASURES = ["downloads", "downloads30d", "hours"] as const;

export type GameMeasure = (typeof GAME_MEASURES)[number];

// Drops what people skip when they type: accents, dots and apostrophes
function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\p{M}.'’ʼ]/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function rankGames(
  games: StatsGame[],
  query: string,
  measure: GameMeasure
): StatsGame[] {
  const words = normalize(query).split(" ");
  return games
    .filter((game) => {
      const text = `${game.name} ${game.latinName}`;
      // "Half-Life" is found both as "half life" and as "halflife"
      const names = `${normalize(text)} ${normalize(text.replaceAll("-", ""))}`;
      return words.every((word) => names.includes(word));
    })
    .sort((a, b) => b[measure] - a[measure]);
}
