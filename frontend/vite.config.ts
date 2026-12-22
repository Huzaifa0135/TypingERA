import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "TypingERA",
        short_name: "TypingERA",
        description: "Hacker-dashboard typing trainer: backlit keyboard, weak-key drills, ghost races and challenge links",
        theme_color: "#000000",
        background_color: "#000000",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        ],
      },
      workbox: {
        // Offline (Module 4): precache the app shell + JS bundle, which
        // contains all three text libraries.
        globPatterns: ["**/*.{js,css,html,ico,png,svg,mp3,webmanifest}"],
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: "CacheFirst",
            options: { cacheName: "google-fonts", expiration: { maxEntries: 20 } },
          },
        ],
      },
    }),
  ],
});