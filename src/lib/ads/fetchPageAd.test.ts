import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchPageAd } from "./fetchPageAd";

const mockFetch = vi.fn();
const { signal } = new AbortController();
const load = () => fetchPageAd("game-1", "some-game", signal);

const BANNER = {
  id: "c1",
  image_path: "banners/a.webp",
  link: "https://example.com",
  pricing_model: "cpm",
};

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal("fetch", mockFetch);
});

afterEach(() => vi.unstubAllGlobals());

describe("fetchPageAd", () => {
  it("asks for the site's square of this translation, naming no visitor", async () => {
    mockFetch.mockResolvedValue(Response.json({ banner: null, serve_id: "s" }));
    await load();

    const url = new URL(mockFetch.mock.calls[0][0], "https://example.com");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      placement: "site_game_page",
      type: "small_square",
      game_id: "game-1",
      game_slug: "some-game",
    });
  });

  it.each([
    [
      "our banner, even with the network allowed",
      { banner: BANNER, serve_id: "s", network: true },
      { kind: "banner", banner: BANNER, serveId: "s" },
    ],
    [
      "the network in an empty slot",
      { banner: null, serve_id: "s", network: true },
      { kind: "network" },
    ],
    [
      "nothing without the network",
      { banner: null, serve_id: "s", network: false },
      null,
    ],
    [
      "nothing from a server that predates the network",
      { banner: null, serve_id: "s" },
      null,
    ],
  ])("shows %s", async (_case, body, expected) => {
    mockFetch.mockResolvedValue(Response.json(body));
    expect(await load()).toEqual(expected);
  });

  it("shows nothing when the server fails or a blocker stops the request", async () => {
    mockFetch.mockResolvedValueOnce(new Response("", { status: 500 }));
    expect(await load()).toBeNull();

    mockFetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    expect(await load()).toBeNull();
  });
});
