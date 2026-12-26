import { afterEach, describe, expect, it, vi } from "vitest";

import { obtenerPerfilPublicador } from "./publicadorService";

const perfil = {
  id: 1,
  nombre: "Club Rompeolas",
  tipoPublicador: "CLUB",
  estado: "ACTIVO",
  ciudadPrincipalId: 1,
  ciudadPrincipalNombre: "Mar del Plata",
  whatsapp: "2230000000",
  instagram: null,
  emailContacto: null,
  telefonoContacto: null,
  descripcion: null,
  activo: true,
  verificado: false,
};

function responderCon(cuerpo: unknown) {
  vi.stubGlobal("fetch", async () => Response.json(cuerpo));
}

afterEach(() => vi.unstubAllGlobals());

describe("obtenerPerfilPublicador", () => {
  /* La base permite los tres en null: sin esto el panel no abría. */
  it("acepta un perfil sin WhatsApp ni ciudad", async () => {
    const incompleto = {
      ...perfil,
      ciudadPrincipalId: null,
      ciudadPrincipalNombre: null,
      whatsapp: null,
    };
    responderCon(incompleto);

    await expect(obtenerPerfilPublicador("token")).resolves.toEqual(incompleto);
  });

  it("rechaza una respuesta con otra forma", async () => {
    responderCon({ ...perfil, nombre: null });

    await expect(obtenerPerfilPublicador("token")).rejects.toThrow("formato esperado");
  });
});
