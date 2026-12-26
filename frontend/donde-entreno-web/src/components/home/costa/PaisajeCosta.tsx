import styles from "./costa.module.css";

/*
  La costa de Mar del Plata vista desde el mar: el faro al sur (a la
  izquierda), las lanchas del puerto, la Torre Tanque, el Casino y el
  Provincial, y los lobos marinos.

  Es SVG a mano y no una imagen: pesa poco, no pide nada a la red y sus
  colores cambian con la hora desde costa.module.css.

  Hay dos composiciones porque a 390px la de computadora quedaría
  ilegible. Son decorativas: el contenido real son los pines.
*/

type Punto = { x: number; y: number; escala?: number };

const mover = ({ x, y, escala = 1 }: Punto) =>
  `translate(${x} ${y}) scale(${escala})`;

export function Faro(punto: Punto) {
  return (
    <g transform={mover(punto)}>
      <path d="M-46 0q46-30 104 0z" fill="var(--ciudad-lejos)" />
      <path d="M-7-14l3-66h8l3 66z" fill="#fff" />
      <path
        d="M-6.2-30h12.4l.7 14h-13.8zM-4.9-58h9.8l.7 14h-11.2z"
        fill="#d2533b"
      />
      <path
        d="M-6-82h12v-3h-12zM-4-94h8v9h-8zM-5-94l5-7l5 7z"
        fill="var(--ciudad)"
      />
      <circle cy={-89} r={3} fill="#ffe08a" />
      <path d="M0-89l-120-26v40z" fill="#ffe08a" opacity="var(--ver-haz)" />
    </g>
  );
}

export function TorreTanque(punto: Punto) {
  return (
    <g transform={mover(punto)}>
      <path
        d="M-10 0v-74h20v74zM-15-74v-20h30v20zM-15-98h6v4h-6zM-4-98h8v4h-8zM9-98h6v4h-6zM8-94v-16l5-13l5 13v16z"
        fill="var(--torre)"
      />
      <path
        d="M-2-64h4v9h-4zM-2-44h4v9h-4zM-10-88h4v7h-4zM-2-88h4v7h-4zM6-88h4v7h-4z"
        fill="var(--ventana)"
      />
    </g>
  );
}

/* Los dos edificios gemelos de la rambla. */
export function CasinoYProvincial(punto: Punto) {
  return (
    <g transform={mover(punto)}>
      {[0, 78].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 0v-34h64v34z" fill="var(--ladrillo)" />
          <path d="M-3-34l9-17h52l9 17zM27-51v-9h10v9z" fill="var(--techo)" />
          <path
            d={[0, 1, 2, 3, 4, 5, 6]
              .map((i) => `M${5 + i * 9}-28h4v8h-4zm0 14h4v14h-4z`)
              .join("")}
            fill="var(--ventana)"
          />
        </g>
      ))}
      <path d="M64-8h14v8h-14z" fill="var(--ladrillo)" />
    </g>
  );
}

export function Lancha(punto: Punto) {
  return (
    <g transform={mover(punto)}>
      <path d="M0 0h44l-7 13h-30z" fill="#f2b632" />
      <path d="M2 3h40l-1.4 3h-37z" fill="#d2533b" />
      <path d="M20-13h13v13h-13z" fill="#fff" />
      <path d="M23-10h7v5h-7zM10-24h2v24h-2z" fill="#17384f" />
      <path d="M12-23l9 21h-9z" fill="none" stroke="#17384f" />
    </g>
  );
}

export function Lobo({ espejo = false, ...punto }: Punto & { espejo?: boolean }) {
  return (
    <g transform={`${mover(punto)}${espejo ? " scale(-1 1)" : ""}`}>
      <path
        d="M-2 0q3-12 14-14q5-14 13-15q8 0 9 5l-5 3q-2 8 0 13q8 2 14 8z"
        fill="var(--lobo)"
      />
      <circle cx={27} cy={-25} r={1} fill="#fff" />
    </g>
  );
}

/* Cada edificio es [x, ancho, alto]. Las ventanas salen de un patrón. */
export type Edificio = [x: number, ancho: number, alto: number];

