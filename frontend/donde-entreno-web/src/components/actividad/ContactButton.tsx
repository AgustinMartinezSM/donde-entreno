"use client";

import {
  registrarInteraccion,
  registrarInteraccionPerfil,
} from "../../lib/interacciones";
import { esContactoDeEjemplo } from "../../lib/contactoDeEjemplo";
import { ContactoDeEjemplo } from "./ContactoDeEjemplo";

type ContactButtonProps = {
  whatsapp?: string | null;
  instagram?: string | null;
  email?: string | null;
  /* Título de la actividad para el mensaje prellenado de WhatsApp. */
  tituloActividad?: string;
  /*
    Tracking anónimo (Fase 2 social): con actividadId presente, el
    click de WhatsApp se cuenta para las métricas del publicador.
    Best-effort, jamás bloquea la navegación.
  */
  actividadId?: number;
  /*
    Fase 5: el mismo botón usado en el PERFIL. Con estos dos, el click
    se cuenta contra el perfil (no contra una actividad) y el mensaje
    prellenado nombra al publicador. Hasta esta fase, el botón del
    perfil no registraba absolutamente nada.
  */
  perfilPublicadorId?: number;
  nombrePublicador?: string;
  /* En la barra fija de mobile los textos largos ocupaban varios renglones. */
  avisoCorto?: boolean;
  className?: string;
};

const claseBoton =
  "block w-full rounded-[var(--radius-md)] bg-[var(--color-verde-boton)] min-h-12 px-4 py-3 text-center text-[15px] font-bold text-white transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-[var(--color-verde-boton-hover)] active:scale-[0.98]";

export function ContactButton({
  whatsapp,
  instagram,
  email,
  tituloActividad,
  actividadId,
  perfilPublicadorId,
  nombrePublicador,
  avisoCorto = false,
  className = "mt-6",
}: ContactButtonProps) {
  const numeroWhatsapp = normalizarNumeroWhatsapp(whatsapp);

  const mensaje = tituloActividad
    ? `Hola! Vi "${tituloActividad}" en DondeEntreno y quiero más info.`
    : nombrePublicador
      ? `Hola! Vi el perfil de ${nombrePublicador} en DondeEntreno y quiero más info.`
      : "Hola! Vi tu actividad en DondeEntreno y quiero más info.";

  if (esContactoDeEjemplo(email)) {
    return (
      <ContactoDeEjemplo
        mensaje={mensaje}
        corto={avisoCorto}
        className={`${claseBoton} ${className}`}
      />
    );
  }

  if (numeroWhatsapp) {
    return (
      <a
        href={`https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(mensaje)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          if (actividadId !== undefined) {
            registrarInteraccion(actividadId, "CLICK_WHATSAPP");
          } else if (perfilPublicadorId !== undefined) {
            registrarInteraccionPerfil(perfilPublicadorId, "CLICK_WHATSAPP");
          }
        }}
        className={`${claseBoton} ${className}`}
      >
        {avisoCorto ? "WhatsApp" : "Contactar por WhatsApp"}
      </a>
    );
  }

  /*
    Si no hay WhatsApp pero hay Instagram, mandamos a Instagram.
    El backend puede devolver usuario o URL completa.
  */
  if (instagram) {
    const instagramUrl = instagram.startsWith("http")
      ? instagram
      : `https://instagram.com/${instagram.replace(/^@/, "")}`;

    return (
      <a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${claseBoton} ${className}`}
      >
        Contactar por Instagram
      </a>
    );
  }

  if (email) {
    return (
      <a href={`mailto:${email}`} className={`${claseBoton} ${className}`}>
        Contactar por email
      </a>
    );
  }

  return (
    <div
      className={`rounded-[var(--radius-md)] border border-[var(--color-border-soft)] bg-[var(--color-bg)] min-h-12 px-4 py-3 text-center text-[15px] font-bold leading-6 text-[var(--color-muted)] ${className}`}
    >
      {avisoCorto
        ? "Sin contacto cargado"
        : perfilPublicadorId !== undefined
          ? "Este publicador todavía no cargó un canal de contacto."
          : "Esta actividad todavía no cargó un canal de contacto."}
    </div>
  );
}

/*
  wa.me exige solo dígitos con código de país. El campo llega libre desde
  el backend ("+54 223 555-1234", "223 4555555"), así que: quitamos todo
  lo que no sea dígito, sacamos el 0 inicial de área y anteponemos 54 si
  falta el código de país. Si igual queda algo inválido, devolvemos null
  y el botón cae al siguiente canal disponible.
*/
function normalizarNumeroWhatsapp(valor?: string | null): string | null {
  const digitos = valor?.replace(/\D/g, "");

  if (!digitos || digitos.length < 8) {
    return null;
  }

  const sinCeroInicial = digitos.replace(/^0+/, "");

  if (sinCeroInicial.startsWith("54")) {
    return sinCeroInicial;
  }

  return `54${sinCeroInicial}`;
}
