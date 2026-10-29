import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // Bind to a specific IP only when VITE_DEV_HOST is set (e.g. production server).
  // Otherwise listen on all interfaces so http://localhost:3007 and LAN IPs both work.
  const host = env.VITE_DEV_HOST || true;

  return {
    plugins: [react()],
    server: {
      host,
      port: 3007,
      watch: {
        ignored: ["**/dist/**", "**/.git/**"],
      },
    },
    preview: {
      host: "127.0.0.1",
      port: 4173,
      strictPort: true,
    },
  };
});
