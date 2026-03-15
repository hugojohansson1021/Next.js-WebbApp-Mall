import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),

  {
    // 1) Slå av varningen "Unused eslint-disable directive"
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },

    // 2) Ta bort/ersätt regeln som inte finns
    rules: {
      // TA BORT om du har denna någonstans:
      // "@typescript-eslint/no-unused-any": "error",

      // (valfritt) ersätt med den som faktiskt finns
      "@typescript-eslint/no-explicit-any": "warn",

      // (valfritt) hjälp-regel så du kan ignorera saker som börjar med _
      "@typescript-eslint/no-unused-vars": ["warn", {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      }],
    },
  },
];

export default eslintConfig;