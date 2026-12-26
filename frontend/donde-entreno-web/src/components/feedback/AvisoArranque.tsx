"use client";

import { StatusMessage } from "../ui/StatusMessage";
import { useEsperaLarga } from "./useEsperaLarga";

type AvisoArranqueProps = {
  /* En un formulario, solo mientras se está enviando. */
  esperando?: boolean;
  className?: string;
};

/*
  Explica la espera cuando la API estaba dormida. Sin esto, los bloques
  grises durante minutos parecen una página rota.
*/
export function AvisoArranque({
  esperando = true,
  className,
}: AvisoArranqueProps) {
  const esperaLarga = useEsperaLarga(esperando);

  if (!esperaLarga) {
    return null;
  }

  return (
    <StatusMessage
      variant="info"
      title="Estamos entrando en calor"
      className={className}
    >
      Hacía rato que nadie pasaba por acá y el servidor está arrancando. Puede
      tardar hasta tres minutos; no hace falta que recargues.
    </StatusMessage>
  );
}
