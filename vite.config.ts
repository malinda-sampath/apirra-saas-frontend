/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Privacy-first analytics (Umami Cloud). The tracker is injected into
// index.html ONLY when VITE_UMAMI_WEBSITE_ID is set, so local dev, forks and
// tests send nothing. Search/hash are excluded and tracking is restricted to
// the production domain. The app never puts user input (spec URL, base URL)
// into the page URL - it travels in router state - so the only page paths
// are "/" and "/explorer". See "Privacy & analytics" in README.md.
const UMAMI_SCRIPT_SRC = "https://cloud.umami.is/script.js";
const UMAMI_DOMAINS = "apirra.malindasampath.com";

function umamiAnalytics(websiteId: string | undefined): Plugin {
  return {
    name: "apirra-umami-analytics",
    transformIndexHtml() {
      const id = websiteId?.trim();
      if (!id) return [];
      // Website IDs are UUIDs; refuse anything else rather than injecting an
      // arbitrary string into the HTML.
      if (!/^[0-9a-f-]{36}$/i.test(id)) {
        throw new Error("VITE_UMAMI_WEBSITE_ID must be an Umami website UUID");
      }
      return [
        {
          tag: "script",
          injectTo: "head",
          attrs: {
            defer: true,
            src: UMAMI_SCRIPT_SRC,
            "data-website-id": id,
            "data-domains": UMAMI_DOMAINS,
            "data-exclude-search": "true",
            "data-exclude-hash": "true",
            "data-do-not-track": "true",
          },
        },
      ];
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // Served from the root of the custom domain https://apirra.malindasampath.com
  // (GitHub Pages). If the site ever moves to a project URL like
  // https://<user>.github.io/<repo>/, set this to "/<repo>/" — the router
  // basename and demo spec path follow import.meta.env.BASE_URL automatically.
  base: "/",
  plugins: [
    react(),
    tailwindcss(),
    // loadEnv also picks up VITE_* from process.env (e.g. set in CI).
    umamiAnalytics(loadEnv(mode, process.cwd(), "VITE_").VITE_UMAMI_WEBSITE_ID),
  ],
  test: {
    // globals: true lets @testing-library/react auto-register its
    // afterEach(cleanup) hook (it detects a global `afterEach`) - without
    // it, DOM from one test leaks into the next within the same file.
    globals: true,
    // Default environment is Node (cheap); component tests opt into jsdom
    // per-file via a `// @vitest-environment jsdom` docblock instead of
    // paying for a DOM in every pure-logic test file.
    environment: "node",
    setupFiles: ["./src/test/setup.ts"],
    css: true,
    exclude: ["**/node_modules/**", "**/dist/**", "e2e/**"],
    pool: "forks",
    fileParallelism: false,
  },
}));
