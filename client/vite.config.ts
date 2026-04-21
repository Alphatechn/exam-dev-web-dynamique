import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

/**
 * Configuration Vite pour le projet GestPro
 * - React 18+ avec SWC pour une compilation plus rapide
 * - Alias @ pour les imports depuis src/
 * - Support des variables d'environnement avec VITE_
 */
export default defineConfig({
  server: {
    // IPv6 et IPv4
    host: "::",
    port: 5173,
    // Désactif l'overlay d'erreur Vite
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      // Permet d'utiliser @/components au lieu de ../../components
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Variables d'environnement exposées au frontend
  define: {
    "import.meta.env.VITE_APP_VERSION": JSON.stringify(
      process.env.npm_package_version || "1.0.0",
    ),
  },
  build: {
    // Optimisation pour la production
    minify: "esbuild",
    sourcemap: false, // Désactiver les source maps en production
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
});
