import Image from "next/image";
import Link from "next/link";

import {
  obtenerBadgeStoryDeporte,
  obtenerImagenFallbackActividad,
} from "../../../lib/activityImages";
import { construirUrlImagenBackend } from "../../../lib/backendUrl";
import type { ClaseDeLaCosta } from "../../../lib/costa";
import { formatearPrecio } from "../../../lib/formatoCatalogo";
import { FavoritoButton } from "../../actividad/FavoritoButton";

/*
  Fila corta de una clase: cuándo, qué es, dónde y cuánto sale. Lo demás
  está en el detalle. Toda la tarjeta es tocable, pero el enlace es solo
  el título para que el botón de guardar no quede dentro de un enlace.
*/
export function TarjetaClase({ clase }: { clase: ClaseDeLaCosta }) {
  const { actividad, cuando, esHoy } = clase;
  const badge = obtenerBadgeStoryDeporte(actividad.deporteSlug);
  const foto = construirUrlImagenBackend(actividad.imagenPrincipalUrl);
  const precio = actividad.mostrarPrecio
    ? formatearPrecio(actividad.precioReferencia)
    : null;

  return (
    <article className="group relative flex h-full items-center gap-3.5 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--color-primary)] active:scale-[0.99]">
      <span
        className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden transition duration-200 ease-out group-hover:-rotate-3 group-hover:scale-105 ${
          !foto && badge ? "" : "rounded-2xl"
        }`}
      >
        <Image
          src={
            foto ||
            badge ||
            obtenerImagenFallbackActividad({
              deporteSlug: actividad.deporteSlug,
            })
          }
          alt=""
          fill
          sizes="72px"
          className={!foto && badge ? "object-contain" : "object-cover"}
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm leading-snug">
        {cuando ? (
          <span className="font-bold text-[var(--color-coral-tinta)]">
            {esHoy ? "Hoy. " : ""}
            {cuando}
          </span>
        ) : null}
        <h3 className="text-base font-bold text-[var(--color-primary)]">
          <Link
            href={`/actividades/${actividad.slug}`}
            className="after:absolute after:inset-0 after:rounded-[18px]"
          >
            {actividad.titulo}
          </Link>
        </h3>
        <span className="text-[var(--color-muted)]">
          {[actividad.perfilPublicadorNombre, actividad.barrioNombre]
            .filter(Boolean)
            .join(", ")}
        </span>
        <span className="font-bold text-[var(--color-text)]">
          {precio ?? "Consultar precio"}
        </span>
      </div>
      <FavoritoButton variante="fila" actividad={actividad} />
    </article>
  );
}
