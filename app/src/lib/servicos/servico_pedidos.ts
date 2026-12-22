import { randomUUID } from "node:crypto";
import { proximoCodigoPedido } from "@/lib/dominio/codigo_pedido";
import { ErroConflito, ErroNaoEncontrado, ErroValidacao } from "@/lib/dominio/erros";
import type { Mecanico } from "@/lib/dominio/funcionario";
import type { PedidoDetalhado, PedidoResumo } from "@/lib/dominio/pedido_consulta";
import {
  atribuirMecanico as aplicarAtribuicaoMecanico,
  atualizarProgresso as aplicarAtualizacaoProgresso,
  cancelarPedido as aplicarCancelamento,
  concluirReparacao as aplicarConclusaoReparacao,
  confirmarEntrega as aplicarConfirmacaoEntrega,
  criarPedidoReparacao,
  iniciarReparacao as aplicarInicioReparacao,
  type PedidoReparacao,
} from "@/lib/dominio/pedido_reparacao";
import type { RegistoProgresso } from "@/lib/dominio/registo_progresso";
import type { BaseDados } from "@/lib/persistencia/basedados";
import { eViolacaoDeUnicidade } from "@/lib/persistencia/erros_sqlite";
import { obterBicicleta } from "@/lib/persistencia/repositorio_bicicletas";
import { obterCliente } from "@/lib/persistencia/repositorio_clientes";
import { obterFuncionario } from "@/lib/persistencia/repositorio_funcionarios";
import {
  atualizarPedido,
  existePedidoEmAbertoParaBicicleta,
  inserirPedido,
  inserirRegistoProgresso,
  listarPedidosResumo as listarPedidosResumoRepositorio,
  listarRegistosProgresso,
  obterPedido,
  ultimoCodigoDoAno,
  type FiltrosPedidos,
} from "@/lib/persistencia/repositorio_pedidos";

export interface EntradaRegistoPedido {
  bicicletaId: string;
  rececionistaId: string;
  descricaoAvaria: string;
}

function carregarPedido(baseDados: BaseDados, codigo: string): PedidoReparacao {
  const pedido = obterPedido(baseDados, codigo);
  if (pedido === null) {
    throw new ErroNaoEncontrado("Pedido não encontrado.");
  }
  return pedido;
}

export function registarPedido(
  baseDados: BaseDados,
  entrada: EntradaRegistoPedido,
  agora: Date = new Date(),
): PedidoReparacao {
  const transacao = baseDados.transaction((): PedidoReparacao => {
    const bicicleta = obterBicicleta(baseDados, entrada.bicicletaId);
    if (bicicleta === null) {
      throw new ErroNaoEncontrado("Bicicleta não encontrada.");
    }

    const rececionista = obterFuncionario(baseDados, entrada.rececionistaId);
    if (rececionista === null) {
      throw new ErroNaoEncontrado("Rececionista não encontrado.");
    }
    if (rececionista.papel !== "RECECIONISTA") {
      throw new ErroValidacao("O funcionário indicado não é rececionista.");
    }

    if (existePedidoEmAbertoParaBicicleta(baseDados, bicicleta.idBicicleta)) {
      throw new ErroConflito("Esta bicicleta já tem um pedido em aberto.");
    }

    const ano = agora.getFullYear();
    const pedido = criarPedidoReparacao({
      codigo: proximoCodigoPedido(ultimoCodigoDoAno(baseDados, ano), ano),
      bicicletaId: bicicleta.idBicicleta,
      rececionistaId: rececionista.idFuncionario,
      descricaoAvaria: entrada.descricaoAvaria,
      dataEntrada: agora.toISOString(),
    });
    inserirPedido(baseDados, pedido);
    return pedido;
  });

  try {
    return transacao.immediate();
  } catch (erro) {
    if (eViolacaoDeUnicidade(erro)) {
      throw new ErroConflito("Esta bicicleta já tem um pedido em aberto.");
    }
    throw erro;
  }
}

export function atribuirMecanicoPedido(
  baseDados: BaseDados,
  codigo: string,
  mecanicoId: string,
): PedidoReparacao {
  const transacao = baseDados.transaction((): PedidoReparacao => {
    const pedido = carregarPedido(baseDados, codigo);
    const mecanico = obterFuncionario(baseDados, mecanicoId);
    if (mecanico === null) {
      throw new ErroNaoEncontrado("Mecânico não encontrado.");
    }
    if (mecanico.papel !== "MECANICO") {
      throw new ErroValidacao("O funcionário indicado não é mecânico.");
    }
    const atualizado = aplicarAtribuicaoMecanico(pedido, mecanico.idFuncionario);
    atualizarPedido(baseDados, atualizado);
    return atualizado;
  });
  return transacao.immediate();
}

