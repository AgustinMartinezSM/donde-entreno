import { describe, expect, it } from "vitest";

import type { Actividad, HorarioActividad } from "../types/actividad";
import {
  clasesDelMomento,
  describirClases,
  leerMomentoYDia,
  momentoDeLaHora,
  ubicarPines,
} from "./costa";

function actividad(id: number, barrioNombre?: string): Actividad {
  return { id, titulo: `Actividad ${id}`, slug: `actividad-${id}`, barrioNombre };
}

function horario(
  actividadId: number,
  diaSemana: string,
  horaInicio: string,
  horaFin: string
): HorarioActividad {
  return { id: actividadId, actividadId, diaSemana, horaInicio, horaFin };
}

describe("momentoDeLaHora", () => {
  it.each([
    [4, "noche"],
    [5, "manana"],
    [11, "manana"],
    [12, "tarde"],
    [18, "tarde"],
    [19, "noche"],
  ])("a las %i es %s", (hora, momento) => {
    expect(momentoDeLaHora(hora)).toBe(momento);
  });
});

describe("leerMomentoYDia", () => {
  it("usa la hora de Mar del Plata, no la del servidor", () => {
    /* En UTC ya es domingo; en Mar del Plata sigue siendo sábado. */
    expect(leerMomentoYDia(new Date("2026-12-27T01:30:00Z"))).toEqual({
      momento: "noche",
      dia: "SABADO",
      hora: "22:30",
    });
  });
});

describe("describirClases", () => {
  it("junta los días que comparten horario", () => {
    const [clase] = describirClases(
      [actividad(1)],
      [
        horario(1, "JUEVES", "19:00:00", "20:30:00"),
        horario(1, "MARTES", "19:00:00", "20:30:00"),
      ]
    );

    expect(clase.cuando).toBe("Mar y jue, 19:00 a 20:30");
  });

  it("avisa cuando hay más de un horario", () => {
    const [clase] = describirClases(
      [actividad(1)],
      [
        horario(1, "LUNES", "08:00:00", "09:00:00"),
        horario(1, "VIERNES", "18:00:00", "19:00:00"),
      ]
    );

    expect(clase.cuando).toBe("Lun, 08:00 a 09:00 y más");
  });

  it("no inventa un horario si la API no lo trajo", () => {
    expect(describirClases([actividad(1)], [])[0].cuando).toBeNull();
  });
});

describe("clasesDelMomento", () => {
  const actividades = [actividad(1), actividad(2), actividad(3)];
  const horarios = [
    horario(1, "LUNES", "19:00:00", "20:00:00"),
    horario(2, "MARTES", "20:00:00", "21:00:00"),
    horario(3, "MARTES", "09:00:00", "10:00:00"),
  ];

  it("pone primero las que quedan para hoy y deja afuera otros momentos", () => {
    const clases = clasesDelMomento(actividades, horarios, "noche", {
      dia: "MARTES",
      hora: "18:00",
    });

    expect(clases.map((clase) => [clase.actividad.id, clase.esHoy])).toEqual([
      [2, true],
      [1, false],
    ]);
  });

  it("una clase de hoy que ya empezó no cuenta como de hoy", () => {
    const clases = clasesDelMomento(actividades, horarios, "noche", {
      dia: "MARTES",
      hora: "20:30",
    });

    expect(clases.every((clase) => !clase.esHoy)).toBe(true);
  });
});

describe("ubicarPines", () => {
  it("si dos barrios se pisan, gana el que tiene más actividades", () => {
    const { pines, sinLugar } = ubicarPines([
      actividad(1, "Centro"),
      actividad(2, "La Perla"),
      actividad(3, "La Perla"),
      actividad(4, "Puerto"),
    ]);

    expect(pines.map((pin) => pin.barrio)).toEqual(["Puerto", "La Perla"]);
    expect(sinLugar.map((lugar) => lugar.barrio)).toEqual(["Centro"]);
  });

  it("un barrio que no está en el dibujo se lista aparte", () => {
    const { pines, sinLugar } = ubicarPines([actividad(1, "Barrio nuevo")]);

    expect(pines).toEqual([]);
    expect(sinLugar).toHaveLength(1);
  });
});
