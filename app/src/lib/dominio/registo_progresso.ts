import type { EstadoPedido } from "./estado_pedido";

export interface RegistoProgresso {
  idRegisto: string;
  pedidoCodigo: string;
  mecanicoId: string;
  dataHora: string;
  descricao: string;
  estado: EstadoPedido;
}
