import { describe, expect, it } from "vitest";

import { obtenerRutaInicialPorRol, obtenerRutaPostLogin } from "./authRedirects";
import { esContactoDeEjemplo } from "./contactoDeEjemplo";
import { construirHrefComoLlegar, formatearDistancia } from "./mapas";
import { componerClaveConScope, crearScopeDeUsuario, SCOPE_INVITADO } from "./scopeAlmacen";

describe("a dónde lleva la app según el rol", () => {
  it.each([
    ["SUPER_ADMIN", "/admin/solicitudes", "/admin/solicitudes"],
    ["PUBLICADOR", "/", "/publicador"],
    ["USUARIO", "/", "/mi-cuenta"],
    ["ROL_DESCONOCIDO", "/", "/"],
  ])("%s", (rol, alEntrar, suEspacio) => {
    expect(obtenerRutaPostLogin(rol)).toBe(alEntrar);
    expect(obtenerRutaInicialPorRol(rol)).toBe(suEspacio);
  });
});

describe("contactos de ejemplo", () => {
  it("solo los correos del dominio reservado", () => {
    expect(esContactoDeEjemplo("club@dondeentreno.example")).toBe(true);
    expect(esContactoDeEjemplo("club@example.com")).toBe(false);
    expect(esContactoDeEjemplo(null)).toBe(false);
  });
});

describe("cómo llegar", () => {
  it("prefiere las coordenadas, que la API manda como texto", () => {
    expect(
      construirHrefComoLlegar({ latitud: "-38.0", longitud: "-57.5", direccion: "Luro 1" })
    ).toContain("query=-38,-57.5");
  });

  it("sin ningún dato no arma un enlace", () => {
    expect(construirHrefComoLlegar({})).toBeNull();
  });

  it("escribe la distancia en metros o kilómetros", () => {
    expect(formatearDistancia(0.35)).toBe("a 350 m");
    expect(formatearDistancia(1.24)).toBe("a 1,2 km");
  });
});

describe("lo guardado en el navegador", () => {
  it("no se mezcla entre cuentas", () => {
    const ana = componerClaveConScope("favoritos", crearScopeDeUsuario({ id: 1 }));
    const beto = componerClaveConScope("favoritos", crearScopeDeUsuario({ id: 2 }));

    expect(ana).not.toBe(beto);
    expect(componerClaveConScope("favoritos", SCOPE_INVITADO)).toBe("favoritos");
  });
});
