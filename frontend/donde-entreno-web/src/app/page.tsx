import type { Metadata } from "next";
import type { PerfilPublicadorPublico } from "../types/publicadorPublico";
import type { Deporte } from "../types/deporte";
import { ErrorState } from "../components/feedback/ErrorState";
import { AsistenteHomeButton } from "../components/home/AsistenteHomeButton";
import { CostaEnVivo } from "../components/home/costa/CostaEnVivo";
import { HomeDeportes } from "../components/home/HomeDeportes";
import { HomeEventos } from "../components/home/HomeEventos";
import { HomeFeedSeguidos } from "../components/home/HomeFeedSeguidos";
import { HomeParaVos } from "../components/home/HomeParaVos";
import { HomePreferenciasChips } from "../components/home/HomePreferenciasChips";
import { HomePublishCta } from "../components/home/HomePublishCta";
import { HomeQuienesDanClases } from "../components/home/HomeQuienesDanClases";
import { SearchBar } from "../components/home/SearchBar";
import { Header } from "../components/layout/Header";
import { StatusMessage } from "../components/ui/StatusMessage";
import { DEFAULT_CITY_SLUG } from "../lib/ciudadActiva";
import { leerMomentoYDia } from "../lib/costa";
import {
  buscarActividades,
  obtenerHorariosDeCiudad,
} from "../services/actividadService";
import { obtenerCiudadPorSlug } from "../services/ciudadService";
import { obtenerDeportes } from "../services/deportesService";
import { obtenerPerfilesPublicadores } from "../services/perfilPublicadorService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Descubrí dónde entrenar cerca tuyo",
  description:
    "Descubrí actividades, clubes, profesores y espacios deportivos cerca tuyo. Guardá lo que te interesa y conectate con tu comunidad deportiva local.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DondeEntreno - Tu comunidad deportiva local",
    description:
      "Descubrí dónde entrenar, guardá actividades y seguí a clubes y profesores de tu ciudad.",
  },
};

type HomeProps = {
  searchParams: Promise<{
    ciudadSlug?: string | string[];
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  let ciudadNombre = "Mar del Plata";
  const params = await searchParams;
  const ciudadSlugSolicitada = Array.isArray(params.ciudadSlug)
    ? params.ciudadSlug[0]
    : params.ciudadSlug;
  let ciudadSlug = ciudadSlugSolicitada?.trim() || DEFAULT_CITY_SLUG;

  try {
    const ciudadDefault = await obtenerCiudadPorSlug(ciudadSlug);
    ciudadNombre = ciudadDefault.nombre;
  } catch {
    ciudadSlug = DEFAULT_CITY_SLUG;

    try {
      const ciudadDefault = await obtenerCiudadPorSlug(ciudadSlug);
      ciudadNombre = ciudadDefault.nombre;
    } catch {
      ciudadNombre = "Mar del Plata";
    }
  }

  /*
    Todo junto y no de a uno: ninguna sección depende de otra, y en fila
    la espera era la suma de las consultas. Cada una resuelve su propia
    falla para que la home salga igual con lo que haya.
  */
  const [pagina, horarios, publicadores, deportes] = await Promise.all([
    /* 50 es el máximo de la API: la costa cuenta barrios, no una página. */
    buscarActividades({ ciudadSlug, page: 0, size: 50 }).catch(
      (error: unknown) => {
        console.error("Error al cargar actividades:", error);
        return null;
      }
    ),
    obtenerHorariosDeCiudad(ciudadSlug),
    obtenerPerfilesPublicadores().catch((error: unknown) => {
      console.error("Error al cargar perfiles publicadores:", error);
      return [] as PerfilPublicadorPublico[];
    }),
    obtenerDeportes().catch((error: unknown) => {
      console.error("Error al cargar deportes:", error);
      return [] as Deporte[];
    }),
  ]);

  const actividades = pagina?.contenido ?? [];
  const { momento, ...ahora } = leerMomentoYDia(new Date());
  const conPaisaje = ciudadSlug === DEFAULT_CITY_SLUG;
  const publicadoresSugeridos = [...publicadores]
    .sort(
      (a, b) => (b.cantidadActividades ?? 0) - (a.cantidadActividades ?? 0)
    )
    .slice(0, 3);

  return (
    /* overflow-x-clip (y no hidden): hidden crea un scroll container y rompe el sticky del Header. */
    <main className="min-h-screen overflow-x-clip text-[var(--color-text)]">
      {/*
        contents en celular: el Header es sticky y dentro de una caja de su
        mismo alto no tendría recorrido para quedarse pegado.
      */}
      <div className="contents max-sm:[&>header]:mx-0 sm:mx-auto sm:block sm:max-w-6xl sm:px-4 sm:py-5">
        <Header />
      </div>

      <CostaEnVivo
        key={ciudadSlug}
        actividades={actividades}
        horarios={horarios}
        totalActividades={pagina?.totalElementos ?? actividades.length}
        ciudadNombre={ciudadNombre}
        ciudadSlug={ciudadSlug}
        conPaisaje={conPaisaje}
        momentoInicial={momento}
        ahora={ahora}
      >
        <div className="mx-auto max-w-2xl px-4">
          <SearchBar ciudadSlugActual={ciudadSlug} />
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--color-muted)] sm:justify-center">
            ¿No sabés qué elegir?
            <AsistenteHomeButton />
          </div>

          {pagina === null ? (
            <div className="mb-10 mt-8">
              <ErrorState
                titulo="No pudimos cargar las actividades"
                descripcion="No pudimos conectarnos con el servidor. Intentá nuevamente en unos minutos."
                mostrarBotonInicio={false}
                mostrarBotonExplorar
              />
            </div>
          ) : actividades.length === 0 ? (
            <StatusMessage
              variant="info"
              title={`Todavía no hay actividades en ${ciudadNombre}`}
              className="mb-10 mt-8 p-7 text-center"
            >
              <p>Si das clases, la tuya puede ser la primera.</p>
            </StatusMessage>
          ) : null}
        </div>
      </CostaEnVivo>

      {/*
        Lo personal y lo que tiene fecha. Cada bloque se dibuja solo si
        tiene algo: para una visita sin cuenta y sin eventos no hay nada.
      */}
      <div className="mx-auto max-w-6xl px-4 [&:has(section)]:pb-12">
        <HomeFeedSeguidos publicadoresSugeridos={publicadoresSugeridos} />
        <HomeParaVos ciudadSlug={ciudadSlug} ciudadNombre={ciudadNombre} />
        <HomePreferenciasChips ciudadSlug={ciudadSlug} />
        <HomeEventos />
      </div>

      <HomeDeportes
        deportes={deportes}
        actividades={actividades}
        ciudadSlug={ciudadSlug}
      />
      <HomeQuienesDanClases publicadores={publicadoresSugeridos} />
      <HomePublishCta conPaisaje={conPaisaje} />
    </main>
  );
}
