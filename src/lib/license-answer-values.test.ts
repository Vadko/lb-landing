import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { uk } from "@/i18n/uk";
import { licenseAnswerValues } from "./license-answer-values";

const tPlatform = createTranslator({
  locale: "uk",
  messages: uk,
  namespace: "storePlatform",
});

describe("licenseAnswerValues", () => {
  it("names the stores by their readable labels", () => {
    const values = licenseAnswerValues(tPlatform, {
      name: "Game",
      kind: "regular",
      platforms: ["steam", "battlenet"],
    });

    expect(values).toEqual({
      game: "Game",
      source: "versions",
      platforms: `${tPlatform("steam")}, ${tPlatform("battlenet")}`,
    });
  });

  it("points at the game's own launcher when a platform is other", () => {
    const values = licenseAnswerValues(tPlatform, {
      name: "Game",
      kind: "regular",
      platforms: ["other"],
    });

    expect(values.source).toBe("launcher");
  });

  it("names only Steam for a Workshop translation", () => {
    const values = licenseAnswerValues(tPlatform, {
      name: "Game",
      kind: "workshop",
      platforms: ["steam", "battlenet", "other"],
    });

    expect(values).toEqual({
      game: "Game",
      source: "versions",
      platforms: "Steam",
    });
  });

  it("falls back to the common stores when none are listed", () => {
    const values = licenseAnswerValues(tPlatform, {
      name: "Game",
      kind: "regular",
      platforms: [],
    });

    expect(values.platforms).toBe("Steam, GOG, Epic Games");
  });
});
