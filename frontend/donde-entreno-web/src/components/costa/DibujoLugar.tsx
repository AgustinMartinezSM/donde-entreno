import {
  CasinoYProvincial,
  Definiciones,
  Edificios,
  Estrellas,
  Faro,
  FONDO_COMPU,
  GAVIOTA,
  Lancha,
  Lobo,
  LUNA,
  Olas,
  TorreTanque,
  type Edificio,
} from "../home/costa/PaisajeCosta";
import escena from "../home/costa/costa.module.css";
import styles from "./lugar.module.css";

/*
  Un lugar de la costa para cada página, con las mismas piezas que el
  dibujo de la home:

  - balneario: Explorar
  - mar: Deportes
  - rambla: Eventos, de noche
  - centro: una actividad
  - puerto: el perfil de un club o profe
  - faro: Publicar

  Todos miden 1280 de ancho y van centrados sin achicarse del todo: en
  un celular se ven los 574 del medio (de 353 a 927), así que lo
  importante de cada dibujo vive ahí.
*/
export type Lugar =
  | "balneario"
  | "mar"
  | "rambla"
  | "centro"
  | "puerto"
  | "faro";

const ALTO = 200;
const TELAS = ["#2b86ab", "#ff8a66", "#1d7b4a", "#f2b632"];

function Carpa({ x, suelo, tela }: { x: number; suelo: number; tela: string }) {
  const franjas = [0, 1, 2, 3, 4, 5];
  const color = (i: number) => (i % 2 === 0 ? tela : "#fff");

  return (
    <g transform={`translate(${x} ${suelo})`}>
      <g
        className={styles.carpa}
        style={{ animationDelay: `${-((x / 118) % 5) * 0.7}s` }}
      >
        {franjas.map((i) => (
          <path key={i} d={`M${i * 16}-48h16v48h-16z`} fill={color(i)} />
        ))}
        <path d="M34-52h28v52h-28z" fill="#102a43" opacity="0.82" />
        {franjas.map((i) => {
          const abajo = -5 + i * 17.7;
          const arriba = 19 + i * 9.7;

          return (
            <path
              key={i}
              d={`M${arriba}-82h9.7L${abajo + 17.7}-48q-8.9 9-17.7 0z`}
              fill={color(i)}
            />
          );
        })}
        <path d="M48-82v-14" stroke="#102a43" strokeWidth="1.8" />
        <path d="M48-96l14 4.5l-14 4.5z" fill="#ff8a66" />
      </g>
    </g>
  );
}

/* La ciudad de fondo, repetida a los costados para pantallas anchas. */
function CiudadLejana({ suelo }: { suelo: number }) {
  return [-1288, 0, 1288].map((x) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <Edificios suelo={suelo} lista={FONDO_COMPU} />
    </g>
  ));
}

function Mar({ desde }: { desde: number }) {
  return (
    <path
      d={`M-2000 ${desde}h5280v${ALTO - desde + 1}h-5280z`}
      fill="var(--mar)"
    />
  );
}

const EDIFICIOS_CENTRO: Edificio[] = [
  [40, 40, 66], [96, 34, 98], [214, 44, 58], [270, 34, 112], [330, 40, 82],
  [396, 30, 64], [498, 34, 70], [830, 36, 86], [874, 30, 112], [910, 40, 60],
  [1010, 40, 92], [1062, 32, 122], [1140, 44, 72], [1196, 36, 104],
];

const ESTRELLAS =
  "M60 20h0M150 52h0M262 26h0M352 60h0M430 18h0M508 44h0M590 14h0M664 36h0M742 16h0M902 24h0M980 56h0M1066 20h0M1160 48h0M1240 26h0";

