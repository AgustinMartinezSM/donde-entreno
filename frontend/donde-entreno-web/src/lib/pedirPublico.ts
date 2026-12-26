/*
  GET a un endpoint público de la API.

  En el servidor pasa por la caché (ver cachePublica.ts). En el navegador
  va directo: ahí manda la interacción de quien está usando la app.

  Devuelve lo mínimo de Response que usan los services, para que cada uno
  siga decidiendo qué hacer con un 404 o con datos mal formados.

  No usar con endpoints que dependan de la sesión: la respuesta se
  comparte entre todas las visitas.
*/
export type RespuestaPublica = {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
};

export async function pedirPublico(url: string): Promise<RespuestaPublica> {
  if (typeof window !== "undefined") {
    return fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  }

  const { pedirConCache } = await import("./cachePublica");
  const { status, datos } = await pedirConCache(url);

  return { ok: status === 200, status, json: async () => datos };
}
