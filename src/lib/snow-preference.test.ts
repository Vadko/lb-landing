import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const blocked = () => {
  throw new DOMException("The operation is insecure.", "SecurityError");
};

describe("snow preference with blocked storage", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the choice for the page and notifies subscribers", async () => {
    const { isSnowEnabled, setSnowEnabled, subscribeSnowPreference } =
      await import("./snow-preference");
    const listener = vi.fn();
    const unsubscribe = subscribeSnowPreference(listener);

    expect(isSnowEnabled()).toBe(true);

    setSnowEnabled(false);
    expect(isSnowEnabled()).toBe(false);
    expect(listener).toHaveBeenCalledTimes(1);

    setSnowEnabled(true);
    expect(isSnowEnabled()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
  });
});
