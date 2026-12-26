import { rotuloEstado, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { ReactElement } from "react";

interface PropsEstadoBadge {
  estado: EstadoPedido;
}

const ESTILOS: Record<EstadoPedido, { caixa: string; ponto: string }> = {
  RECEBIDO: {
    caixa: "bg-neutral-100 text-neutral-800 ring-neutral-300",
    ponto: "bg-neutral-500",
  },
  EM_REPARACAO: {
    caixa: "bg-brand-50 text-brand-800 ring-brand-300",
    ponto: "bg-brand-500",
  },
  PRONTO_PARA_ENTREGA: {
    caixa: "bg-brand-600 text-white ring-brand-600",
    ponto: "bg-white",
  },
  ENTREGUE: {
    caixa: "bg-asfalto text-papel ring-asfalto",
    ponto: "bg-brand-400",
  },
  CANCELADO: {
    caixa: "bg-transparent text-neutral-500 ring-neutral-300",
    ponto: "bg-neutral-400",
  },
};

export default function EstadoBadge({ estado }: PropsEstadoBadge): ReactElement {
  const estilos = ESTILOS[estado];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${estilos.caixa}`}
    >
      <span className={`size-1.5 rounded-full ${estilos.ponto}`} aria-hidden="true" />
      {rotuloEstado(estado)}
    </span>
  );
}
