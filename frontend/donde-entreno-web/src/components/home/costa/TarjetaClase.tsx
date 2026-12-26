import Image from "next/image";
import Link from "next/link";

import {
  obtenerBadgeStoryDeporte,
  obtenerImagenFallbackActividad,
} from "../../../lib/activityImages";
import type { ClaseDeLaCosta } from "../../../lib/costa";
import { formatearPrecio } from "../../../lib/formatoCatalogo";

/*
  Fila corta de una clase. En la home interesan cuatro cosas: qué es,
  dónde, cuándo y cuánto sale. Lo demás está en el detalle.
*/
export function TarjetaClase({ clase }: { clase: ClaseDeLaCosta }) {
  const { actividad, cuando, esHoy } = clase;
  const badge = obtenerBadgeStoryDeporte(actividad.deporteSlug);
  const foto = actividad.imagenPrincipalUrl?.trim();
  const precio = actividad.mostrarPrecio
    ? formatearPrecio(actividad.precioReferencia)
    : null;

  return (
    <Link
      href={`/actividades/${actividad.slug}`}
      className="flex h-full items-center gap-3.5 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--color-primary)] active:scale-[0.99]"
    >
      <span
        className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden ${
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
      <span className="flex min-w-0 flex-1 flex-col gap-1 text-sm leading-snug">
        <span className="font-display text-base font-bold text-[var(--color-primary)]">
          {actividad.titulo}
        </span>
        <span className="text-[var(--color-muted)]">
          {[actividad.perfilPublicadorNombre, actividad.barrioNombre]
            .filter(Boolean)
            .join(", ")}
        </span>
        {cuando ? (
          <span className="font-bold text-[var(--color-coral-tinta)]">
            {esHoy ? "Hoy. " : ""}
            {cuando}
          </span>
        ) : null}
        <span className="font-bold text-[var(--color-text)]">
          {precio ?? "Consultar precio"}
        </span>
      </span>
    </Link>
  );
}
