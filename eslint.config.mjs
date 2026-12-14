import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    files: ["src/**/*.js", "test/**/*.test.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "module",
      globals: globals.browser
    },
    rules: {
      indent: ["error", 2, {SwitchCase: 1}],
      "linebreak-style": ["error", "unix"],
      quotes: ["error", "double"],
      semi: ["error", "always"],
      "no-trailing-spaces": "error"
    }
  },
  {
    files: ["test/**/*.test.js"],
    languageOptions: {
      globals: {...globals.browser, ...globals.jest}
    },
    rules: {
      quotes: ["error", "double", {avoidEscape: true}]
    }
  },
  {
    files: ["test/styleMock.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node
    }
  }
];
