// Steam tag ids. The rest of a game's tags are moods and features, not genres
export const GENRE_TAGS = {
  action: 19,
  adventure: 21,
  rpg: 122,
  horror: 1667,
  shooter: 1774,
  strategy: 9,
  puzzle: 1664,
  survival: 1662,
  simulation: 599,
  platformer: 1625,
} as const;

export type Genre = keyof typeof GENRE_TAGS;

export const GENRES = Object.keys(GENRE_TAGS) as Genre[];
