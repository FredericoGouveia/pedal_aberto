import { describe, expect, it } from "vitest";
import {
  formatarCodigoPedido,
  proximoCodigoPedido,
  validarCodigoPedido,
} from "@/lib/dominio/codigo_pedido";
import { estadoEmAberto, rotuloEstado } from "@/lib/dominio/estado_pedido";
import { ErroConflito, ErroValidacao } from "@/lib/dominio/erros";
import { proximoIdentificador } from "@/lib/dominio/identificadores";
import {
  atribuirMecanico,
  atualizarProgresso,
  cancelarPedido,
  concluirReparacao,
  confirmarEntrega,
  criarPedidoReparacao,
  estaEmAberto,
  iniciarReparacao,
  type PedidoReparacao,
} from "@/lib/dominio/pedido_reparacao";

const DATA_ENTRADA = "2026-12-22T09:00:00.000Z";
const DATA_OPERACAO = "2026-12-22T10:00:00.000Z";

function criarPedidoBase(): PedidoReparacao {
  return criarPedidoReparacao({
    codigo: "PA-2026-0001",
    bicicletaId: "BI-0001",
    rececionistaId: "FU-0001",
    descricaoAvaria: "Travão traseiro sem resposta",
    dataEntrada: DATA_ENTRADA,
  });
}

function criarPedidoEmReparacao(): PedidoReparacao {
  return iniciarReparacao(
    atribuirMecanico(criarPedidoBase(), "FU-0002"),
    "FU-0002",
    "2026-12-22T09:30:00.000Z",
  );
}

describe("estados do pedido", () => {
  it("dá rótulos em português aos cinco estados", () => {
    expect(rotuloEstado("RECEBIDO")).toBe("Recebido");
    expect(rotuloEstado("EM_REPARACAO")).toBe("Em reparação");
    expect(rotuloEstado("PRONTO_PARA_ENTREGA")).toBe("Pronto para entrega");
    expect(rotuloEstado("ENTREGUE")).toBe("Entregue");
    expect(rotuloEstado("CANCELADO")).toBe("Cancelado");
  });

  it("considera em aberto tudo o que não está entregue nem cancelado", () => {
    expect(estadoEmAberto("RECEBIDO")).toBe(true);
    expect(estadoEmAberto("EM_REPARACAO")).toBe(true);
    expect(estadoEmAberto("PRONTO_PARA_ENTREGA")).toBe(true);
    expect(estadoEmAberto("ENTREGUE")).toBe(false);
    expect(estadoEmAberto("CANCELADO")).toBe(false);
  });
});

describe("código do pedido", () => {
  it("formata o código com o formato PA-AAAA-NNNN", () => {
    expect(formatarCodigoPedido(2026, 1)).toBe("PA-2026-0001");
    expect(formatarCodigoPedido(2026, 123)).toBe("PA-2026-0123");
    expect(validarCodigoPedido("PA-2026-0001")).toBe(true);
    expect(validarCodigoPedido("PA-2026-1")).toBe(false);
    expect(validarCodigoPedido("pa-2026-0001")).toBe(false);
    expect(validarCodigoPedido("PA-2026-00001")).toBe(false);
  });

  it("gera o primeiro código do ano e incrementa o último", () => {
    expect(proximoCodigoPedido(null, 2026)).toBe("PA-2026-0001");
    expect(proximoCodigoPedido("PA-2026-0007", 2026)).toBe("PA-2026-0008");
    expect(proximoCodigoPedido("PA-2025-0042", 2026)).toBe("PA-2026-0001");
  });

  it("recusa um número fora do intervalo", () => {
    expect(() => formatarCodigoPedido(2026, 0)).toThrow(ErroValidacao);
    expect(() => formatarCodigoPedido(2026, 10000)).toThrow(ErroValidacao);
  });
});

describe("identificadores sequenciais", () => {
  it("começa em 0001 e incrementa o último identificador", () => {
    expect(proximoIdentificador("CL", null)).toBe("CL-0001");
    expect(proximoIdentificador("CL", "CL-0009")).toBe("CL-0010");
    expect(proximoIdentificador("BI", "BI-0099")).toBe("BI-0100");
  });
});

