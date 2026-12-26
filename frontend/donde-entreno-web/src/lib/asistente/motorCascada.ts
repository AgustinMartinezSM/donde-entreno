"use client";

/*
  Motor en cascada: qué se resuelve en el navegador y qué va al backend.

  - Señales de salud graves: siempre acá y antes que todo (ver
    senalesSalud.ts). No se recomienda deporte ni se manda a ningún lado.
  - Ayuda de la app (cómo publicar, dónde veo mis imágenes) y saludos
    sueltos: acá. La respuesta es la misma con o sin contexto, es
    instantánea y funciona sin conexión.
  - Todo lo demás va al backend, que conoce lo publicado, los horarios y
    la charla previa. Un deporte nombrado a secas también: resolverlo acá
    era más rápido, pero invitaba a "mirar las actividades de tenis" sin
    saber si había alguna.

  Si el backend no contesta (sin red, timeout, 429, caído), se usa lo que
  el navegador tenía. Nunca se queda mudo.
*/

import { resolverLocal } from "./motorLocal";
import { consultarAsistenteRemoto } from "./motorRemoto";
import {
  nivelDeSalud,
  RESPUESTA_CRISIS,
  RESPUESTA_CUIDADO,
  RESPUESTA_URGENCIA,
} from "./senalesSalud";
import type {
  ContextoAsistente,
  MotorAsistente,
  RespuestaAsistente,
} from "./tipos";

/* Sin la API no se sabe qué hay publicado: se dice, y se ofrece dónde mirar. */
const RESPUESTA_SIN_CONEXION: RespuestaAsistente = {
  texto:
    "Ahora no pude consultar las actividades publicadas. Probá de nuevo en un minuto, o miralas directamente en Explorar.",
  enlaces: [{ href: "/explorar", etiqueta: "Ir a Explorar" }],
};

export const motorAsistenteCascada: MotorAsistente = {
  async procesar(
    entrada: string,
    contexto?: ContextoAsistente
  ): Promise<RespuestaAsistente> {
    const salud = nivelDeSalud(entrada);

    if (salud === "crisis") {
      return RESPUESTA_CRISIS;
    }

    if (salud === "urgencia") {
      return RESPUESTA_URGENCIA;
    }

    const local = resolverLocal(entrada, contexto);

    if (local.tipo === "ayuda-app" || local.tipo === "conversacion") {
      return local.respuesta;
    }

    const remota = await consultarAsistenteRemoto(entrada, contexto);

    if (remota) {
      return remota;
    }

    const contoAlgoDeSalud =
      salud === "cuidado" ||
      contexto?.historial?.some(
        (turno) =>
          turno.autor === "usuario" && nivelDeSalud(turno.texto) !== "ninguna"
      );

    if (contoAlgoDeSalud) {
      return RESPUESTA_CUIDADO;
    }

    return local.tipo === "fallback" ? RESPUESTA_SIN_CONEXION : local.respuesta;
  },
};
