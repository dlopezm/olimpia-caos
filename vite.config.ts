import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/olimpia-caos/",
  build: {
    rollupOptions: { input: ["index.html", "resum/2026/index.html"] },
  },
  plugins: [react()],
});
