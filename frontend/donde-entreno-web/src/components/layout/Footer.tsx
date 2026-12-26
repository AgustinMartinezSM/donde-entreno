import Link from "next/link";
import { BrandName } from "../brand/BrandName";

/*
  Pie de la app: corto a propósito. En celular ocupaba casi una pantalla
  y repetía la navegación que ya está fija abajo.
*/
const enlaces = [
  { href: "/explorar", texto: "Explorar" },
  { href: "/deportes", texto: "Deportes" },
  { href: "/eventos", texto: "Eventos" },
  { href: "/ciudades", texto: "Ciudades" },
  { href: "/publicar", texto: "Publicar" },
  { href: "/normas", texto: "Normas" },
  { href: "/terminos", texto: "Términos" },
  { href: "/privacidad", texto: "Privacidad" },
];

/*
  Datos de contacto REALES (2026-08-18, pasados por Agustín). El
  WhatsApp anterior era un número de relleno (5492230000000) que abría
  un chat a la nada, así que salió hasta tener número real. El link de
  Facebook se normalizó a la forma pública del perfil: el que llegó era
  una URL de notificación con parámetros de sesión.
*/
const enlacesContacto = [
  {
    href: "https://www.instagram.com/dondeentrenoapp/",
    texto: "Instagram",
    externo: true,
    icono: <IconoInstagram />,
  },
  {
    href: "mailto:dondeentrenoapp@gmail.com",
    texto: "Email",
    externo: false,
    icono: <IconoMail />,
  },
  {
    href: "https://www.linkedin.com/in/dondeentreno",
    texto: "LinkedIn",
    externo: true,
    icono: <IconoLinkedin />,
  },
  {
    href: "https://www.facebook.com/profile.php?id=61591536422219",
    texto: "Facebook",
    externo: true,
    icono: <IconoFacebook />,
  },
];

export function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-[#08263B] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-display text-xl font-extrabold"
            aria-label="Ir al inicio de DondeEntreno"
          >
            <BrandName onDark />
          </Link>

          <ul className="flex gap-2">
            {enlacesContacto.map((enlace) => (
              <li key={enlace.href}>
                <a
                  href={enlace.href}
                  target={enlace.externo ? "_blank" : undefined}
                  rel={enlace.externo ? "noopener noreferrer" : undefined}
                  aria-label={enlace.texto}
                  title={enlace.texto}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3A6B88] text-white transition duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--color-coral)] hover:text-[var(--color-coral)]"
                >
                  {enlace.icono}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav
          aria-label="Pie de página"
          className="mt-3 flex flex-wrap gap-x-5 border-t border-[#2A5B78] pt-3"
        >
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className="inline-flex min-h-11 items-center text-sm font-bold text-[#C9E4EF] underline-offset-4 transition duration-200 ease-out hover:text-white hover:underline"
            >
              {enlace.texto}
            </Link>
          ))}
        </nav>

        <p className="mt-3 text-xs leading-5 text-[#C9E4EF]">
          © {anioActual} DondeEntreno. Hecho en Mar del Plata.
        </p>
      </div>
    </footer>
  );
}

/* ------------------------------ Íconos ------------------------------ */

const propsIcono = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-[18px] w-[18px]",
  "aria-hidden": true,
} as const;

function IconoInstagram() {
  return (
    <svg {...propsIcono}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconoMail() {
  return (
    <svg {...propsIcono}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 7.1 5a1.6 1.6 0 0 0 1.8 0L20 7.5" />
    </svg>
  );
}

function IconoLinkedin() {
  return (
    <svg {...propsIcono}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M8 10.5V17M8 7.5v.01" />
      <path d="M12 17v-3.6a2.4 2.4 0 0 1 4.8 0V17M12 10.5V17" />
    </svg>
  );
}

function IconoFacebook() {
  return (
    <svg {...propsIcono}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M13.5 20v-7h2.3M13.5 13h-3M13.5 13v-2.3A2.2 2.2 0 0 1 15.7 8.5h.3" />
    </svg>
  );
}
