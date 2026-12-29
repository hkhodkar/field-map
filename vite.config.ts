import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // GitHub Pages serves the site from a folder with the name of the repository
  base: "/field-map/",
  plugins: [react(), tailwindcss()],
});
