import Image from "next/image";
import Link from "next/link";

import { formatearTipoPublicador } from "../../lib/formatoCatalogo";
import type { PerfilPublicadorPublico } from "../../types/publicadorPublico";

function iniciales(nombre: string) {
  const palabras = nombre.split(/\s+/).filter(Boolean);

  return (palabras[0]?.charAt(0) ?? "") + (palabras[1]?.charAt(0) ?? "");
}

function describir({
  tipoPublicador,
  cantidadActividades,
}: PerfilPublicadorPublico) {
  const cantidad = cantidadActividades ?? 0;

  return [
    tipoPublicador ? formatearTipoPublicador(tipoPublicador) : null,
    cantidad > 0
      ? `${cantidad} ${cantidad === 1 ? "actividad" : "actividades"}`
      : null,
  ]
    .filter(Boolean)
    .join(", ");
}

export function HomeQuienesDanClases({
  publicadores,
}: {
  publicadores: PerfilPublicadorPublico[];
}) {
  if (publicadores.length === 0) {
    return null;
  }

  return (
    <section
      className="bg-[var(--color-arena)] py-9 sm:py-14"
      aria-labelledby="quienes-titulo"
    >
      <div className="mx-auto max-w-6xl px-4">
        <h2
          id="quienes-titulo"
          className="text-[22px] font-bold text-[var(--color-primary)] sm:text-[28px]"
        >
          Quiénes dan clases
        </h2>
        <ul className="mt-4 grid sm:grid-cols-3 sm:gap-8">
          {publicadores.map((publicador) => (
            <li
              key={publicador.id}
              className="border-t border-[var(--color-arena-borde)]"
            >
              <Link
                href={`/publicadores/${publicador.slug ?? publicador.id}`}
                className="group flex items-center gap-3.5 py-3.5"
              >
                {/* La forma de gota es la del pin de la marca. */}
                <span className="font-display relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[50%_50%_50%_8px] bg-[var(--color-brand)] text-[15px] font-bold uppercase text-white">
                  {publicador.logoUrl ? (
                    <Image
                      src={publicador.logoUrl}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <span aria-hidden="true">{iniciales(publicador.nombre)}</span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="font-display block font-bold text-[var(--color-primary)] underline-offset-4 group-hover:underline">
                    {publicador.nombre}
                  </span>
                  <span className="mt-0.5 block text-sm text-[var(--color-text)]">
                    {describir(publicador)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
