import type { Metadata } from "next";
import { CabeceraLugar } from "../../components/costa/CabeceraLugar";
import { MarcoHeader } from "../../components/layout/MarcoHeader";
import { PublishAccessGate } from "../../components/publicar/PublishAccessGate";

export const metadata: Metadata = {
  /*
    Metadata específica para la página de publicación.
    Por ahora es una primera versión visual del formulario.
  */
  title: "Publicar actividad",
  description:
    "Publicá tu actividad deportiva en DondeEntreno. Formulario inicial para clubes, profesores, gimnasios y espacios deportivos.",
  openGraph: {
    title: "Publicar actividad - DondeEntreno",
    description:
      "Cargá tu actividad deportiva para que más personas puedan encontrar dónde entrenar.",
  },
};

export default function PublicarPage() {
  return (
    <main className="min-h-screen overflow-x-clip text-[var(--color-text)]">
      <MarcoHeader />
      <CabeceraLugar
        lugar="faro"
        titulo="Encendé tu barrio"
        bajada="Publicá gratis tus horarios y tu precio. Revisamos cada solicitud antes de mostrarla."
      />

      <div className="mx-auto w-full max-w-6xl px-4 pb-12">
        <PublishAccessGate />
      </div>
    </main>
  );
}
