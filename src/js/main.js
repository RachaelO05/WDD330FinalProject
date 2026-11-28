import { loadHeaderFooter } from "./utils.mjs";

loadHeaderFooter().catch((error) => {
    console.error("Error loading header or footer:", error);
});