import type { Actividad, HorarioActividad } from "../types/actividad";
import { formatearDiaSemana, formatearHora, ordenarHorarios } from "./formatoCatalogo";

/*
  Reglas de la costa de la home, separadas del dibujo: qué momento del
  día es, qué clases hay en cada uno y dónde va el pin de cada barrio.
*/

export type Momento = "manana" | "tarde" | "noche";

export const MOMENTOS: { valor: Momento; nombre: string; frase: string }[] = [
  { valor: "manana", nombre: "Mañana", frase: "a la mañana" },
  { valor: "tarde", nombre: "Tarde", frase: "a la tarde" },
  { valor: "noche", nombre: "Noche", frase: "a la noche" },
];

const ZONA_HORARIA = "America/Argentina/Buenos_Aires";

/* Una clase cuenta en el momento en que EMPIEZA. */
export function momentoDeLaHora(hora: number): Momento {
  if (hora >= 5 && hora < 12) {
    return "manana";
  }

  return hora >= 12 && hora < 19 ? "tarde" : "noche";
}

/*
  La hora de Mar del Plata, no la del servidor ni la del visitante: el
  cielo dibujado es el de la ciudad.
*/
export function leerMomentoYDia(ahora: Date): {
  momento: Momento;
  dia: string;
  hora: string;
} {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA_HORARIA,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(ahora);
  const leer = (tipo: string) =>
    partes.find((parte) => parte.type === tipo)?.value ?? "";
  const dias: Record<string, string> = {
    Mon: "LUNES",
    Tue: "MARTES",
    Wed: "MIERCOLES",
    Thu: "JUEVES",
    Fri: "VIERNES",
    Sat: "SABADO",
    Sun: "DOMINGO",
  };

  return {
    momento: momentoDeLaHora(Number(leer("hour"))),
    dia: dias[leer("weekday")] ?? "",
    hora: `${leer("hour")}:${leer("minute")}`,
  };
}

export type ClaseDeLaCosta = {
  actividad: Actividad;
  /* "Mar y jue, 19:00 a 20:30". Null si la API no trajo horarios. */
  cuando: string | null;
  /* Se da hoy y todavía no empezó. */
  esHoy: boolean;
};

function unirDias(dias: string[]): string {
  const cortos = dias.map((dia, indice) =>
    indice === 0 ? dia.slice(0, 3) : dia.slice(0, 3).toLocaleLowerCase("es")
  );

  return cortos.length > 1
    ? `${cortos.slice(0, -1).join(", ")} y ${cortos.at(-1)}`
    : cortos.join("");
}

/*
  Junta los días que comparten horario: "Lun y mié, 18:00 a 19:30".
  Si hay horarios distintos se muestra el primero y se avisa que hay más.
*/
function describirHorarios(horarios: HorarioActividad[]): string {
  const ordenados = ordenarHorarios(horarios);
  const rango = (horario: HorarioActividad) =>
    `${formatearHora(horario.horaInicio)} a ${formatearHora(horario.horaFin)}`;
  const primero = rango(ordenados[0]);
  const dias = ordenados
    .filter((horario) => rango(horario) === primero)
    .map((horario) => formatearDiaSemana(horario.diaSemana) ?? "");
  const hayMas = ordenados.some((horario) => rango(horario) !== primero);

  return `${unirDias([...new Set(dias)])}, ${primero}${hayMas ? " y más" : ""}`;
}

/* Todas, en el orden en que vienen, con sus días y horas. */
export function describirClases(
  actividades: Actividad[],
  horarios: HorarioActividad[]
): ClaseDeLaCosta[] {
  return actividades.map((actividad) => {
    const suyos = horarios.filter(
      (horario) => horario.actividadId === actividad.id
    );

    return {
      actividad,
      cuando: suyos.length > 0 ? describirHorarios(suyos) : null,
      esHoy: false,
    };
  });
}

/* Las clases de un momento, primero las que quedan para hoy. */
export function clasesDelMomento(
  actividades: Actividad[],
  horarios: HorarioActividad[],
  momento: Momento,
  ahora: { dia: string; hora: string }
): ClaseDeLaCosta[] {
  return actividades
    .map((actividad) => {
      const suyos = horarios.filter(
        (horario) =>
          horario.actividadId === actividad.id &&
          momentoDeLaHora(Number(horario.horaInicio.slice(0, 2))) === momento
      );

      return suyos.length === 0
        ? null
        : {
            actividad,
            cuando: describirHorarios(suyos),
            esHoy: suyos.some(
              (horario) =>
                horario.diaSemana === ahora.dia &&
                horario.horaInicio > ahora.hora
            ),
          };
    })
    .filter((clase) => clase !== null)
    .sort((a, b) => Number(b.esHoy) - Number(a.esHoy));
}

/*
  Barrios de sur a norte, como se ven desde el mar: el sur queda a la
  izquierda. `x` es el porcentaje del ancho del dibujo.
*/
const LUGARES: Record<string, number> = {
  "Zona Sur": 7,
  "Punta Mogotes": 12,
  Puerto: 21,
  "Los Troncos": 37,
  Güemes: 53,
  "Nueva Pompeya": 61,
  Centro: 69,
  "La Perla": 78,
  Constitución: 86,
  "Parque Luro": 91,
  "Zona Norte": 94,
};

/* Menos que esto y los carteles se pisan en un celular angosto. */
const SEPARACION_MINIMA = 14;

export type PinDeBarrio = { barrio: string; x: number; alto: boolean };

/*
  Qué barrios llevan pin. Si dos caen muy cerca gana el que tiene más
  actividades; el resto se devuelve aparte para listarlo como enlace.
*/
export function ubicarPines(actividades: Actividad[]): {
  pines: PinDeBarrio[];
  sinLugar: { barrio: string; barrioId?: number }[];
} {
  const cuenta = new Map<string, { cantidad: number; barrioId?: number }>();

  for (const { barrioNombre, barrioId } of actividades) {
    if (barrioNombre) {
      const previo = cuenta.get(barrioNombre);
      cuenta.set(barrioNombre, {
        cantidad: (previo?.cantidad ?? 0) + 1,
        barrioId,
      });
    }
  }

  const elegidos: { barrio: string; x: number }[] = [];
  const sinLugar: { barrio: string; barrioId?: number }[] = [];
  const porCantidad = [...cuenta].sort(
    ([, a], [, b]) => b.cantidad - a.cantidad
  );

  for (const [barrio, { barrioId }] of porCantidad) {
    const x = LUGARES[barrio];

    if (
      x === undefined ||
      elegidos.some((otro) => Math.abs(otro.x - x) < SEPARACION_MINIMA)
    ) {
      sinLugar.push({ barrio, barrioId });
    } else {
      elegidos.push({ barrio, x });
    }
  }

  return {
    pines: elegidos
      .sort((a, b) => a.x - b.x)
      /* Alternar la altura es lo que evita que los carteles se toquen. */
      .map((pin, indice) => ({ ...pin, alto: indice % 2 === 1 })),
    sinLugar,
  };
}
