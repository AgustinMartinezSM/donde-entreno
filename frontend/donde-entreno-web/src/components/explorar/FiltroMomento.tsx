import Link from "next/link";

import { MOMENTOS, type Momento } from "../../lib/costa";

/*
  Mañana, tarde o noche, a un toque. Son enlaces: cada uno es una URL
  que se puede compartir y conserva el resto de la búsqueda.
*/
export function FiltroMomento({
  actual,
  params,
}: {
  actual: Momento | null;
  params: Record<string, string | undefined>;
}) {
  const opciones = [{ valor: null, nombre: "Todas" }, ...MOMENTOS];

  function crearHref(valor: Momento | null) {
    const nuevos = new URLSearchParams();

    for (const [clave, dato] of Object.entries(params)) {
      if (typeof dato === "string" && !["page", "momento"].includes(clave)) {
        nuevos.set(clave, dato);
      }
    }

    if (valor) {
      nuevos.set("momento", valor);
    }

    return `/explorar${nuevos.size > 0 ? `?${nuevos}` : ""}`;
  }

  return (
    <nav aria-label="Momento del día" className="flex flex-wrap gap-2">
      {opciones.map(({ valor, nombre }) => (
        <Link
          key={nombre}
          href={crearHref(valor)}
          scroll={false}
          aria-current={valor === actual ? "true" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 text-sm font-bold transition duration-200 ease-out active:scale-95 ${
            valor === actual
              ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-white"
              : "border-[var(--color-primary)] bg-[var(--color-surface)] text-[var(--color-primary)] hover:-translate-y-0.5"
          }`}
        >
          {nombre}
        </Link>
      ))}
    </nav>
  );
}
