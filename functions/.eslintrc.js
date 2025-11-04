module.exports = {
  root: true,
  env: {
    es6: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:import/errors",
    "plugin:import/warnings",
    "plugin:import/typescript",
    "google",
    "plugin:@typescript-eslint/recommended",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    project: ["tsconfig.json", "tsconfig.dev.json"],
    sourceType: "module",
    // tsconfigRootDir: __dirname, // Usually not needed unless tsconfig files are elsewhere
  },
  ignorePatterns: [
    "/lib/**/*", // Ignore built files.
    "/generated/**/*", // Ignore generated files.
  ],
  plugins: ["@typescript-eslint", "import"],
  rules: {
    quotes: ["error", "double"],
    "import/no-unresolved": 0, // Turn off for unresolved imports if needed
    indent: ["error", 2], // Enforce 2 spaces for indentation
    "max-len": "off", // <-- **এই লাইন-টা যোগ করা হলো**
    // Explicit any is used in the function, allow it for now or change code later
    "@typescript-eslint/no-explicit-any": "off", // Turn off explicit 'any' warnings
  },
  // settings: { // Usually not needed with project setting in parserOptions
  //   'import/resolver': {
  //     typescript: {},
  //   },
  // },
};
