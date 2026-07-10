import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // Client components ("use client") and proxy.ts only — Vitest doesn't
    // support async Server Components (see Next.js's own testing docs), so
    // the async page.tsx files are exercised by the manual/live-API
    // verification instead, not unit tests.
    exclude: ["node_modules/**", ".next/**"],
  },
});
