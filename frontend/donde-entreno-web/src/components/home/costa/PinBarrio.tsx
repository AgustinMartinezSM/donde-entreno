type PinBarrioProps = {
  barrio: string;
  cantidad: number;
  elegido: boolean;
  /* Porcentaje del ancho del dibujo. */
  x: number;
  alto: boolean;
  onElegir: () => void;
};

/*
  Pin de un barrio sobre la costa. Coral con número si hay clases en ese
  momento; blanco si el barrio tiene actividades pero a otra hora.
*/
export function PinBarrio({
  barrio,
  cantidad,
  elegido,
  x,
  alto,
  onElegir,
}: PinBarrioProps) {
  const encendido = cantidad > 0;

  return (
    <button
      type="button"
      onClick={onElegir}
      aria-pressed={elegido}
      aria-label={`${barrio}: ${
        cantidad === 1 ? "1 clase" : `${cantidad} clases`
      }`}
      style={{ left: `${x}%` }}
      className={`group absolute flex min-w-[58px] -translate-x-1/2 cursor-pointer flex-col items-center ${
        alto
          ? "bottom-[41%] h-[118px] xl:h-[140px]"
          : "bottom-[37%] h-[88px] xl:h-[112px]"
      }`}
    >
      <span
        className={`whitespace-nowrap rounded-lg px-[7px] py-[5px] text-[11px] font-bold leading-none xl:text-sm xl:leading-none ${
          elegido
            ? "bg-[#0F3D5E] text-white"
            : `bg-white ${encendido ? "text-[#102A43]" : "text-[#4E6A85]"}`
        }`}
      >
        {barrio}
      </span>
      <span
        className={`mt-1 flex h-[34px] w-[34px] shrink-0 -rotate-45 items-center justify-center rounded-[50%_50%_50%_0] border-[3px] transition duration-200 ease-out group-hover:-translate-y-1 group-active:translate-y-0.5 xl:h-[42px] xl:w-[42px] ${
          encendido ? "bg-[#FF8A66]" : "bg-white"
        } ${
          elegido
            ? "border-[#0F3D5E]"
            : encendido
              ? "border-white"
              : "border-[#8FA6B8]"
        }`}
      >
        <span className="rotate-45 text-[13px] font-extrabold text-[#102A43]">
          {encendido ? cantidad : null}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`mt-1 w-0.5 flex-1 ${
          elegido ? "bg-[#0F3D5E]" : encendido ? "bg-white" : "bg-[#8FA6B8]"
        }`}
      />
    </button>
  );
}
