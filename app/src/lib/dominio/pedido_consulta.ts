import type { Bicicleta } from "./bicicleta";
import type { Cliente } from "./cliente";
import type { Mecanico } from "./funcionario";
import type { PedidoReparacao } from "./pedido_reparacao";
import type { RegistoProgresso } from "./registo_progresso";

export interface PedidoResumo extends PedidoReparacao {
  bicicleta: Bicicleta;
  cliente: Cliente;
  mecanico: Mecanico | null;
}

export interface PedidoDetalhado extends PedidoResumo {
  registosProgresso: RegistoProgresso[];
}
