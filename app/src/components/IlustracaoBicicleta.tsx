import type { ReactElement } from "react";

interface PropsIlustracaoBicicleta {
  className?: string;
}

/* Geometria da bicicleta (viewBox 520 x 320) */
const RODA_ATRAS = { x: 150, y: 204 };
const RODA_FRENTE = { x: 390, y: 204 };
const PRATO = { x: 254, y: 204 };
const SELIM_TOPO = { x: 212, y: 112 };
const DIRECAO_TOPO = { x: 348, y: 104 };
const DIRECAO_BASE = { x: 356, y: 134 };
const RAIO_RODA = 78;
const RAIO_ARO = 63;
const RAIO_HUB = 9;
const PERIODO_ESTRADA = 120;

function raios(centroX: number, centroY: number): ReactElement[] {
  return Array.from({ length: 12 }, (_, indice) => {
    const angulo = (Math.PI * 2 * indice) / 12;
    return (
      <line
        key={indice}
        x1={centroX + RAIO_HUB * Math.cos(angulo)}
        y1={centroY + RAIO_HUB * Math.sin(angulo)}
        x2={centroX + RAIO_ARO * Math.cos(angulo)}
        y2={centroY + RAIO_ARO * Math.sin(angulo)}
        stroke="#f4eee2"
        strokeOpacity="0.38"
        strokeWidth="1.4"
      />
    );
  });
}

/**
 * Ilustração da bicicleta usada no painel de destaque da página inicial.
 * Está sempre a pedalar: rodas e pedivela rodam, a estrada passa por baixo
 * e o quadro baloiça de leve — um loop infinito de marcha em frente.
 */
