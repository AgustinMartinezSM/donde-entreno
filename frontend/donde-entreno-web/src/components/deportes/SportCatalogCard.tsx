import Image from "next/image";
import Link from "next/link";
import {
  obtenerBadgeStoryDeporte,
  obtenerImagenFallbackActividad,
} from "../../lib/activityImages";
import type { Deporte } from "../../types/deporte";

type SportCatalogCardProps = {
  deporte: Deporte;
};

/* Ícono y nombre: con fotos grandes, el catálogo medía 17 pantallas de celular. */
export function SportCatalogCard({ deporte }: SportCatalogCardProps) {
  const badge = obtenerBadgeStoryDeporte(deporte.slug);

  return (
    <Link
      href={`/explorar?deporteSlug=${encodeURIComponent(deporte.slug)}&page=0`}
      className="group flex min-h-[76px] items-center gap-2 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--color-primary)] active:scale-[0.98] sm:gap-4 sm:p-4"
    >
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full transition duration-200 ease-out group-hover:-rotate-6 group-hover:scale-110 sm:h-16 sm:w-16">
        <Image
          src={
            badge ?? obtenerImagenFallbackActividad({ deporteSlug: deporte.slug })
          }
          alt=""
          fill
          sizes="64px"
          className="object-cover"
        />
      </span>
      <span className="min-w-0 hyphens-auto break-words font-display text-[13px] font-bold leading-tight text-[var(--color-primary)] sm:text-lg">
        {deporte.nombre}
      </span>
    </Link>
  );
}
