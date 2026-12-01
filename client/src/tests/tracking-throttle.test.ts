// Runtime validation coverage for throttled WebSocket UI updates.
import { describe, expect, it } from "vitest";
import { shouldUpdateLocation } from "../features/tracking/useLiveTracking";

describe("location update throttling", () => {
  it("accepts at most one update from ten points in a 500ms window", () => {
    let lastUpdate = 0;
    let accepted = 0;
    for (let index = 0; index < 10; index += 1) {
      const now = 1000 + index * 50;
      if (shouldUpdateLocation(now, lastUpdate)) {
        accepted += 1;
        lastUpdate = now;
      }
    }

    expect(accepted).toBe(1);
    expect(shouldUpdateLocation(1500, lastUpdate)).toBe(true);
  });
});
