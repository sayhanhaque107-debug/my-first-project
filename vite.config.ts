import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
// @ts-expect-error local ESM plugin without types
import { voicePlugin } from "./scripts/voice-plugin.mjs";

// Bind to all interfaces so Try Live / remote browsers can reach the VM.
export default defineConfig({
  plugins: [react(), voicePlugin()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
});
