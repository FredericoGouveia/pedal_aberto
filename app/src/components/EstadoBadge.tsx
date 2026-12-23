import type { ReactElement } from "react";
import { rotuloEstado, type EstadoPedido } from "@/lib/dominio/estado_pedido";

interface PropsEstadoBadge {
  estado: EstadoPedido;
}

const CLASSE_BASE =
  "inline-flex items-center whitespace-nowrap rounded-pilula px-2.5 py-1.5 text-xs font-bold leading-none tracking-[0.01em]";

const CLASSE_POR_ESTADO: Record<EstadoPedido, string> = {
  RECEBIDO: "bg-estado-recebido-fundo text-estado-recebido-texto",
  EM_REPARACAO: "bg-estado-reparacao-fundo text-estado-reparacao-texto",
  PRONTO_PARA_ENTREGA: "bg-estado-pronto-fundo text-estado-pronto-texto",
  ENTREGUE: "bg-estado-entregue-fundo text-estado-entregue-texto",
  CANCELADO: "bg-estado-cancelado-fundo text-estado-cancelado-texto",
};

export default function EstadoBadge({ estado }: PropsEstadoBadge): ReactElement {
  return <span className={`${CLASSE_BASE} ${CLASSE_POR_ESTADO[estado]}`}>{rotuloEstado(estado)}</span>;
}
