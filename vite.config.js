
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    proxy: {
      "/api-proxy": {
        target: "https://spay.live/spayliveBackend/public",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api-proxy/, ""),
      },
      "/storage-proxy": {
        target: "https://spay.live/spayliveBackend/public",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/storage-proxy/, "/storage"),
      },
    },
  },
});
