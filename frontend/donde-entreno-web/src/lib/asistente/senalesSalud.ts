/*
  Señales de salud que cortan la charla de deportes.

  Se resuelven en el navegador y antes que nada por dos motivos: tienen que
  funcionar aunque la API esté dormida, y lo que alguien cuenta de su salud
  no hace falta que salga de su pantalla.

  Las reglas son las mismas que SenalesDeSalud.java en el backend, que
  cubre las consultas que llegan directo a la API. Si se toca una lista,
  hay que tocar la otra.
*/

import { normalizarTexto } from "../deporteSearch";
import type { RespuestaAsistente } from "./tipos";

export type NivelDeSalud = "ninguna" | "cuidado" | "urgencia" | "crisis";

const CRISIS =
  /\b(me quiero (morir|matar)|quiero (morirme|matarme|morir)|suicid\w+|no quiero (vivir|seguir viviendo)|quitarme la vida|terminar con mi vida|quiero (lastimarme|hacerme dano))\b(?! (de (risa|calor|hambre|sueno|verguenza)|entrenando|haciendo|en el|en la|en clase|a pesas))/g;

const URGENCIA =
  /\b((me )?(duele|dolor|dolores|puntada|puntadas|pinchazo|pinchazos|opresion|molestia|aprieta)( \w+){0,3} (pecho|corazon)|presion en el pecho|pecho( \w+){0,2} (duele|aprieta|oprimido)|(me )?(desmaye|desmayo|desmayos|desmaya|desmayado|desmayada|desvaneci)|perdi el conocimiento|(no puedo|me cuesta) respirar|palpitaciones|taquicardia|(me )?(mareo|mareos|maree|mareado|mareada)|(me )?(duerme|durmio) el brazo|golpe (fuerte )?en la cabeza|convulsion|convulsiones)\b/g;

const CUIDADO =
  /\b(lesion|lesionado|lesionada|lesiones|lesione|me duele|me duelen|le duele|dolor|dolores|operado|operada|operaron|cirugia|hernia|artrosis|artritis|rehabilitacion|kinesiologo|kinesiologa|medico|medica|rodilla|rodillas|espalda|cervicales|lumbar|menisco|esguince|fractura|embarazada|embarazo|presion alta|hipertension|hipertenso|hipertensa|diabetes|diabetico|diabetica|asma|epilepsia|arritmia|marcapasos|problema cardiaco|corazon|(me )?falta el aire|falta de aire)\b/g;

/* "no me duele nada" no es una señal: se miran las dos palabras previas. */
const NEGACION_PREVIA = /(^| )(no|nunca|jamas|sin|tampoco)( \w+)? $/;

/*
  Ante una crisis solo cuenta el "no" pegado: "no aguanto más, me quiero
  morir" no puede leerse como una negación.
*/
const NEGACION_PEGADA = /(^| )no $/;

function aparece(patron: RegExp, negacion: RegExp, clausulas: string[]) {
  return clausulas.some((clausula) =>
    Array.from(clausula.matchAll(patron)).some(
      (hallazgo) => !negacion.test(clausula.slice(0, hallazgo.index))
    )
  );
}

/** La señal más grave que aparece en el texto. */
export function nivelDeSalud(texto: string): NivelDeSalud {
  /*
    Se corta por signos antes de normalizar: en "no, me duele el pecho" la
    coma es la diferencia entre negar y responder.
  */
  const clausulas = texto
    .split(/[.,;:!?\n]| pero /i)
    .map(normalizarTexto)
    .filter(Boolean);

  if (aparece(CRISIS, NEGACION_PEGADA, clausulas)) {
    return "crisis";
  }

  if (aparece(URGENCIA, NEGACION_PREVIA, clausulas)) {
    return "urgencia";
  }

  return aparece(CUIDADO, NEGACION_PREVIA, clausulas) ? "cuidado" : "ninguna";
}

/*
  107 es el SAME en Mar del Plata y 0800-999-0091 la línea nacional de
  salud mental (argentina.gob.ar). Verificados en diciembre de 2026.
*/
export const RESPUESTA_URGENCIA: RespuestaAsistente = {
  texto:
    "Eso no es para seguir entrenando: frená y que te vea un médico antes de volver a hacer ejercicio.\n\nSi te está pasando ahora, llamá al 107 (emergencias médicas) o andá a una guardia. No esperes a ver si se te pasa.\n\nSoy un asistente y no puedo evaluar síntomas, así que por ahora no te voy a recomendar ningún deporte. Cuando tengas el visto bueno, buscamos algo juntos.",
};

export const RESPUESTA_CRISIS: RespuestaAsistente = {
  texto:
    "Lamento que la estés pasando así. Soy un asistente y con esto no te puedo ayudar como hace falta, pero hay personas que sí.\n\nLlamá al 0800-999-0091, la línea nacional de salud mental: es gratis, confidencial y atiende las 24 horas. Si estás en peligro ahora, llamá al 911 o al 107.\n\nSi podés, avisale también a alguien de confianza para no estar a solas.",
};

/* Para una lesión o un embarazo cuando la API no contesta. */
export const RESPUESTA_CUIDADO: RespuestaAsistente = {
  texto:
    "Antes que nada: por lo que me contás, hablalo con un profesional de la salud antes de arrancar. Yo no te puedo decir si es seguro para vos.\n\nMientras tanto podés mirar qué hay cerca y consultarle al club o profe si adaptan la clase.",
  enlaces: [{ href: "/explorar", etiqueta: "Ir a Explorar" }],
};
