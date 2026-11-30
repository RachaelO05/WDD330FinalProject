import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
    root: "src",
    envDir: "..",
    base: "/WDD330FinalProject/",

    build: {
        outDir: "../dist",
        rollupOptions: {
            input: {
                main: resolve(__dirname, "src/index.html"),
                information: resolve(__dirname, "src/information-pages/index.html"),
                cards: resolve(__dirname, "src/trading-cards/index.html"),
                wishlist: resolve(__dirname, "src/wishlist/index.html"),
            }
        }
    }
});