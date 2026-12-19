import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  // GitHub Pages publishes this repository under /football-legends/.
  // Keep local Vite development rooted at / for a normal localhost URL.
  base: command === "build" ? "/football-legends/" : "/",
  plugins: [react()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"]
  }
}));