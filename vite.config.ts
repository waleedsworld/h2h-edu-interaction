import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2020",
    cssMinify: true,
    minify: "esbuild",
    sourcemap: mode !== "production",
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Split heavy vendor code into cacheable, parallel-loadable chunks
        // so the initial payload stays small and updates invalidate less.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/[\\/]react(-dom|-router-dom)?[\\/]/.test(id)) return "react-vendor";
          if (id.includes("@radix-ui")) return "radix-vendor";
          if (id.includes("recharts") || id.includes("d3-")) return "charts-vendor";
          if (id.includes("@tanstack")) return "query-vendor";
          return "vendor";
        },
      },
    },
  },
  esbuild: {
    // Drop debug noise from production bundles.
    drop: mode === "production" ? ["console", "debugger"] : [],
  },
}));
