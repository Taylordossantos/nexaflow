import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      // Cobertura medida sobre a lógica de negócio e a persistência.
      // Os módulos de interface são verificados manualmente no navegador.
      include: ["js/domain/**", "js/core/storage.js"],
      reporter: ["text", "html"],
    },
  },
});
