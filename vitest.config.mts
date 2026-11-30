import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirror tsconfig's "@/*" path alias. fileURLToPath handles the space in
    // the project folder name (a URL pathname would encode it as %20).
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Pure logic only (terminal commands, chart math, background systems).
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
