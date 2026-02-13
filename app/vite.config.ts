import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import checker from "vite-plugin-checker";

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        tsconfigPaths(),
        checker({
            typescript: true,
        }),
    ],
    server: {
        port: 3000,
    },
    build: {
        target: "safari13",
        minify: "esbuild",
    },
    esbuild: {
        supported: {
            "top-level-await": true,
        },
    },
});
