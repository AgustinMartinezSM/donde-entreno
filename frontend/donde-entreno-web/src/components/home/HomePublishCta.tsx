import Link from "next/link";

/* Cierre de la home para quien da clases. */
export function HomePublishCta({ conPaisaje }: { conPaisaje: boolean }) {
  return (
    <section
      className="bg-[var(--color-brand)] py-10 text-white sm:py-14"
      aria-labelledby="publicar-titulo"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-4">
        <div className="max-w-xl">
          <h2
            id="publicar-titulo"
            className="text-2xl font-bold leading-tight sm:text-3xl"
          >
            ¿Das clases?
          </h2>
          <p className="mt-2 leading-7 text-[#D6E6F1]">
            Publicá gratis tus horarios y tu barrio. Revisamos cada solicitud y,
            cuando se aprueba,{" "}
            {conPaisaje
              ? "tu barrio se enciende en la costa."
              : "aparece en tu ciudad."}
          </p>
        </div>
        <Link
          href="/publicar"
          className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[var(--color-coral)] px-6 text-[15px] font-bold text-[#102A43] transition duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98]"
        >
          Publicar mi actividad
        </Link>
      </div>
    </section>
  );
}
