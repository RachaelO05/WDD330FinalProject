
import js from "@eslint/js";
import globals from "globals";

export default [
    {
        files: ["src/js/**/*.{js,mjs}"],

        languageOptions: {
            globals: globals.browser
        },

        rules: js.configs.recommended.rules
    }
];
