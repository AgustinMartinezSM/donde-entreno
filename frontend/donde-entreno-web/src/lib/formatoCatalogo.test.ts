import { describe, expect, it } from "vitest";

import {
  formatearDiaSemana,
  formatearHora,
  formatearPrecio,
  ordenarHorarios,
} from "./formatoCatalogo";

describe("formato de horarios y precios", () => {
  it("saca los segundos de la hora", () => {
    expect(formatearHora("18:00:00")).toBe("18:00");
    expect(formatearHora("18:00")).toBe("18:00");
  });

  it("devuelve los tildes que el backend no manda", () => {
    expect(formatearDiaSemana("MIERCOLES")).toBe("Miércoles");
    expect(formatearDiaSemana(null)).toBeNull();
  });

  it("no muestra un precio que no existe", () => {
    expect(formatearPrecio(12000)).toMatch(/^\$\s12\.000$/);
    expect(formatearPrecio(0)).toBeNull();
    expect(formatearPrecio(null)).toBeNull();
  });

  it("ordena de lunes a domingo y después por hora", () => {
    const horarios = [
      { diaSemana: "DOMINGO", horaInicio: "10:00" },
      { diaSemana: "LUNES", horaInicio: "19:00" },
      { diaSemana: "LUNES", horaInicio: "08:00" },
    ];

    expect(ordenarHorarios(horarios)).toEqual([
      horarios[2],
      horarios[1],
      horarios[0],
    ]);
  });
});
