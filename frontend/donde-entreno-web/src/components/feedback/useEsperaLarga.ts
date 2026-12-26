"use client";

import { useEffect, useState } from "react";

/*
  true cuando algo lleva esperando más de lo normal. Una respuesta común
  tarda uno o dos segundos: avisar antes sería ruido.
*/
const MS_ESPERA_NORMAL = 5000;

export function useEsperaLarga(esperando: boolean): boolean {
  const [esLarga, setEsLarga] = useState(false);

  useEffect(() => {
    if (!esperando) {
      return;
    }

    const temporizador = window.setTimeout(
      () => setEsLarga(true),
      MS_ESPERA_NORMAL
    );

    return () => {
      window.clearTimeout(temporizador);
      setEsLarga(false);
    };
  }, [esperando]);

  return esperando && esLarga;
}
