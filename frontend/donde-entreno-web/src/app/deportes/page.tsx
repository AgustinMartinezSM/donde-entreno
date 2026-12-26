import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraLugar } from "../../components/costa/CabeceraLugar";
import { MarcoHeader } from "../../components/layout/MarcoHeader";
import { SportsCatalog } from "../../components/deportes/SportsCatalog";
import { AppLinkButton } from "../../components/ui/AppLinkButton";
import { obtenerDeportes } from "../../services/deportesService";
import type { Deporte } from "../../types/deporte";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Deportes",
  description:
    "Explorá deportes disponibles y encontrá actividades deportivas cerca tuyo en DondeEntreno.",
  openGraph: {
    title: "Deportes - DondeEntreno",
    description:
      "Explorá deportes disponibles y encontrá actividades, clubes, profes y espacios cerca tuyo.",
  },
};

type EstadoCatalogoProps = {
  titulo: string;
  descripcion: string;
  linkTexto: string;
};

function EstadoCatalogo({
  titulo,
  descripcion,
  linkTexto,
}: EstadoCatalogoProps) {
  return (
    <section className="mt-10 rounded-[var(--radius-xl)] border border-[var(--color-border-soft)] bg-[var(--color-surface)]/85 p-6 text-center shadow-[0_16px_40px_rgba(12,52,80,0.08)] sm:p-8">
      <h2 className="text-2xl font-extrabold text-[var(--color-primary)]">
        {titulo}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--color-muted)] sm:text-base">
        {descripcion}
      </p>
      <AppLinkButton href="/explorar" className="mt-6">
        {linkTexto}
      </AppLinkButton>
    </section>
  );
}

export default async function DeportesPage() {
  let deportes: Deporte[] = [];
  let huboError = false;

  try {
    deportes = await obtenerDeportes();
  } catch {
    huboError = true;
  }

  return (
    <main className="min-h-screen overflow-x-clip text-[var(--color-text)]">
      <MarcoHeader />
      <CabeceraLugar
        lugar="mar"
        titulo="Elegí qué querés entrenar"
        bajada="De la pileta al ring. Tocá un deporte y mirá dónde se practica."
      >
        <Link
          href="/empezar"
          className="mt-4 inline-flex min-h-11 items-center rounded-2xl bg-[#102A43] px-5 text-sm font-bold text-white transition duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98]"
        >
          No sé cuál elegir
        </Link>
      </CabeceraLugar>

      <div className="mx-auto w-full max-w-6xl px-4 pb-12">
        {huboError ? (
          <EstadoCatalogo
            titulo="No pudimos cargar los deportes"
            descripcion="No pudimos traer el listado ahora. Podés volver a intentar en unos segundos o explorar actividades disponibles."
            linkTexto="Explorar actividades"
          />
        ) : deportes.length === 0 ? (
          <EstadoCatalogo
            titulo="Todavía no hay deportes disponibles"
            descripcion="Mientras preparamos nuevas opciones, podés revisar las actividades cargadas."
            linkTexto="Explorar actividades"
          />
        ) : (
          <SportsCatalog deportes={deportes} />
        )}
      </div>
    </main>
  );
}