function Contenido({ lugar }: { lugar: Lugar }) {
  switch (lugar) {
    case "balneario":
      return (
        <>
          <Mar desde={148} />
          <Olas desde={-1200} hasta={2480} alturas={[[162, 0.5]]} />
          <Lancha x={455} y={138} escala={0.9} />
          <Lancha x={800} y={142} escala={0.75} />
          <path
            d="M-2000 180h2000q320-10 640 0t640 0h2000v21h-5280z"
            fill="var(--color-arena)"
          />
          {Array.from({ length: 31 }, (_, i) => (
            <Carpa
              key={i}
              x={-1180 + i * 118}
              suelo={ALTO}
              tela={TELAS[i % TELAS.length]}
            />
          ))}
        </>
      );
    case "mar":
      return (
        <>
          <path
            d={`M420 40${GAVIOTA}M700 62${GAVIOTA}M980 34${GAVIOTA}`}
            fill="none"
            stroke="#17384f"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="var(--ver-gaviotas)"
          />
          <Mar desde={92} />
          <Olas
            desde={-1200}
            hasta={2480}
            alturas={[[112, 0.55], [146, 0.4], [180, 0.3]]}
          />
          <Lancha x={770} y={96} escala={1.7} />
          <Lancha x={180} y={88} escala={1.1} />
          <g transform="translate(470 140)" className={styles.pelota}>
            <circle r="30" fill="#fff" />
            <path
              d="M0-30a30 30 0 0 1 26 15l-26 15zM-26 15a30 30 0 0 1 0-30l26 15zM26 15a30 30 0 0 1-26 15v-30z"
              fill="#d2533b"
            />
          </g>
        </>
      );
    case "rambla":
    case "centro":
      return (
        <>
          <Estrellas puntos={ESTRELLAS} />
          {lugar === "rambla" ? (
            <path
              d={`M818 14${LUNA}`}
              fill="#fdf3d3"
              opacity="var(--ver-luna)"
            />
          ) : null}
          <CiudadLejana suelo={150} />
          <Edificios
            suelo={150}
            ventanas={`lugar-${lugar}-ventanas`}
            lista={EDIFICIOS_CENTRO}
          />
          <TorreTanque x={462} y={150} escala={1.12} />
          <CasinoYProvincial x={566} y={150} escala={1.6} />
          <path d="M-2000 150h5280v24h-5280z" fill="var(--arena)" />
          <path
            d="M-2000 164h2000q320 10 640 2t640 0h2000v37h-5280z"
            fill="var(--mar)"
          />
          <Olas desde={-1200} hasta={2480} alturas={[[184, 0.4]]} />
        </>
      );
    case "puerto":
      return (
        <>
          <path
            d={`M520 30${GAVIOTA}M610 56${GAVIOTA}M900 40${GAVIOTA}`}
            fill="none"
            stroke="#17384f"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="var(--ver-gaviotas)"
          />
          <CiudadLejana suelo={128} />
          <Mar desde={128} />
          <path
            d="M690 160l22-20l30 6l26-11l34 8l32-6l36 10l30-5l34 16v16h-244z"
            fill="var(--roca)"
          />
          <Lobo x={742} y={146} escala={1.5} />
          <Lobo x={890} y={146} escala={1.2} espejo />
          <Olas desde={-1200} hasta={2480} alturas={[[178, 0.45]]} />
          <Lancha x={400} y={150} escala={1.7} />
          <Lancha x={548} y={134} escala={1.2} />
          <Lancha x={150} y={142} escala={1.4} />
        </>
      );
    case "faro":
      return (
        <>
          <circle
            cx={520}
            cy={140}
            r={44}
            fill="#fff1c9"
            opacity="var(--ver-sol)"
          />
          <Faro x={850} y={162} escala={1.7} />
          <Mar desde={160} />
          <Olas desde={-1200} hasta={2480} alturas={[[178, 0.4]]} />
          <Lancha x={400} y={156} escala={1.1} />
        </>
      );
  }
}

export function DibujoLugar({ lugar }: { lugar: Lugar }) {
  return (
    <div className="relative left-1/2 w-[870px] -translate-x-1/2 sm:w-[1280px]">
      <svg
        viewBox={`0 0 1280 ${ALTO}`}
        className={escena.dibujo}
        aria-hidden="true"
      >
        <Definiciones id={`lugar-${lugar}`} desde={0} hasta={ALTO * 0.8} />
        <rect
          x={-2000}
          y={-1}
          width={5280}
          height={ALTO + 1}
          fill={`url(#lugar-${lugar}-cielo)`}
        />
        <Contenido lugar={lugar} />
      </svg>
    </div>
  );
}
