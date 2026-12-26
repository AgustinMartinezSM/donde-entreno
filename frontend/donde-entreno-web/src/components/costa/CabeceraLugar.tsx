import type { ReactNode } from "react";

import type { Momento } from "../../lib/costa";
import escena from "../home/costa/costa.module.css";
import { DibujoLugar, type Lugar } from "./DibujoLugar";

const MOMENTO_DEL_LUGAR: Record<Lugar, Momento> = {
  balneario: "manana",
  mar: "manana",
  rambla: "noche",
  centro: "manana",
  puerto: "manana",
  faro: "tarde",
};

type CabeceraLugarProps = {
  lugar: Lugar;
  /* Sin título queda solo la franja con el dibujo. */
  titulo?: ReactNode;
  bajada?: ReactNode;
  children?: ReactNode;
};

/*
  Cabecera de borde a borde con un lugar de la costa. Va directo dentro
  de <main> (con overflow-x-clip), fuera del contenedor de 6xl.
*/
export function CabeceraLugar({
  lugar,
  titulo,
  bajada,
  children,
}: CabeceraLugarProps) {
  return (
    <section
      className={`${escena.escena} overflow-hidden`}
      data-momento={MOMENTO_DEL_LUGAR[lugar]}
    >
      {titulo ? (
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:pt-10">
          <h1 className="max-w-3xl text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
            {titulo}
          </h1>
          {bajada ? (
            <p className="mt-2 max-w-xl text-[15px] font-medium leading-6 sm:mt-3 sm:text-lg sm:leading-7">
              {bajada}
            </p>
          ) : null}
          {children}
        </div>
      ) : null}
      <DibujoLugar lugar={lugar} />
    </section>
  );
}
