"use client";

import { useAuthSession } from "../auth/AuthSessionProvider";
import { esRolAdmin, esRolPublicador } from "../../lib/authRedirects";
import { AppLinkButton } from "../ui/AppLinkButton";
import { StatusMessage } from "../ui/StatusMessage";
import { SurfaceCard } from "../ui/SurfaceCard";
import type { ReactNode } from "react";

export function PublishAccessGate() {
  const { status, sesion, usuario } = useAuthSession();
  const rolActual = usuario?.rol ?? sesion?.usuario.rol ?? null;

  if (status === "loading") {
    return (
      <StatusMessage variant="info" role="status" className="mt-6">
        Revisando tu sesión...
      </StatusMessage>
    );
  }

  if (status === "guest" || !rolActual) {
    return (
      <PublicarGateCard
        eyebrow="Cuenta publicadora"
        title="Para publicar una actividad necesitás una cuenta de publicador."
        description="Ingresá con tu cuenta o creá un perfil publicador. Para cuidar la calidad de las publicaciones, las actividades se envían a revisión antes de quedar visibles."
        actions={
          <>
            <AppLinkButton
              href="/login?returnTo=/publicar"
              variant="primary"
              fullWidth
            >
              Iniciar sesión
            </AppLinkButton>
            <AppLinkButton
              href="/registro/publicador"
              variant="success"
              fullWidth
            >
              Crear cuenta de publicador
            </AppLinkButton>
          </>
        }
      />
    );
  }

  if (esRolPublicador(rolActual)) {
    return (
      <PublicarGateCard
        eyebrow="Mi perfil"
        title="Creá tu solicitud desde tu perfil de publicador."
        description="Así podemos asociar el envío a tu perfil, mostrarte el código de seguimiento y mantener el estado de revisión en tus solicitudes."
        actions={
          <>
            <AppLinkButton
              href="/publicador/solicitudes/nueva"
              variant="primary"
              fullWidth
            >
              Crear nueva solicitud
            </AppLinkButton>
            <AppLinkButton
              href="/publicador/solicitudes"
              variant="secondary"
              fullWidth
            >
              Ver mis solicitudes
            </AppLinkButton>
          </>
        }
      />
    );
  }

  if (esRolAdmin(rolActual)) {
    return (
      <PublicarGateCard
        eyebrow="Cuenta administradora"
        title="Estás usando una cuenta administradora."
        description="Para revisar solicitudes seguí desde administración. Las actividades se publican desde cuentas de publicador."
        actions={
          <AppLinkButton href="/admin/solicitudes" variant="primary" fullWidth>
            Ir a administración
          </AppLinkButton>
        }
      />
    );
  }

  return (
    <PublicarGateCard
      eyebrow="Cuenta de usuario"
      title="Para publicar necesitás una cuenta de publicador."
      description="Tu cuenta actual sirve para usar DondeEntreno como usuario. Para enviar actividades a revisión y seguir su estado, creá un perfil publicador."
      actions={
        <AppLinkButton href="/registro/publicador" variant="success" fullWidth>
          Crear cuenta de publicador
        </AppLinkButton>
      }
    />
  );
}

function PublicarGateCard({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <SurfaceCard className="mt-6 p-6 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.72fr] lg:items-center">
        <div>
          <p className="text-sm font-bold text-[var(--color-coral-tinta)]">
            {eyebrow}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[var(--color-primary)] sm:text-3xl">
            {title}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--color-muted)] sm:text-base">
            {description}
          </p>
        </div>

        <div className="grid gap-3">{actions}</div>
      </div>
    </SurfaceCard>
  );
}
