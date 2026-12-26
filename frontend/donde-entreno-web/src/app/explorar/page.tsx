import type { Metadata } from "next";
import type { Actividad } from "../../types/actividad";
import type { FiltrosOpciones } from "../../types/filtros";

import { CabeceraLugar } from "../../components/costa/CabeceraLugar";
import { FiltroMomento } from "../../components/explorar/FiltroMomento";
import { TarjetaClase } from "../../components/home/costa/TarjetaClase";
import { MarcoHeader } from "../../components/layout/MarcoHeader";
import { DEFAULT_CITY_SLUG } from "../../lib/ciudadActiva";
import {
  clasesDelMomento,
  describirClases,
  leerMomentoYDia,
  MOMENTOS,
  type ClaseDeLaCosta,
} from "../../lib/costa";
import {
  buscarActividades,
  obtenerHorariosDeCiudad,
} from "../../services/actividadService";
import { obtenerCiudadPorSlug } from "../../services/ciudadService";
import { SearchBar } from "../../components/home/SearchBar";
import { CercaMio } from "../../components/explorar/CercaMio";
import { Pagination } from "../../components/explorar/Pagination";
import { SortSelect } from "../../components/explorar/SortSelect";
import { FiltersPanel } from "../../components/explorar/FiltersPanel";
import { obtenerOpcionesFiltros } from "../../services/filtrosService";
import { AppLinkButton } from "../../components/ui/AppLinkButton";
import { ErrorState } from "../../components/feedback/ErrorState";
import { IlustracionSinResultados } from "../../components/illustrations/IlustracionSinResultados";
import { obtenerSugerenciaDeporte } from "../../lib/sugerenciaDeporte";
import { StatusMessage } from "../../components/ui/StatusMessage";

export const metadata: Metadata = {
  /*
    Metadata específica para la página de exploración.
    En el navegador se va a ver:
    "Explorar actividades | DondeEntreno"
  */
  title: "Explorar actividades",
  description:
    "Buscá y compará actividades deportivas, clubes, gimnasios y profesores disponibles en tu ciudad.",
  /* Las variantes con query params canonicalizan a /explorar. */
  alternates: {
    canonical: "/explorar",
  },
  openGraph: {
    title: "Explorar actividades - DondeEntreno",
    description:
      "Encontrá deportes, clubes, gimnasios, profesores y actividades deportivas cerca tuyo.",
  },
};

type ExplorarPageProps = {
  searchParams: Promise<{
    texto?: string;
    page?: string;
    orden?: string;

    ciudadId?: string;
    ciudadSlug?: string;
    barrioId?: string;
    perfilPublicadorId?: string;
    deporteSlug?: string;
    nivel?: string;
    modalidad?: string;
    /* Fase 7 + pulido: la búsqueda pidió algo cerca. */
    cerca?: string;
    /* Mañana, tarde o noche: la hora en que empieza la clase. */
    momento?: string;
  }>;
};

const POR_PAGINA = 12;
/* El máximo de la API. La hora se filtra acá, así que hay que traer todo. */
const MAXIMO_API = 50;

