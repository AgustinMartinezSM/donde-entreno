import type { Deporte } from "../../types/deporte";
import { AppButton } from "../ui/AppButton";
import { SportCatalogCard } from "./SportCatalogCard";

type SportsCategoryGroupProps = {
  titulo: string;
  deportes: Deporte[];
  totalDeportes: number;
  idGrilla: string;
  mostrarControlExpansion: boolean;
  estaExpandida: boolean;
  cantidadRestante: number;
  onAlternarExpansion: () => void;
};

export function SportsCategoryGroup({
  titulo,
  deportes,
  totalDeportes,
  idGrilla,
  mostrarControlExpansion,
  estaExpandida,
  cantidadRestante,
  onAlternarExpansion,
}: SportsCategoryGroupProps) {
  return (
    <section>
      <h3 className="mb-3 text-lg font-bold text-[var(--color-primary)] sm:text-xl">
        {titulo}{" "}
        <span className="text-sm font-medium text-[var(--color-muted)]">
          {totalDeportes}
        </span>
      </h3>

      <div id={idGrilla} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {deportes.map((deporte) => (
          <SportCatalogCard key={deporte.id} deporte={deporte} />
        ))}
      </div>

      {mostrarControlExpansion ? (
        <div className="mt-5 flex justify-start sm:justify-end">
          <AppButton
            aria-expanded={estaExpandida}
            aria-controls={idGrilla}
            onClick={onAlternarExpansion}
            variant="secondary"
            size="md"
          >
            {estaExpandida ? "Ver menos" : `Ver ${cantidadRestante} más`}
          </AppButton>
        </div>
      ) : null}
    </section>
  );
}
