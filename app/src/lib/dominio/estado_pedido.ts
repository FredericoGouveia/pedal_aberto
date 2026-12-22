export const ESTADOS_PEDIDO = [
  "RECEBIDO",
  "EM_REPARACAO",
  "PRONTO_PARA_ENTREGA",
  "ENTREGUE",
  "CANCELADO",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

const ROTULOS_ESTADO: Record<EstadoPedido, string> = {
  RECEBIDO: "Recebido",
  EM_REPARACAO: "Em reparação",
  PRONTO_PARA_ENTREGA: "Pronto para entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

export function eEstadoPedido(valor: unknown): valor is EstadoPedido {
  return typeof valor === "string" && (ESTADOS_PEDIDO as readonly string[]).includes(valor);
}

export function rotuloEstado(estado: EstadoPedido): string {
  return ROTULOS_ESTADO[estado];
}

export function estadoEmAberto(estado: EstadoPedido): boolean {
  return estado !== "ENTREGUE" && estado !== "CANCELADO";
}
