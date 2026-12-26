"use client";

import { useRef } from "react";
import { AppButton } from "../ui/AppButton";

type ContactoDeEjemploProps = {
  /* El mensaje que se abriría en WhatsApp con un contacto real. */
  mensaje: string;
  corto?: boolean;
  className: string;
};

/*
  El botón de contacto en los perfiles de muestra: cuenta qué pasaría en
  vez de abrir un chat con un número cualquiera.
*/
export function ContactoDeEjemplo({
  mensaje,
  corto = false,
  className,
}: ContactoDeEjemploProps) {
  const dialogoRef = useRef<HTMLDialogElement | null>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogoRef.current?.showModal()}
        className={className}
      >
        {corto ? "WhatsApp" : "Contactar por WhatsApp"}
      </button>

      <dialog
        ref={dialogoRef}
        aria-label="Contacto de ejemplo"
        /* Tocar el fondo cierra: el fondo es el propio <dialog>. */
        onClick={(evento) => {
          if (evento.target === dialogoRef.current) {
            dialogoRef.current.close();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-0 text-left text-[var(--color-text)] shadow-[var(--shadow-card)] backdrop:bg-[#06192A]/60"
      >
        <div className="p-6">
          <h2 className="text-xl font-extrabold text-[var(--color-primary)]">
            Este contacto es de ejemplo
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
            Con un club o profe real, acá se abre WhatsApp con el mensaje ya
            escrito:
          </p>
          <p className="mt-4 rounded-[16px] rounded-br-[4px] bg-[var(--color-success-soft)] px-4 py-3 text-sm leading-6 text-[var(--color-success)]">
            {mensaje}
          </p>
          <AppButton
            type="button"
            fullWidth
            className="mt-5"
            onClick={() => dialogoRef.current?.close()}
          >
            Entendido
          </AppButton>
        </div>
      </dialog>
    </>
  );
}
