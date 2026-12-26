import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";

export type OrdemPedidos = "recentes" | "antigos";

export const ORDEM_PADRAO: OrdemPedidos = "recentes";

export function lerOrdemPedidos(valor: string | undefined): OrdemPedidos {
  return valor === "antigos" || valor === "recentes" ? valor : ORDEM_PADRAO;
}

/**
 * Ordena os pedidos pela data de entrada. Em caso de empate, o código decide:
 * mais recentes primeiro fica com o código maior à frente, mais antigos com o menor.
 */
export function ordenarPedidos(pedidos: PedidoDetalhado[], ordem: OrdemPedidos): PedidoDetalhado[] {
  const sentido = ordem === "recentes" ? -1 : 1;
  return [...pedidos].sort((a, b) => {
    if (a.dataEntrada !== b.dataEntrada) {
      return a.dataEntrada < b.dataEntrada ? -sentido : sentido;
    }
    if (a.codigo === b.codigo) {
      return 0;
    }
    return a.codigo < b.codigo ? -sentido : sentido;
  });
}
