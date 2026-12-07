// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { endpointCountBucket, toTrackedMethod, trackEvent } from "./analytics";

afterEach(() => {
  delete window.umami;
});

describe("endpointCountBucket", () => {
  it("buckets endpoint counts coarsely", () => {
    expect(endpointCountBucket(1)).toBe("1-10");
    expect(endpointCountBucket(10)).toBe("1-10");
    expect(endpointCountBucket(11)).toBe("11-50");
    expect(endpointCountBucket(50)).toBe("11-50");
    expect(endpointCountBucket(51)).toBe("50+");
  });
});

describe("toTrackedMethod", () => {
  it("normalizes known verbs and collapses anything else to 'other'", () => {
    expect(toTrackedMethod("POST")).toBe("post");
    expect(toTrackedMethod("get")).toBe("get");
    expect(toTrackedMethod("https://internal.example/secret")).toBe("other");
  });
});

describe("trackEvent", () => {
  it("does nothing when the tracker isn't loaded", () => {
    expect(() => trackEvent("request_sent", { method: "get" })).not.toThrow();
  });

  it("forwards the event to umami when loaded", () => {
    const track = vi.fn();
    window.umami = { track };
    trackEvent("spec_loaded", { result: "success", endpointCountBucket: "11-50" });
    expect(track).toHaveBeenCalledWith("spec_loaded", {
      result: "success",
      endpointCountBucket: "11-50",
    });
  });

  it("swallows tracker errors", () => {
    window.umami = {
      track: () => {
        throw new Error("boom");
      },
    };
    expect(() => trackEvent("spec_loaded", { result: "fail" })).not.toThrow();
  });
});
