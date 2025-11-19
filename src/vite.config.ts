import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
  server: {
    host: true,
    port: 3000,
    // allow the specified ngrok host to access the dev server
    allowedHosts: ["unrevivable-gunner-incompletely.ngrok-free.dev"],
  },
});