export function iniciarReparacaoPedido(
  baseDados: BaseDados,
  codigo: string,
  mecanicoId: string,
  agora: Date = new Date(),
): PedidoReparacao {
  const transacao = baseDados.transaction((): PedidoReparacao => {
    const pedido = carregarPedido(baseDados, codigo);
    const atualizado = aplicarInicioReparacao(pedido, mecanicoId, agora.toISOString());
    atualizarPedido(baseDados, atualizado);
    return atualizado;
  });
  return transacao.immediate();
}

export function atualizarProgressoPedido(
  baseDados: BaseDados,
  codigo: string,
  mecanicoId: string,
  descricao: string,
  agora: Date = new Date(),
): RegistoProgresso {
  const transacao = baseDados.transaction((): RegistoProgresso => {
    const pedido = carregarPedido(baseDados, codigo);
    const registo = aplicarAtualizacaoProgresso(
      pedido,
      mecanicoId,
      descricao,
      agora.toISOString(),
      randomUUID(),
    );
    inserirRegistoProgresso(baseDados, registo);
    return registo;
  });
  return transacao.immediate();
}

export function concluirReparacaoPedido(
  baseDados: BaseDados,
  codigo: string,
  mecanicoId: string,
  agora: Date = new Date(),
): PedidoReparacao {
  const transacao = baseDados.transaction((): PedidoReparacao => {
    const pedido = carregarPedido(baseDados, codigo);
    const atualizado = aplicarConclusaoReparacao(pedido, mecanicoId, agora.toISOString());
    atualizarPedido(baseDados, atualizado);
    return atualizado;
  });
  return transacao.immediate();
}

export function entregarPedido(
  baseDados: BaseDados,
  codigo: string,
  agora: Date = new Date(),
): PedidoReparacao {
  const transacao = baseDados.transaction((): PedidoReparacao => {
    const pedido = carregarPedido(baseDados, codigo);
    const atualizado = aplicarConfirmacaoEntrega(pedido, agora.toISOString());
    atualizarPedido(baseDados, atualizado);
    return atualizado;
  });
  return transacao.immediate();
}

export function cancelarPedido(
  baseDados: BaseDados,
  codigo: string,
  agora: Date = new Date(),
): PedidoReparacao {
  const transacao = baseDados.transaction((): PedidoReparacao => {
    const pedido = carregarPedido(baseDados, codigo);
    const atualizado = aplicarCancelamento(pedido, agora.toISOString());
    atualizarPedido(baseDados, atualizado);
    return atualizado;
  });
  return transacao.immediate();
}

export function listarPedidosResumo(
  baseDados: BaseDados,
  filtros: FiltrosPedidos = {},
): PedidoResumo[] {
  return listarPedidosResumoRepositorio(baseDados, filtros);
}

export function consultarPedidoDetalhado(baseDados: BaseDados, codigo: string): PedidoDetalhado {
  const pedido = obterPedido(baseDados, codigo);
  if (pedido === null) {
    throw new ErroNaoEncontrado("Pedido não encontrado. Confirme o código indicado.");
  }

  const bicicleta = obterBicicleta(baseDados, pedido.bicicletaId);
  if (bicicleta === null) {
    throw new Error("A bicicleta do pedido não existe na base de dados.");
  }

  const cliente = obterCliente(baseDados, bicicleta.clienteId);
  if (cliente === null) {
    throw new Error("O cliente da bicicleta não existe na base de dados.");
  }

  let mecanico: Mecanico | null = null;
  if (pedido.mecanicoId !== null) {
    const funcionario = obterFuncionario(baseDados, pedido.mecanicoId);
    if (funcionario === null || funcionario.papel !== "MECANICO") {
      throw new Error("O mecânico associado ao pedido não existe ou não é mecânico.");
    }
    mecanico = funcionario;
  }

  const registosProgresso = listarRegistosProgresso(baseDados, pedido.codigo);
  return { ...pedido, bicicleta, cliente, mecanico, registosProgresso };
}