export default async function ExplorarPage({ searchParams }: ExplorarPageProps) {
  /*
    En Next.js 16, searchParams puede venir como Promise.
    Por eso usamos await para leer los parámetros de la URL.
  */
  const params = await searchParams;

  /*
    Leemos los parámetros que vengan en la URL.
    Ejemplos:
    /explorar?texto=boxeo
    /explorar?deporteSlug=jiu-jitsu&page=0
    /explorar?orden=precio_asc&page=0
  */
  const textoBuscado = params.texto || "";
  /*
    Saneamos page: un valor no numérico (?page=abc) mandaba NaN al
    backend y tiraba toda la página al estado de error.
  */
  const paginaParseada = Number(params.page);
  const paginaActual =
    Number.isFinite(paginaParseada) && paginaParseada > 0
      ? Math.floor(paginaParseada)
      : 0;
  const ordenActual = params.orden || "";

  const ciudadIdActual = params.ciudadId || "";
  const ciudadSlugActual = params.ciudadSlug?.trim() || "";
  const barrioIdActual = params.barrioId || "";
  const perfilPublicadorIdActual = params.perfilPublicadorId || "";
  const deporteSlugActual = params.deporteSlug || "";
  const pidioCerca = params.cerca === "1";
  const momentoActual =
    MOMENTOS.find(({ valor }) => valor === params.momento)?.valor ?? null;
  const nivelActual = params.nivel || "";
  const modalidadActual = params.modalidad || "";
  const ciudadIdParaBusqueda = ciudadSlugActual
    ? undefined
    : ciudadIdActual
      ? Number(ciudadIdActual)
      : undefined;

  /*
    Búsqueda inteligente: si el texto libre matchea un deporte real
    ("jiujitsu", "bjj", "gym"), sugerimos ir directo al filtro por
    deporte. No se sugiere si ya se está filtrando por ese deporte.
  */
  const sugerenciaDeporte =
    textoBuscado && !deporteSlugActual
      ? obtenerSugerenciaDeporte(textoBuscado)
      : null;
  const paramsSugerencia = new URLSearchParams();
  if (sugerenciaDeporte) {
    paramsSugerencia.set("deporteSlug", sugerenciaDeporte.slug);
    if (ciudadSlugActual) {
      paramsSugerencia.set("ciudadSlug", ciudadSlugActual);
    }
  }
  const hrefSugerencia = sugerenciaDeporte
    ? `/explorar?${paramsSugerencia.toString()}`
    : null;

  let actividades: Actividad[] = [];
  let clases: ClaseDeLaCosta[] = [];
  let hayHorarios = false;
  let totalPaginas = 0;
  let totalElementos = 0;
  let huboError = false;
  let huboErrorCiudad = false;
  let nombreCiudadActiva: string | null = null;
  let nombrePublicadorFiltrado: string | null = null;

  if (ciudadSlugActual) {
    try {
      const ciudadActiva = await obtenerCiudadPorSlug(ciudadSlugActual);
      nombreCiudadActiva = ciudadActiva.nombre;
    } catch {
      huboErrorCiudad = true;
    }
  }

  /*
    Opciones iniciales vacías para evitar que la página explote
    si todavía no llegaron los filtros o si el backend falla.
  */
  let filtros: FiltrosOpciones = {
    categorias: [],
    deportes: [],
    ciudades: [],
    barrios: [],
    niveles: [],
    modalidades: [],
    ordenes: [],
  };

  try {
    /*
      Pedimos actividades y opciones de filtros al backend al mismo tiempo.
      Si textoBuscado está vacío, trae actividades sin filtrar.
    */
    if (!huboErrorCiudad) {
      const [respuestaActividades, respuestaFiltros, horarios] = await Promise.all([
        buscarActividades({
          texto: textoBuscado,
          page: momentoActual ? 0 : paginaActual,
          size: momentoActual ? MAXIMO_API : POR_PAGINA,
          orden: ordenActual,

          ciudadId: ciudadIdParaBusqueda,
          ciudadSlug: ciudadSlugActual || undefined,
          barrioId: barrioIdActual ? Number(barrioIdActual) : undefined,
          perfilPublicadorId: perfilPublicadorIdActual
            ? Number(perfilPublicadorIdActual)
            : undefined,
          deporteSlug: deporteSlugActual || undefined,
          nivel: nivelActual || undefined,
          modalidad: modalidadActual || undefined,
        }),
        obtenerOpcionesFiltros(),
        /* Null si fallan: el listado sale igual, sin días ni horas. */
        ciudadIdParaBusqueda
          ? null
          : obtenerHorariosDeCiudad(ciudadSlugActual || DEFAULT_CITY_SLUG),
      ]);

      actividades = respuestaActividades.contenido;
      totalPaginas = respuestaActividades.totalPaginas;
      totalElementos = respuestaActividades.totalElementos;
      filtros = respuestaFiltros;
      hayHorarios = horarios !== null && horarios.length > 0;

      if (momentoActual && horarios) {
        const { dia, hora } = leerMomentoYDia(new Date());
        const todas = clasesDelMomento(actividades, horarios, momentoActual, {
          dia,
          hora,
        });

        /* Las de hoy van primero, salvo que se haya pedido otro orden. */
        if (ordenActual) {
          const orden = actividades.map(({ id }) => id);
          todas.sort(
            (a, b) =>
              orden.indexOf(a.actividad.id) - orden.indexOf(b.actividad.id)
          );
        }

        totalElementos = todas.length;
        totalPaginas = Math.ceil(todas.length / POR_PAGINA);
        clases = todas.slice(
          paginaActual * POR_PAGINA,
          (paginaActual + 1) * POR_PAGINA
        );
      } else {
        clases = describirClases(actividades, horarios ?? []);
      }

      /*
        Si se está filtrando por publicador, el nombre sale de los propios
        resultados (el DTO lo trae) para mostrar el chip de contexto.
      */
      if (perfilPublicadorIdActual) {
        nombrePublicadorFiltrado =
          actividades[0]?.perfilPublicadorNombre ?? null;
      }
    }
  } catch (error) {
    /*
      Si falla alguna petición,
      mostramos un estado de error prolijo.
    */
    huboError = true;
    console.error("Error al cargar actividades o filtros:", error);
  }

  /* Para titular la cercanía con el nombre real, no con el slug. */
  const nombreDeporteActual = deporteSlugActual
    ? filtros.deportes.find((deporte) => deporte.slug === deporteSlugActual)
        ?.nombre
    : undefined;

  const lugarDeBusqueda = nombreCiudadActiva ? ` en ${nombreCiudadActiva}` : "";

  return (
    /* overflow-x-clip (y no hidden): hidden rompe el sticky del Header. */
    <main className="min-h-screen overflow-x-clip text-[var(--color-text)]">
      <MarcoHeader />

      <CabeceraLugar
        lugar="balneario"
        titulo="Encontrá tu clase"
        bajada={`Clubes, profes y espacios${lugarDeBusqueda || " cerca tuyo"}.`}
      >
        {/* El buscador queda visible aunque haya error. */}
        <div className="max-w-2xl [&>form]:mt-4">
          <SearchBar
            valorInicial={textoBuscado}
            ciudadSlugActual={ciudadSlugActual}
          />
        </div>
      </CabeceraLugar>

      <div className="bg-[var(--color-arena)] pb-10 pt-6 sm:pb-14">
        <div className="mx-auto w-full max-w-6xl px-4">
          <div className="flex flex-wrap items-center gap-3 pb-4 empty:hidden">
            {textoBuscado ? (
              <p className="inline-flex rounded-full bg-[var(--color-surface)] px-3 py-2 text-sm font-bold text-[var(--color-primary)]">
                Resultados para &quot;{textoBuscado}&quot;
              </p>
            ) : null}

              {perfilPublicadorIdActual ? (
                <p className="inline-flex items-center gap-2 rounded-full bg-[var(--color-info-soft)] px-3 py-2 text-sm font-bold text-[var(--color-info-deep)]">
                  Actividades de{" "}
                  {nombrePublicadorFiltrado ?? "un publicador que seguís"}
                  <AppLinkButton
                    href={
                      ciudadSlugActual
                        ? `/explorar?ciudadSlug=${encodeURIComponent(ciudadSlugActual)}`
                        : "/explorar"
                    }
                    variant="secondary"
                    size="sm"
                    className="min-h-7 rounded-full !px-2 !py-0.5 text-[11px]"
                  >
                    Quitar ✕
                  </AppLinkButton>
                </p>
              ) : null}

              {sugerenciaDeporte && hrefSugerencia ? (
                <AppLinkButton
                  href={hrefSugerencia}
                  variant="success"
                  size="sm"
                  className="rounded-full"
                >
                  ¿Buscabas {sugerenciaDeporte.nombre}? Ver todas sus actividades
                </AppLinkButton>
              ) : null}

          </div>

          <div>
            {huboErrorCiudad ? (
              <StatusMessage
                variant="warning"
                title="No pudimos cargar la ciudad seleccionada"
                className="mt-8 p-5"
              >
                <p>
                  Revisá la ciudad elegida o volvé al listado de ciudades para
                  explorar opciones disponibles.
                </p>
                <AppLinkButton
                  href="/ciudades"
                  variant="secondary"
                  size="sm"
                  className="mt-4 w-fit"
                >
                  Ver ciudades
                </AppLinkButton>
              </StatusMessage>
            ) : huboError ? (
              <div className="mt-8">
                <ErrorState
                  titulo="No pudimos cargar las actividades"
                  descripcion="No pudimos cargar esta información. Probá nuevamente en unos segundos o volvé al inicio."
                  mostrarBotonInicio
                  mostrarBotonExplorar
                />
              </div>
            ) : (
              <>
                <FiltersPanel
                  filtros={filtros}
                  textoBuscado={textoBuscado}
                  ciudadIdActual={ciudadIdActual}
                  ciudadSlugActual={ciudadSlugActual}
                  barrioIdActual={barrioIdActual}
                  perfilPublicadorIdActual={perfilPublicadorIdActual}
                  deporteSlugActual={deporteSlugActual}
                  nivelActual={nivelActual}
                  modalidadActual={modalidadActual}
                  ordenActual={ordenActual}
                  momentoActual={momentoActual ?? ""}
                />
              </>
            )}
          </div>

          {!huboError && !huboErrorCiudad && (
            <>
              {/*
                Si la búsqueda pidió cercanía ("yoga cerca mío"), el
                modo cercanía va ARRIBA: es la respuesta a lo que se
                preguntó, no un extra al pie. El permiso de ubicación
                lo sigue pidiendo el click, nunca la carga de la
                página.
              */}
              {pidioCerca ? (
                <div className="mt-8">
                  <CercaMio
                    ciudadSlug={ciudadSlugActual || undefined}
                    deporteSlug={deporteSlugActual || undefined}
                    deporteNombre={nombreDeporteActual}
                    destacado
                  />
                </div>
              ) : null}

              <section className="mt-6" aria-labelledby="resultados-titulo">
                {hayHorarios ? (
                  <FiltroMomento actual={momentoActual} params={params} />
                ) : null}

                <div className="mb-4 mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                  <h2
                    id="resultados-titulo"
                    className="text-[22px] font-bold leading-tight text-[var(--color-primary)] sm:text-[28px]"
                  >
                    {totalElementos === 1
                      ? "1 actividad"
                      : `${totalElementos} actividades`}
                    {lugarDeBusqueda}
                  </h2>
                  <SortSelect
                    textoBuscado={textoBuscado}
                    ordenActual={ordenActual}
                    ciudadIdActual={ciudadIdActual}
                    ciudadSlugActual={ciudadSlugActual}
                    barrioIdActual={barrioIdActual}
                    perfilPublicadorIdActual={perfilPublicadorIdActual}
                    deporteSlugActual={deporteSlugActual}
                    nivelActual={nivelActual}
                    modalidadActual={modalidadActual}
                    momentoActual={momentoActual ?? ""}
                  />
                </div>

                {clases.length === 0 ? (
                  <StatusMessage
                    variant="info"
                    title={
                      nombreCiudadActiva
                        ? `No encontramos clases así en ${nombreCiudadActiva}`
                        : "No encontramos clases así"
                    }
                    className="p-7 text-center"
                  >
                    <IlustracionSinResultados />

                    <p className="mx-auto max-w-xl">
                      Probá con otra búsqueda, cambiá la zona o abrí los
                      filtros para ampliar opciones.
                    </p>

                    {sugerenciaDeporte && hrefSugerencia ? (
                      <div className="mt-5">
                        <AppLinkButton href={hrefSugerencia} variant="success">
                          ¿Buscabas {sugerenciaDeporte.nombre}? Ver sus actividades
                        </AppLinkButton>
                      </div>
                    ) : null}

                    {filtros.deportes.length > 0 && (
                      <div className="mt-5">
                        <p className="text-sm font-bold text-[var(--color-primary)]">
                          O explorá directamente por deporte:
                        </p>
                        <div className="mt-3 flex flex-wrap justify-center gap-2">
                          {filtros.deportes.slice(0, 8).map((deporte) => {
                            const paramsDeporte = new URLSearchParams();
                            if (deporte.slug) {
                              paramsDeporte.set("deporteSlug", deporte.slug);
                            }
                            if (ciudadSlugActual) {
                              paramsDeporte.set("ciudadSlug", ciudadSlugActual);
                            }

                            return (
                              <AppLinkButton
                                key={deporte.id}
                                href={`/explorar?${paramsDeporte.toString()}`}
                                variant="secondary"
                                size="sm"
                                className="rounded-full"
                              >
                                {deporte.nombre}
                              </AppLinkButton>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
                      <AppLinkButton
                        href="/ciudades"
                        variant="secondary"
                        size="sm"
                      >
                        Cambiar ciudad
                      </AppLinkButton>
                      <AppLinkButton
                        href={
                          ciudadSlugActual
                            ? `/explorar?ciudadSlug=${encodeURIComponent(
                                ciudadSlugActual
                              )}`
                            : "/explorar"
                        }
                        variant="primary"
                        size="sm"
                      >
                        {nombreCiudadActiva
                          ? `Ver todas en ${nombreCiudadActiva}`
                          : "Limpiar filtros"}
                      </AppLinkButton>
                    </div>
                  </StatusMessage>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                    {clases.map((clase) => (
                      <li key={clase.actividad.id}>
                        <TarjetaClase clase={clase} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <Pagination
                paginaActual={paginaActual}
                totalPaginas={totalPaginas}
                textoBuscado={textoBuscado}
                ordenActual={ordenActual}
                ciudadIdActual={ciudadIdActual}
                ciudadSlugActual={ciudadSlugActual}
                barrioIdActual={barrioIdActual}
                perfilPublicadorIdActual={perfilPublicadorIdActual}
                deporteSlugActual={deporteSlugActual}
                nivelActual={nivelActual}
                modalidadActual={modalidadActual}
                momentoActual={momentoActual ?? ""}
              />

            </>
          )}
        </div>
      </div>

      {/*
        "Cerca mío" va debajo del listado y no lo reemplaza, salvo que lo
        hayan pedido explícitamente: ahí ya se dibujó arriba.
      */}
      {!huboError && !huboErrorCiudad && !pidioCerca ? (
        <div className="bg-[var(--color-surface)] pb-10 pt-2 sm:pb-14">
          <div className="mx-auto w-full max-w-6xl px-4">
            <CercaMio ciudadSlug={ciudadSlugActual || undefined} />
          </div>
        </div>
      ) : null}
    </main>
  );
}
