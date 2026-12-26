import { describe, expect, it } from "vitest";

import casos from "./casosDeSalud.json";
import { nivelDeSalud } from "./senalesSalud";

/* Los mismos casos los corre SenalesDeSaludTest en el backend. */
describe("nivelDeSalud", () => {
  for (const [nivel, frases] of Object.entries(casos)) {
    it.each(frases)(`${nivel}: %s`, (frase) => {
      expect(nivelDeSalud(frase)).toBe(nivel);
    });
  }
});
