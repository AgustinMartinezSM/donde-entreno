import { unstable_cache } from "next/cache";

/*
  Caché de los GET públicos, solo del lado del servidor.

  La API vive en un plan que la duerme cuando nadie la usa, y despertarla
  tarda minutos. Con esto la página se arma con la última respuesta buena
  y la API se consulta de fondo: la visita nunca espera a que arranque.

  Por qué unstable_cache y no `next: { revalidate }` en el fetch: aquel
  solo guarda los 200. Si una actividad se pausa, su detalle pasa a dar
  404, el 404 no se guarda y la versión vieja quedaría visible para
  siempre. Acá el 404 también es una respuesta válida.

  Un 5xx o un corte de red lanzan: no pisan lo guardado, así que se sigue
  sirviendo lo último bueno hasta que la API conteste.
*/

/* Segundos durante los que no hace falta volver a preguntar. */
const SEGUNDOS_FRESCO = 60;

export type RespuestaGuardada = {
  status: number;
  datos: unknown;
};

export const pedirConCache = unstable_cache(
  async (url: string): Promise<RespuestaGuardada> => {
    const respuesta = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (respuesta.status === 404) {
      return { status: 404, datos: null };
    }

    if (!respuesta.ok) {
      throw new Error(`La API respondió ${respuesta.status}`);
    }

    return { status: respuesta.status, datos: await respuesta.json() };
  },
  ["api-publica"],
  { revalidate: SEGUNDOS_FRESCO }
);
