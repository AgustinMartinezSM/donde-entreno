import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    /* Ninguna prueba sale a la red: la URL solo tiene que existir. */
    env: { NEXT_PUBLIC_API_URL: "http://api.test" },
  },
});
