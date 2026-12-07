// The single entry point for product analytics. Never call `window.umami`
// directly elsewhere.
//
// Privacy rule: event data must be coarse and fixed-vocabulary. NEVER pass
// URLs, hostnames, paths, headers, bodies, tokens, spec contents or any other
// user input. The typed event map below enforces this: every property is a
// closed union, never a free-form string.
//
// The Umami tracker is only present when VITE_UMAMI_WEBSITE_ID was set at
// build time (see vite.config.ts) and the visitor hasn't enabled Do Not
// Track. Otherwise every call here is a no-op.

import { httpMethods, type HttpMethod } from "../features/explorer/types";

export type EndpointCountBucket = "1-10" | "11-50" | "50+";
export type TrackedMethod = HttpMethod | "other";

export interface AnalyticsEvents {
  spec_loaded:
    | { result: "success"; endpointCountBucket: EndpointCountBucket }
    | { result: "fail" };
  request_sent: { method: TrackedMethod };
}

/** Narrows any method string to a known verb, so free text never leaks. */
export function toTrackedMethod(method: string): TrackedMethod {
  const m = method.toLowerCase();
  return (httpMethods as readonly string[]).includes(m)
    ? (m as HttpMethod)
    : "other";
}

interface UmamiTracker {
  track: (event: string, data?: Record<string, string>) => void;
}

declare global {
  interface Window {
    umami?: UmamiTracker;
  }
}

export function endpointCountBucket(count: number): EndpointCountBucket {
  if (count <= 10) return "1-10";
  if (count <= 50) return "11-50";
  return "50+";
}

export function trackEvent<K extends keyof AnalyticsEvents>(
  name: K,
  data: AnalyticsEvents[K],
): void {
  if (typeof window === "undefined") return;
  const tracker = window.umami;
  if (!tracker || typeof tracker.track !== "function") return;
  try {
    tracker.track(name, data as Record<string, string>);
  } catch {
    // Analytics must never break the app.
  }
}
