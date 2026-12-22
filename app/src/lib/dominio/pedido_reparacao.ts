import { ErroConflito } from "./erros";
import { estadoEmAberto, type EstadoPedido } from "./estado_pedido";
import type { RegistoProgresso } from "./registo_progresso";
import { textoObrigatorio } from "./texto";

export interface PedidoReparacao {
  codigo: string;
  bicicletaId: string;
  rececionistaId: string;
  mecanicoId: string | null;
  descricaoAvaria: string;
  estado: EstadoPedido;
  dataEntrada: string;
  dataInicioReparacao: string | null;
  dataConclusao: string | null;
  dataEntrega: string | null;
  dataCancelamento: string | null;
  // Previsto no modelo para a alteração 11; a reabertura fica fora do âmbito da aplicação entregue.
  dataReabertura: string | null;
}

export interface DadosNovoPedido {
  codigo: string;
  bicicletaId: string;
  rececionistaId: string;
  descricaoAvaria: string;
  dataEntrada: string;
}

export function criarPedidoReparacao(dados: DadosNovoPedido): PedidoReparacao {
  return {
    codigo: dados.codigo,
    bicicletaId: dados.bicicletaId,
    rececionistaId: dados.rececionistaId,
    mecanicoId: null,
    descricaoAvaria: textoObrigatorio(dados.descricaoAvaria, "A descrição da avaria não pode estar vazia."),
    estado: "RECEBIDO",
    dataEntrada: dados.dataEntrada,
    dataInicioReparacao: null,
    dataConclusao: null,
    dataEntrega: null,
    dataCancelamento: null,
    dataReabertura: null,
  };
}

export function estaEmAberto(pedido: PedidoReparacao): boolean {
  return estadoEmAberto(pedido.estado);
}

export function temMecanicoAtribuido(pedido: PedidoReparacao): boolean {
  return pedido.mecanicoId !== null;
}

export function podeAtribuirMecanico(pedido: PedidoReparacao): boolean {
  return estaEmAberto(pedido);
}

export function podeCancelar(pedido: PedidoReparacao): boolean {
  return pedido.estado === "RECEBIDO";
}

export function podeIniciarReparacao(pedido: PedidoReparacao): boolean {
  return pedido.estado === "RECEBIDO" && temMecanicoAtribuido(pedido);
}

export function podeAtualizarProgresso(pedido: PedidoReparacao): boolean {
  return pedido.estado === "EM_REPARACAO";
}

export function podeConcluirReparacao(pedido: PedidoReparacao): boolean {
  return pedido.estado === "EM_REPARACAO";
}

export function podeEntregar(pedido: PedidoReparacao): boolean {
  return pedido.estado === "PRONTO_PARA_ENTREGA";
}

function exigirMecanicoResponsavel(pedido: PedidoReparacao, mecanicoId: string, operacao: string): void {
  if (pedido.mecanicoId === null) {
    throw new ErroConflito(`O pedido tem de ter um mecânico atribuído para ${operacao}.`);
  }
  if (pedido.mecanicoId !== mecanicoId) {
    throw new ErroConflito("Só o mecânico atribuído ao pedido pode realizar esta operação.");
  }
}

export function atribuirMecanico(pedido: PedidoReparacao, mecanicoId: string): PedidoReparacao {
  if (!podeAtribuirMecanico(pedido)) {
    throw new ErroConflito("Só é possível atribuir um mecânico a um pedido em aberto.");
  }
  const idMecanico = textoObrigatorio(mecanicoId, "O mecânico indicado é obrigatório.");
  return { ...pedido, mecanicoId: idMecanico };
}

export function iniciarReparacao(pedido: PedidoReparacao, mecanicoId: string, data: string): PedidoReparacao {
  if (pedido.estado !== "RECEBIDO") {
    throw new ErroConflito("Só é possível iniciar a reparação de um pedido no estado Recebido.");
  }
  exigirMecanicoResponsavel(pedido, mecanicoId, "iniciar a reparação");
  return { ...pedido, estado: "EM_REPARACAO", dataInicioReparacao: data };
}

export function atualizarProgresso(
  pedido: PedidoReparacao,
  mecanicoId: string,
  descricao: string,
  dataHora: string,
  idRegisto: string,
): RegistoProgresso {
  if (pedido.estado !== "EM_REPARACAO") {
    throw new ErroConflito("Só é possível atualizar o progresso de um pedido em reparação.");
  }
  exigirMecanicoResponsavel(pedido, mecanicoId, "atualizar o progresso");
  const texto = textoObrigatorio(descricao, "A descrição do progresso não pode estar vazia.");
  return {
    idRegisto,
    pedidoCodigo: pedido.codigo,
    mecanicoId,
    dataHora,
    descricao: texto,
    estado: pedido.estado,
  };
}

export function concluirReparacao(pedido: PedidoReparacao, mecanicoId: string, data: string): PedidoReparacao {
  if (pedido.estado !== "EM_REPARACAO") {
    throw new ErroConflito("Só é possível concluir a reparação de um pedido em reparação.");
  }
  exigirMecanicoResponsavel(pedido, mecanicoId, "concluir a reparação");
  return { ...pedido, estado: "PRONTO_PARA_ENTREGA", dataConclusao: data };
}

export function confirmarEntrega(pedido: PedidoReparacao, data: string): PedidoReparacao {
  if (!podeEntregar(pedido)) {
    throw new ErroConflito("A entrega só é possível quando o pedido está pronto para entrega.");
  }
  return { ...pedido, estado: "ENTREGUE", dataEntrega: data };
}

export function cancelarPedido(pedido: PedidoReparacao, data: string): PedidoReparacao {
  if (!podeCancelar(pedido)) {
    throw new ErroConflito("Só é possível cancelar um pedido no estado Recebido, antes de iniciar a reparação.");
  }
  return { ...pedido, estado: "CANCELADO", dataCancelamento: data };
}
