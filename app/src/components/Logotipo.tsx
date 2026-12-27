import type { ReactElement } from "react";

interface PropsLogotipo {
  variante?: "escuro" | "claro";
}

/**
 * Marca Pedal Aberto: emblema circular em asfalto com bicicleta em papel,
 * roda dianteira e prato em laranja-sinal, seguido do nome em Archivo.
 */
export default function Logotipo({ variante = "escuro" }: PropsLogotipo): ReactElement {
  const claro = variante === "claro";

  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="11" fill="#1b262c" />
        <rect x="1" y="1" width="38" height="38" rx="11" fill="none" stroke={claro ? "#f4eee2" : "#1b262c"} strokeOpacity={claro ? "0.28" : "0"} strokeWidth="1.5" />
        {/* rodas */}
        <circle cx="12.2" cy="25.4" r="5.1" fill="none" stroke="#f4eee2" strokeWidth="2.3" />
        <circle cx="28.4" cy="25.4" r="5.1" fill="none" stroke="#e4572e" strokeWidth="2.5" />
        {/* quadro */}
        <path
          d="M12.2 25.4 L19.6 25.4 L16.2 17.6 L24.9 17.3 L19.6 25.4 M16.2 17.6 L12.2 25.4 M24.9 17.3 L28.4 25.4"
          fill="none"
          stroke="#f4eee2"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* selim e guiador */}
        <path d="M15.4 15.3 H18.6" stroke="#f4eee2" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M24.9 17.3 V14.8 M25 14.8 H27.6 Q29.2 14.8 29.2 16.3 Q29.2 17.5 28 17.6" fill="none" stroke="#f4eee2" strokeWidth="2" strokeLinecap="round" />
        {/* prato */}
        <circle cx="19.6" cy="25.4" r="2.1" fill="#1b262c" stroke="#e4572e" strokeWidth="1.7" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[17px] font-extrabold uppercase leading-none tracking-[-0.01em] ${
            claro ? "text-papel" : "text-asfalto"
          }`}
        >
          Pedal Aberto
        </span>
        <span
          className={`mt-1 hidden text-[9px] font-semibold uppercase leading-none tracking-[0.2em] sm:block ${
            claro ? "text-papel/60" : "text-tertiary"
          }`}
        >
          Oficina comunitária de bicicletas
        </span>
      </span>
    </span>
  );
}
