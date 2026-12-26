import Image from "next/image";
import Link from "next/link";

import {
  obtenerBadgeStoryDeporte,
  obtenerImagenFallbackActividad,
} from "../../lib/activityImages";
import type { Actividad } from "../../types/actividad";
import type { Deporte } from "../../types/deporte";

const MAXIMO = 7;

type HomeDeportesProps = {
  deportes: Deporte[];
  actividades: Actividad[];
  ciudadSlug: string;
};

/*
  Siete deportes y la puerta al catálogo. Primero los que tienen algo
  publicado en la ciudad: elegir uno y encontrarlo vacío es la peor
  bienvenida.
*/
export function HomeDeportes({
  deportes,
  actividades,
  ciudadSlug,
}: HomeDeportesProps) {
  const conActividad = new Set(
    actividades.map((actividad) => actividad.deporteSlug)
  );
  const elegidos = [...deportes]
    .sort(
      (a, b) =>
        Number(conActividad.has(b.slug)) - Number(conActividad.has(a.slug)) ||
        Number(Boolean(obtenerBadgeStoryDeporte(b.slug))) -
          Number(Boolean(obtenerBadgeStoryDeporte(a.slug)))
    )
    .slice(0, MAXIMO);

  if (elegidos.length === 0) {
    return null;
  }

  return (
    <section
      className="bg-[var(--color-surface-soft)] py-9 sm:py-14"
      aria-labelledby="deportes-titulo"
    >
      <div className="mx-auto max-w-6xl px-4">
        <h2
          id="deportes-titulo"
          className="text-[22px] font-bold text-[var(--color-primary)] sm:text-[28px]"
        >
          Elegí por deporte
        </h2>
        <ul className="mt-5 grid grid-cols-4 gap-x-2 gap-y-5 lg:grid-cols-8">
          {elegidos.map((deporte) => {
            const badge = obtenerBadgeStoryDeporte(deporte.slug);

            return (
              <li key={deporte.slug}>
                <Link
                  href={`/ciudades/${encodeURIComponent(
                    ciudadSlug
                  )}/${encodeURIComponent(deporte.slug)}`}
                  className="group flex flex-col items-center gap-2 text-center text-sm font-semibold leading-tight text-[var(--color-primary)]"
                >
                  <span className="relative block h-[68px] w-[68px] overflow-hidden rounded-full transition duration-200 ease-out group-hover:-translate-y-1 group-active:scale-95 sm:h-[92px] sm:w-[92px]">
                    <Image
                      src={
                        badge ??
                        obtenerImagenFallbackActividad({
                          deporteSlug: deporte.slug,
                        })
                      }
                      alt=""
                      fill
                      sizes="92px"
                      className={
                        badge ? "object-contain" : "scale-[1.75] object-cover"
                      }
                    />
                  </span>
                  {deporte.nombre}
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/deportes"
              className="group flex flex-col items-center gap-2 text-center text-sm font-semibold leading-tight text-[var(--color-primary)]"
            >
              <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-dashed border-[var(--color-muted)] transition duration-200 ease-out group-hover:-translate-y-1 group-active:scale-95 sm:h-[92px] sm:w-[92px]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6l-6 6" />
                </svg>
              </span>
              Ver todos
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
