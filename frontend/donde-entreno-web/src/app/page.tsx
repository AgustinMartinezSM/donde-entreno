import type { Metadata } from "next";
import type { Actividad } from "../types/actividad";
import type { PerfilPublicadorPublico } from "../types/publicadorPublico";
import type { Deporte } from "../types/deporte";
import { Header } from "../components/layout/Header";
import { HomeTopBar } from "../components/home/HomeTopBar";
import { HomeStoriesDeportes } from "../components/home/HomeStoriesDeportes";
import { HomeFeedSeguidos } from "../components/home/HomeFeedSeguidos";
import { HomeParaVos } from "../components/home/HomeParaVos";
import { HomeDiscoveryFeed } from "../components/home/HomeDiscoveryFeed";
import { HomeCrearCuentaCta } from "../components/home/HomeCrearCuentaCta";
import { HomeEmpezarCta } from "../components/home/HomeEmpezarCta";
import { HomeMasVistas } from "../components/home/HomeMasVistas";
import { HomeHowItWorks } from "../components/home/HomeHowItWorks";
import { HomeEventos } from "../components/home/HomeEventos";
import { HomePopularSports } from "../components/home/HomePopularSports";
import { HomePreferenciasChips } from "../components/home/HomePreferenciasChips";
import { HomePublicadoresSugeridos } from "../components/home/HomePublicadoresSugeridos";
import { HomePublishCta } from "../components/home/HomePublishCta";
import { HomeZonas } from "../components/home/HomeZonas";
import { DEFAULT_CITY_SLUG } from "../lib/ciudadActiva";
import {
  buscarActividades,
  obtenerActividadesMasVistas,
  obtenerZonas,
} from "../services/actividadService";
import { obtenerCiudadPorSlug } from "../services/ciudadService";
import {
  obtenerDeportes,
  obtenerDeportesPopulares,
} from "../services/deportesService";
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
    la espera era la suma de siete consultas. Cada una resuelve su propia
    falla para que la home salga igual con lo que haya.
  */
  const [
    actividadesOError,
    publicadores,
    deportes,
    populares,
    masVistas,
    zonas,
  ] = await Promise.all([
    buscarActividades({ ciudadSlug, page: 0, size: 6 }).catch(
      (error: unknown) => {
        console.error("Error al cargar actividades:", error);
        return null;
      }
    ),
    obtenerPerfilesPublicadores().catch((error: unknown) => {
      console.error("Error al cargar perfiles publicadores:", error);
      return [] as PerfilPublicadorPublico[];
    }),
    obtenerDeportes().catch((error: unknown) => {
      console.error("Error al cargar deportes:", error);
      return [] as Deporte[];
    }),
    /*
      Populares y más vistas salen del tracking anónimo. Sin señal
      suficiente vuelven vacías: nunca se presenta como "lo más visto"
      algo inventado.
    */
    obtenerDeportesPopulares().catch(() => []),
    obtenerActividadesMasVistas(),
    obtenerZonas(ciudadSlug).catch(() => []),
  ]);

  const huboError = actividadesOError === null;

  /*
    Las actividades CON foto real encabezan el feed. Es un reorden
    estable de los mismos datos, no un ranking.
  */
  const actividades: Actividad[] = [
    ...(actividadesOError?.contenido ?? []),
  ].sort(
    (a, b) =>
      Number(Boolean(b.imagenPrincipalUrl)) -
      Number(Boolean(a.imagenPrincipalUrl))
  );

  const publicadoresSugeridos = publicadores.slice(0, 3);

  return (
    /* overflow-x-clip (y no hidden): hidden crea un scroll container y rompe el sticky del Header. */
    <main className="min-h-screen overflow-x-clip text-[var(--color-text)]">
      <section className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6">
        <Header />

        {/*
          Orden de app social: primero dónde estás y qué buscar, después
          contenido real (stories, feed, publicadores) y recién al final
          lo explicativo. Antes la home abría con un hero de una pantalla
          entera y el primer contenido quedaba abajo del pliegue.
        */}
        <div className="py-5 sm:py-7">
          <HomeTopBar ciudadNombre={ciudadNombre} ciudadSlug={ciudadSlug} />

          <HomeStoriesDeportes deportes={deportes} ciudadSlug={ciudadSlug} />

          {/*
            Para quien tiene cuenta, lo primero es lo nuevo de quienes
            sigue; para el visitante anónimo no se dibuja nada y la home
            arranca por el descubrimiento general.
          */}
          <HomeFeedSeguidos publicadoresSugeridos={publicadoresSugeridos} />

          {/*
            "Para vos" (bloque 12): recomendaciones reales por ciudad +
            deportes elegidos, solo para logueados con preferencias. El
            visitante sigue arrancando por el descubrimiento general.
          */}
          <HomeParaVos ciudadSlug={ciudadSlug} ciudadNombre={ciudadNombre} />

          <HomePreferenciasChips ciudadSlug={ciudadSlug} />

          {/*
            Lo que tiene fecha va ARRIBA del catálogo permanente: es lo
            único de la home que se puede perder. Si no hay eventos
            esta semana, el componente no dibuja nada.
          */}
          <HomeEventos />

          <HomeDiscoveryFeed
            actividades={actividades}
            ciudadNombre={ciudadNombre}
            ciudadSlug={ciudadSlug}
            huboError={huboError}
          />

          <HomePublicadoresSugeridos publicadores={publicadoresSugeridos} />
          <HomeZonas zonas={zonas} />
          <HomeMasVistas actividades={masVistas} />
          <HomePopularSports ciudadSlug={ciudadSlug} populares={populares} />
          <HomeCrearCuentaCta />
          <HomeEmpezarCta />
          <HomeHowItWorks />
          <HomePublishCta ciudadSlug={ciudadSlug} />
        </div>
      </section>
    </main>
  );
}
