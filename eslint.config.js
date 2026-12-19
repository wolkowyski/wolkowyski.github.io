import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";
import globals from "globals";

export default [
  { ignores: ["dist/", ".astro/", "node_modules/", "public/", "cv/private/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ["src/scripts/**/*.js"],
    languageOptions: { globals: globals.browser, sourceType: "module" },
  },
  {
    files: ["test/**/*.js", "cv/**/*.js", "*.config.*"],
    languageOptions: { globals: globals.node },
  },
  {
    // The tests and the CV build run code inside the page too (page.evaluate).
    files: ["test/**/*.js", "cv/**/*.js"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    rules: {
      // Empty catch blocks are where storage is blocked: the comment inside says why.
      "no-empty": ["error", { allowEmptyCatch: true }],
      "@typescript-eslint/no-unused-vars": ["error", { caughtErrors: "none" }],
    },
  },
];
