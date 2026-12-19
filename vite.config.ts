import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  // Project Pages sites are served from /<repository-name>/.
  // During local dev Vite stays at / so localhost URLs work normally.
  base: command === "build" ? "/football-legends/" : "/",
  plugins: [react()]
}));