export function Edificios({
  lista,
  suelo,
  ventanas,
}: {
  lista: Edificio[];
  suelo: number;
  ventanas?: string;
}) {
  const contorno = lista
    .map(([x, ancho, alto]) => `M${x} ${suelo}v${-alto}h${ancho}v${alto}z`)
    .join("");
  const interior = lista
    .map(
      ([x, ancho, alto]) =>
        `M${x + 3} ${suelo - 4}v${10 - alto}h${ancho - 6}v${alto - 10}z`
    )
    .join("");

  return (
    <>
      <path
        d={contorno}
        fill={ventanas ? "var(--ciudad)" : "var(--ciudad-lejos)"}
      />
      {ventanas ? <path d={interior} fill={`url(#${ventanas})`} /> : null}
    </>
  );
}

export function Definiciones({
  id,
  desde,
  hasta,
}: {
  id: string;
  desde: number;
  hasta: number;
}) {
  return (
    <defs>
      <linearGradient
        id={`${id}-cielo`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        x2="0"
        y1={desde}
        y2={hasta}
      >
        <stop offset="0" stopColor="var(--cielo-alto)" />
        <stop offset="1" stopColor="var(--cielo-bajo)" />
      </linearGradient>
      <pattern
        id={`${id}-ventanas`}
        width="24"
        height="33"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M3 4h3v4h-3zM11 4h3v4h-3zM3 15h3v4h-3zM19 15h3v4h-3zM11 26h3v4h-3zM19 26h3v4h-3z"
          fill="var(--ventana)"
        />
      </pattern>
    </defs>
  );
}

export const GAVIOTA = "q6-6 10 0q5-6 10 0";
export const LUNA = "a21 21 0 1 0 15 33a16.5 16.5 0 0 1-15-33z";

/* Posiciones fijas: un azar distinto en servidor y navegador rompería la hidratación. */
export function Estrellas({ puntos }: { puntos: string }) {
  return (
    <path
      d={puntos}
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="var(--ver-estrellas)"
    />
  );
}

const ESTRELLAS_CELULAR =
  "M14 118h0M37 142h0M66 121h0M88 168h0M117 131h0M149 112h0M171 154h0M205 124h0M229 171h0M262 116h0M291 149h0M318 128h0M347 163h0M371 119h0M20 190h0M196 192h0M378 196h0";

const ESTRELLAS_COMPU =
  "M40 176h0M96 214h0M158 188h0M224 236h0M287 172h0M341 208h0M402 184h0M463 229h0M528 178h0M596 206h0M655 182h0M719 224h0M905 190h0M968 214h0M1031 176h0M1092 232h0M1150 196h0M1204 220h0M1251 180h0";

export function Olas({
  desde,
  hasta,
  alturas,
}: {
  desde: number;
  hasta: number;
  alturas: [y: number, opacidad: number][];
}) {
  const crestas = "q12-6 24 0t24 0".repeat(Math.ceil((hasta - desde) / 48));

  return alturas.map(([y, opacidad]) => (
    <path
      key={y}
      className={styles.ola}
      d={`M${desde} ${y}${crestas}`}
      fill="none"
      stroke="#fff"
      strokeWidth="1.6"
      opacity={opacidad}
    />
  ));
}

export function PaisajeCelular() {
  const suelo = 322;

  return (
    <svg viewBox="0 100 390 330" className={styles.dibujo} aria-hidden="true">
      <Definiciones id="costa-celular" desde={100} hasta={suelo} />
      <rect y={99} width={390} height={332} fill="url(#costa-celular-cielo)" />
      <Estrellas puntos={ESTRELLAS_CELULAR} />
      <circle cx={238} cy={232} r={30} fill="#fff1c9" opacity="var(--ver-sol)" />
      <path d={`M236 118${LUNA}`} fill="#fdf3d3" opacity="var(--ver-luna)" />
      <path
        d={`M286 132${GAVIOTA}M44 176${GAVIOTA}`}
        fill="none"
        stroke="#17384f"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="var(--ver-gaviotas)"
      />

      <Edificios
        suelo={suelo}
        lista={[
          [100, 20, 34], [122, 20, 50], [144, 20, 42], [168, 20, 60],
          [192, 20, 48], [214, 20, 70], [238, 20, 96], [262, 20, 84],
          [286, 20, 104], [310, 20, 72], [332, 20, 56], [354, 20, 64],
          [374, 20, 44],
        ]}
      />
      <Faro x={30} y={suelo} />
      <TorreTanque x={172} y={suelo} />
      <Edificios
        suelo={suelo}
        ventanas="costa-celular-ventanas"
        lista={[
          [112, 20, 34], [134, 16, 52], [194, 22, 46], [296, 17, 92],
          [315, 20, 58], [337, 18, 74], [357, 24, 44],
        ]}
      />
      <CasinoYProvincial x={214} y={suelo} escala={0.56} />

      <path d="M0 322h390v18q-90 10-190 4t-200 6z" fill="var(--arena)" />
      <path d="M0 334q100 8 200 2t190 0v95h-390z" fill="var(--mar)" />
      <path
        d="M282 342l10-9l12 3l11-5l13 5l12-3l50 4v14h-108z"
        fill="var(--roca)"
      />
      <Lobo x={306} y={335} escala={0.62} />
      <Lobo x={352} y={336} escala={0.5} espejo />
      <Olas desde={-60} hasta={470} alturas={[[356, 0.5], [416, 0.28]]} />
      <Lancha x={58} y={338} escala={0.72} />
    </svg>
  );
}

/* 28 edificios cada 46px: el módulo mide 1288 y se repite a los costados. */
export const FONDO_COMPU: Edificio[] = Array.from({ length: 28 }, (_, indice) => [
  indice * 46,
  43,
  [44, 62, 50, 78, 58, 92, 70, 54, 104, 80, 120, 96, 66, 88][indice % 14],
]);

export function PaisajeCompu() {
  const suelo = 398;

  return (
    <svg viewBox="0 150 1280 390" className={styles.dibujo} aria-hidden="true">
      <Definiciones id="costa-compu" desde={150} hasta={suelo} />
      {/* Cielo, arena y mar siguen de largo: en pantallas anchas no hay borde. */}
      <rect
        x={-2000}
        y={149}
        width={5280}
        height={392}
        fill="url(#costa-compu-cielo)"
      />
      <Estrellas puntos={ESTRELLAS_COMPU} />
      <circle cx={800} cy={262} r={48} fill="#fff1c9" opacity="var(--ver-sol)" />
      <path
        d={`M812 176${LUNA}`}
        fill="#fdf3d3"
        opacity="var(--ver-luna)"
      />
      <path
        d={`M794 196${GAVIOTA}M896 168${GAVIOTA}M166 226${GAVIOTA}`}
        fill="none"
        stroke="#17384f"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="var(--ver-gaviotas)"
      />

      {[-1288, 0, 1288].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Edificios suelo={suelo} lista={FONDO_COMPU} />
        </g>
      ))}
      <Faro x={110} y={suelo} escala={1.45} />
      <TorreTanque x={560} y={suelo} escala={1.5} />
      <Edificios
        suelo={suelo}
        ventanas="costa-compu-ventanas"
        lista={[
          [300, 40, 40], [344, 30, 58], [420, 44, 66], [468, 34, 48],
          [604, 46, 72], [654, 30, 96], [690, 40, 118], [916, 38, 150],
          [958, 30, 104], [992, 46, 128], [1044, 36, 76], [1086, 44, 98],
          [1134, 32, 64], [1172, 48, 84], [1226, 40, 56],
        ]}
      />
      <CasinoYProvincial x={738} y={suelo} escala={1.18} />

      <path
        d="M-2000 398h5280v26h-2000q-300 14-640 5t-640 9h-2000z"
        fill="var(--arena)"
      />
      <path
        d="M-2000 416h2000q320 14 640 4t640 2h2000v119h-5280z"
        fill="var(--mar)"
      />
      <path
        d="M930 436l22-17l26 5l24-10l30 8l26-6l34 9l26-4l30 15v14h-218z"
        fill="var(--roca)"
      />
      <Lobo x={975} y={420} escala={1.05} />
      <Lobo x={1090} y={419} escala={0.9} espejo />
      <Olas
        desde={-1200}
        hasta={2480}
        alturas={[[450, 0.5], [480, 0.3], [514, 0.3]]}
      />
      <Lancha x={196} y={430} escala={1.3} />
      <Lancha x={318} y={456} escala={1.05} />
    </svg>
  );
}
