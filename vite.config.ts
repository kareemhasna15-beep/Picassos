import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Both pages are written out as plain HTML at build time, so the finished site
// in dist/client is static and can be hosted anywhere.
export default defineConfig({
  plugins: [
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false },
      pages: [{ path: "/" }, { path: "/order" }],
    }),
    react(),
  ],
});
