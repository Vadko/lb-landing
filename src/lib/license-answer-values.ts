import {
  getReadablePlatform,
  type PlatformTranslator,
} from "@/helpers/getReadablePlatform";
import { type Game, isWorkshopTranslation } from "./types";

// GameFAQ and its FAQ JSON-LD both read these, so Google gets the answer the page shows
export const licenseAnswerValues = (
  tPlatform: PlatformTranslator,
  game: Pick<Game, "name" | "kind" | "platforms">
) => {
  const isWorkshop = isWorkshopTranslation(game);

  return {
    game: game.name,
    source:
      !isWorkshop && game.platforms.includes("other") ? "launcher" : "versions",
    // The Workshop lives only in Steam, so no other store applies to it
    platforms: isWorkshop
      ? "Steam"
      : game.platforms
          .map((platform) => getReadablePlatform(tPlatform, platform))
          .join(", ") || "Steam, GOG, Epic Games",
  };
};