export default function IlustracaoBicicleta({ className }: PropsIlustracaoBicicleta): ReactElement {
  return (
    <svg
      viewBox="0 0 520 320"
      className={`overflow-hidden ${className ?? ""}`}
      role="img"
      aria-label="Ilustração animada de uma bicicleta a andar, com a roda dianteira e o prato em laranja"
    >
      {/* linhas de projeto ao fundo */}
      <circle cx="262" cy="186" r="148" fill="none" stroke="#f4eee2" strokeOpacity="0.1" strokeWidth="1.5" />
      <circle
        className="anim-projeto"
        cx="262"
        cy="186"
        r="112"
        fill="none"
        stroke="#f4eee2"
        strokeOpacity="0.07"
        strokeWidth="1.5"
        strokeDasharray="4 10"
      />

      {/* estrada: linha fixa + tracejado que passa para trás (bicicleta para a frente) */}
      <line x1="24" y1="284" x2="496" y2="284" stroke="#f4eee2" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round" />
      <g className="anim-estrada">
        <line
          x1={24 - PERIODO_ESTRADA}
          y1="284"
          x2={496 + PERIODO_ESTRADA}
          y2="284"
          stroke="#f4eee2"
          strokeOpacity="0.55"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="64 56"
        />
      </g>

      {/* bicicleta (baloiço leve da pedalada) */}
      <g className="anim-bicicleta">
        {/* rodas */}
        <g>
          <g className="anim-roda" style={{ transformOrigin: "150px 204px" }}>
            {raios(RODA_ATRAS.x, RODA_ATRAS.y)}
            <circle cx="150" cy="136" r="4.5" fill="#f4eee2" />
          </g>
          <g className="anim-roda" style={{ transformOrigin: "390px 204px" }}>
            {raios(RODA_FRENTE.x, RODA_FRENTE.y)}
            <circle cx="390" cy="136" r="4.5" fill="#f4eee2" />
          </g>
          <circle cx={RODA_ATRAS.x} cy={RODA_ATRAS.y} r={RAIO_RODA} fill="none" stroke="#f4eee2" strokeWidth="9" />
          <circle cx={RODA_ATRAS.x} cy={RODA_ATRAS.y} r={RAIO_ARO} fill="none" stroke="#f4eee2" strokeOpacity="0.3" strokeWidth="2" />
          <circle cx={RODA_FRENTE.x} cy={RODA_FRENTE.y} r={RAIO_RODA} fill="none" stroke="#e4572e" strokeWidth="9" />
          <circle cx={RODA_FRENTE.x} cy={RODA_FRENTE.y} r={RAIO_ARO} fill="none" stroke="#f4eee2" strokeOpacity="0.3" strokeWidth="2" />
          <circle cx={RODA_ATRAS.x} cy={RODA_ATRAS.y} r={RAIO_HUB} fill="#f4eee2" />
          <circle cx={RODA_FRENTE.x} cy={RODA_FRENTE.y} r={RAIO_HUB} fill="#f4eee2" />
        </g>

        {/* quadro: triângulo traseiro, tubo superior e tubo diagonal */}
        <g fill="none" stroke="#f4eee2" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${RODA_ATRAS.x} ${RODA_ATRAS.y} L${PRATO.x} ${PRATO.y}`} />
          <path d={`M${PRATO.x} ${PRATO.y} L${SELIM_TOPO.x} ${SELIM_TOPO.y}`} />
          <path d={`M${SELIM_TOPO.x} ${SELIM_TOPO.y} L${RODA_ATRAS.x} ${RODA_ATRAS.y}`} />
          <path d={`M${SELIM_TOPO.x} ${SELIM_TOPO.y} L${DIRECAO_TOPO.x} ${DIRECAO_TOPO.y}`} />
          <path d={`M${DIRECAO_TOPO.x} ${DIRECAO_TOPO.y} L${DIRECAO_BASE.x} ${DIRECAO_BASE.y}`} />
          <path d={`M${DIRECAO_BASE.x} ${DIRECAO_BASE.y} L${PRATO.x} ${PRATO.y}`} />
          <path d={`M${DIRECAO_BASE.x} ${DIRECAO_BASE.y} C368 160 378 176 ${RODA_FRENTE.x} ${RODA_FRENTE.y}`} />
        </g>

        {/* espigão e selim */}
        <path d={`M${SELIM_TOPO.x} ${SELIM_TOPO.y} L206 98`} stroke="#f4eee2" strokeWidth="9" strokeLinecap="round" />
        <path d="M186 100 C196 90 224 90 238 100 C228 108 198 108 186 100 Z" fill="#f4eee2" />

        {/* avanço e guiador de estrada */}
        <g fill="none" stroke="#f4eee2" strokeWidth="9" strokeLinecap="round">
          <path d={`M${DIRECAO_TOPO.x} ${DIRECAO_TOPO.y} L352 86`} />
          <path d="M352 86 H386 C404 86 406 108 392 113" />
        </g>

        {/* corrente a andar */}
        <g
          className="anim-corrente"
          fill="none"
          stroke="#f4eee2"
          strokeOpacity="0.5"
          strokeWidth="2.4"
          strokeDasharray="6 6"
        >
          <path d={`M${PRATO.x - 24} ${PRATO.y - 10} L${RODA_ATRAS.x + 9} ${RODA_ATRAS.y - 8}`} />
          <path d={`M${PRATO.x - 24} ${PRATO.y + 10} L${RODA_ATRAS.x + 9} ${RODA_ATRAS.y + 8}`} />
        </g>

        {/* prato e pedivela a rodar, com pedal que se mantém nivelado */}
        <circle cx={PRATO.x} cy={PRATO.y} r="25" fill="none" stroke="#e4572e" strokeWidth="8" />
        <circle cx={PRATO.x} cy={PRATO.y} r="8" fill="#e4572e" />
        <g className="anim-manivela" style={{ transformOrigin: "254px 204px" }}>
          <path d={`M${PRATO.x} ${PRATO.y} L${PRATO.x + 26} ${PRATO.y + 26}`} stroke="#f4eee2" strokeWidth="8" strokeLinecap="round" />
          <g className="anim-pedal" style={{ transformOrigin: "288px 236.5px" }}>
            <rect x={PRATO.x + 18} y={PRATO.y + 28} width="32" height="9" rx="3" fill="#f4eee2" />
          </g>
        </g>

        {/* detalhes de cena */}
        <circle cx="84" cy="78" r="5" fill="#e4572e" />
        <circle cx="462" cy="58" r="3.5" fill="#f4eee2" fillOpacity="0.5" />
      </g>
    </svg>
  );
}