describe("criação e transições do pedido", () => {
  it("cria o pedido no estado Recebido sem datas de reparação", () => {
    const pedido = criarPedidoBase();
    expect(pedido.estado).toBe("RECEBIDO");
    expect(pedido.mecanicoId).toBeNull();
    expect(pedido.dataEntrada).toBe(DATA_ENTRADA);
    expect(pedido.dataInicioReparacao).toBeNull();
    expect(pedido.dataConclusao).toBeNull();
    expect(pedido.dataEntrega).toBeNull();
    expect(pedido.dataCancelamento).toBeNull();
    expect(estaEmAberto(pedido)).toBe(true);
  });

  it("recusa uma descrição de avaria vazia", () => {
    expect(() =>
      criarPedidoReparacao({
        codigo: "PA-2026-0001",
        bicicletaId: "BI-0001",
        rececionistaId: "FU-0001",
        descricaoAvaria: "   ",
        dataEntrada: DATA_ENTRADA,
      }),
    ).toThrow(ErroValidacao);
  });

  it("atribui um mecânico a um pedido em aberto", () => {
    const pedido = atribuirMecanico(criarPedidoBase(), "FU-0002");
    expect(pedido.mecanicoId).toBe("FU-0002");
    expect(pedido.estado).toBe("RECEBIDO");
  });

  it("recusa atribuir um mecânico a um pedido fechado", () => {
    const entregue = confirmarEntrega(
      concluirReparacao(criarPedidoEmReparacao(), "FU-0002", DATA_OPERACAO),
      DATA_OPERACAO,
    );
    expect(() => atribuirMecanico(entregue, "FU-0002")).toThrow(ErroConflito);
  });

  it("inicia a reparação e regista a data de início", () => {
    const pedido = iniciarReparacao(
      atribuirMecanico(criarPedidoBase(), "FU-0002"),
      "FU-0002",
      DATA_OPERACAO,
    );
    expect(pedido.estado).toBe("EM_REPARACAO");
    expect(pedido.dataInicioReparacao).toBe(DATA_OPERACAO);
  });

  it("recusa iniciar sem mecânico atribuído ou com outro mecânico", () => {
    expect(() => iniciarReparacao(criarPedidoBase(), "FU-0002", DATA_OPERACAO)).toThrow(ErroConflito);
    const atribuido = atribuirMecanico(criarPedidoBase(), "FU-0002");
    expect(() => iniciarReparacao(atribuido, "FU-0003", DATA_OPERACAO)).toThrow(ErroConflito);
  });

  it("recusa iniciar um pedido que não está Recebido", () => {
    const emReparacao = criarPedidoEmReparacao();
    expect(() => iniciarReparacao(emReparacao, "FU-0002", DATA_OPERACAO)).toThrow(ErroConflito);
  });

  it("atualiza o progresso sem mudar o estado do pedido", () => {
    const pedido = criarPedidoEmReparacao();
    const registo = atualizarProgresso(
      pedido,
      "FU-0002",
      "Substituída a câmara de ar.",
      DATA_OPERACAO,
      "registo-1",
    );
    expect(registo.pedidoCodigo).toBe(pedido.codigo);
    expect(registo.mecanicoId).toBe("FU-0002");
    expect(registo.descricao).toBe("Substituída a câmara de ar.");
    expect(registo.dataHora).toBe(DATA_OPERACAO);
    expect(registo.estado).toBe("EM_REPARACAO");
    expect(pedido.estado).toBe("EM_REPARACAO");
  });

  it("recusa progresso vazio, fora de reparação ou de outro mecânico", () => {
    const pedido = criarPedidoEmReparacao();
    expect(() =>
      atualizarProgresso(pedido, "FU-0002", "   ", DATA_OPERACAO, "registo-1"),
    ).toThrow(ErroValidacao);
    expect(() =>
      atualizarProgresso(pedido, "FU-0003", "Texto válido", DATA_OPERACAO, "registo-1"),
    ).toThrow(ErroConflito);
    expect(() =>
      atualizarProgresso(criarPedidoBase(), "FU-0002", "Texto válido", DATA_OPERACAO, "registo-1"),
    ).toThrow(ErroConflito);
  });

  it("conclui a reparação e regista a data de conclusão", () => {
    const pedido = concluirReparacao(criarPedidoEmReparacao(), "FU-0002", DATA_OPERACAO);
    expect(pedido.estado).toBe("PRONTO_PARA_ENTREGA");
    expect(pedido.dataConclusao).toBe(DATA_OPERACAO);
  });

  it("recusa concluir fora de reparação ou com outro mecânico", () => {
    expect(() =>
      concluirReparacao(criarPedidoBase(), "FU-0002", DATA_OPERACAO),
    ).toThrow(ErroConflito);
    const pedido = criarPedidoEmReparacao();
    expect(() => concluirReparacao(pedido, "FU-0003", DATA_OPERACAO)).toThrow(ErroConflito);
  });

  it("entrega um pedido pronto para entrega e regista a data", () => {
    const pronto = concluirReparacao(criarPedidoEmReparacao(), "FU-0002", DATA_OPERACAO);
    const entregue = confirmarEntrega(pronto, DATA_OPERACAO);
    expect(entregue.estado).toBe("ENTREGUE");
    expect(entregue.dataEntrega).toBe(DATA_OPERACAO);
    expect(estaEmAberto(entregue)).toBe(false);
  });

  it("recusa entregar antes de estar pronto para entrega", () => {
    expect(() => confirmarEntrega(criarPedidoBase(), DATA_OPERACAO)).toThrow(ErroConflito);
    expect(() => confirmarEntrega(criarPedidoEmReparacao(), DATA_OPERACAO)).toThrow(ErroConflito);
  });

  it("cancela um pedido Recebido e regista a data de cancelamento", () => {
    const cancelado = cancelarPedido(criarPedidoBase(), DATA_OPERACAO);
    expect(cancelado.estado).toBe("CANCELADO");
    expect(cancelado.dataCancelamento).toBe(DATA_OPERACAO);
  });

  it("recusa cancelar depois de iniciar a reparação", () => {
    expect(() => cancelarPedido(criarPedidoEmReparacao(), DATA_OPERACAO)).toThrow(ErroConflito);
    const pronto = concluirReparacao(criarPedidoEmReparacao(), "FU-0002", DATA_OPERACAO);
    expect(() => cancelarPedido(pronto, DATA_OPERACAO)).toThrow(ErroConflito);
  });
});
