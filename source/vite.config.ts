import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Both pages are written out as plain HTML at build time, so the finished site
// in dist/client is static and can be hosted anywhere.
export default defineConfig({
  // "/" on its own domain, "/Picassos/" on GitHub Pages (set by scripts/pages.mjs).
  base: process.env.BASE_PATH ?? "/",
  plugins: [
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false, autoSubfolderIndex: false },
      pages: [{ path: "/" }, { path: "/order" }],
    }),
    react(),
  ],
});
