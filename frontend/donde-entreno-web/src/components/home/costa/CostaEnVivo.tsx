"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

import {
  clasesDelMomento,
  MOMENTOS,
  ubicarPines,
  type ClaseDeLaCosta,
  type Momento,
} from "../../../lib/costa";
import type { Actividad, HorarioActividad } from "../../../types/actividad";
import { AppLinkButton } from "../../ui/AppLinkButton";
import { PaisajeCelular, PaisajeCompu } from "./PaisajeCosta";
import { PinBarrio } from "./PinBarrio";
import { TarjetaClase } from "./TarjetaClase";
import styles from "./costa.module.css";

const MAXIMO_EN_HOME = 6;

type CostaEnVivoProps = {
  actividades: Actividad[];
  /* Null: la API no los trajo. La costa anda igual, sin elegir hora. */
  horarios: HorarioActividad[] | null;
  totalActividades: number;
  ciudadNombre: string;
  ciudadSlug: string;
  /* El dibujo es de Mar del Plata; otra ciudad muestra solo el cielo. */
  conPaisaje: boolean;
  momentoInicial: Momento;
  ahora: { dia: string; hora: string };
  /* Buscador y avisos, que van entre el dibujo y la lista. */
  children: ReactNode;
};

export function CostaEnVivo({
  actividades,
  horarios,
  totalActividades,
  ciudadNombre,
  ciudadSlug,
  conPaisaje,
  momentoInicial,
  ahora,
  children,
}: CostaEnVivoProps) {
  const [momento, setMomento] = useState<Momento>(momentoInicial);
  const [barrio, setBarrio] = useState<string | null>(null);

  const hayHorarios = horarios !== null && horarios.length > 0;
  const { pines, sinLugar } = useMemo(
    () => ubicarPines(actividades),
    [actividades]
  );

  const porMomento = useMemo(() => {
    const todas: ClaseDeLaCosta[] = actividades.map((actividad) => ({
      actividad,
      cuando: null,
      esHoy: false,
    }));
    const armar = (valor: Momento) =>
      hayHorarios
        ? clasesDelMomento(actividades, horarios, valor, ahora)
        : todas;

    return {
      manana: armar("manana"),
      tarde: armar("tarde"),
      noche: armar("noche"),
    };
  }, [actividades, hayHorarios, horarios, ahora]);

  const enBarrio = (clases: ClaseDeLaCosta[], nombre: string) =>
    clases.filter((clase) => clase.actividad.barrioNombre === nombre);

  const delMomento = porMomento[momento];
  const visibles = barrio ? enBarrio(delMomento, barrio) : delMomento;
  const frase = MOMENTOS.find(({ valor }) => valor === momento)?.frase ?? "";
  const lugar = barrio ? ` en ${barrio}` : "";

  /* Si acá no hay nada, a qué otra hora sí: evita el callejón sin salida. */
  const otrosMomentos = MOMENTOS.filter(({ valor }) => {
    const clases = porMomento[valor];

    return (
      valor !== momento &&
      (barrio ? enBarrio(clases, barrio) : clases).length > 0
    );
  });

  const hrefExplorar = `/explorar?ciudadSlug=${encodeURIComponent(ciudadSlug)}`;

  function cambiarMomento(valor: Momento) {
    setMomento(valor);
    setBarrio(null);
  }

  return (
    <>
      <section
        className={`${styles.escena} overflow-hidden`}
        data-costa
        data-momento={momento}
        aria-labelledby="home-titulo"
      >
        <div className="mx-auto max-w-6xl px-5 pb-3 pt-6 sm:pb-1 sm:pt-10 sm:text-center">
          <h1
            id="home-titulo"
            className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-5xl xl:text-[52px]"
          >
            ¿Dónde entrenás hoy?
          </h1>
          <p className="mt-2 text-[15px] font-medium sm:mt-3 sm:text-lg">
            {conPaisaje && pines.length > 0
              ? `Tocá un barrio de ${ciudadNombre}.`
              : `Clubes, profes y espacios de ${ciudadNombre}.`}
          </p>
        </div>

        <div className="relative left-1/2 w-full -translate-x-1/2 xl:w-[1280px]">
          {conPaisaje ? (
            <>
              <div className="sm:hidden">
                <PaisajeCelular />
              </div>
              <div className="hidden sm:block">
                <PaisajeCompu />
              </div>
              {pines.map((pin) => (
                <PinBarrio
                  key={pin.barrio}
                  barrio={pin.barrio}
                  x={pin.x}
                  alto={pin.alto}
                  cantidad={enBarrio(delMomento, pin.barrio).length}
                  elegido={barrio === pin.barrio}
                  onElegir={() =>
                    setBarrio(barrio === pin.barrio ? null : pin.barrio)
                  }
                />
              ))}
            </>
          ) : null}

          {hayHorarios ? (
            <div
              role="group"
              aria-label="Momento del día"
              className={`mx-4 flex gap-1 rounded-2xl border border-[#5F87A3] bg-[#0B2C44] p-1 sm:mx-auto sm:w-[380px] ${
                conPaisaje
                  ? "absolute inset-x-0 bottom-3.5 xl:bottom-6"
                  : "my-6"
              }`}
            >
              {MOMENTOS.map(({ valor, nombre }) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => cambiarMomento(valor)}
                  aria-pressed={momento === valor}
                  className={`min-h-11 flex-1 cursor-pointer rounded-xl text-[15px] font-bold transition duration-200 ease-out ${
                    momento === valor
                      ? "bg-white text-[#0F3D5E]"
                      : "text-white hover:bg-white/15"
                  }`}
                >
                  {nombre}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {children}

      {actividades.length > 0 ? (
        <section
          className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:pb-14"
          aria-labelledby="clases-titulo"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2
              id="clases-titulo"
              aria-live="polite"
              className="text-[22px] font-bold leading-tight text-[var(--color-primary)] sm:text-[28px]"
            >
              {hayHorarios
                ? `Para entrenar ${frase}${lugar}`
                : `Para entrenar${lugar || ` en ${ciudadNombre}`}`}
            </h2>
            {barrio ? (
              <button
                type="button"
                onClick={() => setBarrio(null)}
                className="min-h-11 cursor-pointer text-[15px] font-bold text-[var(--color-primary)] underline underline-offset-4"
              >
                Ver todos los barrios
              </button>
            ) : null}
          </div>

          {visibles.length > 0 ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {visibles.slice(0, MAXIMO_EN_HOME).map((clase) => (
                <li key={clase.actividad.id}>
                  <TarjetaClase clase={clase} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-[18px] bg-[var(--color-arena)] p-6 text-[var(--color-text)]">
              <p className="font-bold">
                {barrio
                  ? `En ${barrio} no hay clases ${frase}.`
                  : `Todavía no hay clases ${frase}.`}
              </p>
              {otrosMomentos.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {otrosMomentos.map(({ valor, frase: otraFrase }) => (
                    <button
                      key={valor}
                      type="button"
                      onClick={() => setMomento(valor)}
                      className="min-h-11 cursor-pointer rounded-xl border border-[var(--color-primary)] px-4 text-sm font-bold text-[var(--color-primary)] transition duration-200 ease-out hover:bg-[var(--color-surface)]"
                    >
                      Sí hay {otraFrase}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          )}

          {sinLugar.length > 0 ? (
            <p className="mt-4 text-sm leading-6 text-[var(--color-muted)]">
              También hay en{" "}
              {sinLugar.map(({ barrio: nombre, barrioId }, indice) => (
                <span key={nombre}>
                  {indice > 0 ? ", " : ""}
                  <Link
                    href={
                      barrioId ? `/explorar?barrioId=${barrioId}` : hrefExplorar
                    }
                    className="font-bold text-[var(--color-primary)] underline underline-offset-4"
                  >
                    {nombre}
                  </Link>
                </span>
              ))}
              .
            </p>
          ) : null}

          <AppLinkButton
            href={hrefExplorar}
            variant="outline"
            size="lg"
            className="mt-5 w-full sm:w-auto"
          >
            {totalActividades === 1
              ? "Ver la actividad"
              : `Ver las ${totalActividades} actividades`}
          </AppLinkButton>
        </section>
      ) : null}
    </>
  );
}
