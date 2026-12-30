import { describe, expect, it } from "vitest";
import {
  formatarCodigoPedido,
  proximoCodigoPedido,
  validarCodigoPedido,
} from "@/lib/dominio/codigo_pedido";
import { ErroConflito, ErroValidacao } from "@/lib/dominio/erros";
import {
  ESTADOS_PEDIDO,
  eEstadoPedido,
  estadoEmAberto,
  rotuloEstado,
} from "@/lib/dominio/estado_pedido";
import { ePapelFuncionario } from "@/lib/dominio/funcionario";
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
  podeAtribuirMecanico,
  podeAtualizarProgresso,
  podeCancelar,
  podeConcluirReparacao,
  podeEntregar,
  podeIniciarReparacao,
  temMecanicoAtribuido,
  type PedidoReparacao,
} from "@/lib/dominio/pedido_reparacao";
import { textoObrigatorio, textoOpcional } from "@/lib/dominio/texto";

function criarPedidoBase(): PedidoReparacao {
  return criarPedidoReparacao({
    codigo: "PA-2026-0001",
    bicicletaId: "BI-0001",
    rececionistaId: "FU-0001",
    descricaoAvaria: "  Travão traseiro desafinado  ",
    dataEntrada: "2026-06-15T10:00:00.000Z",
  });
}

describe("texto", () => {
  it("remove espaços em texto obrigatório e rejeita vazio", () => {
    expect(textoObrigatorio("  Orbit  ", "Obrigatório")).toBe("Orbit");
    expect(() => textoObrigatorio("   ", "Obrigatório")).toThrow(ErroValidacao);
  });

  it("normaliza texto opcional para null quando ausente ou vazio", () => {
    expect(textoOpcional(null)).toBeNull();
    expect(textoOpcional(undefined)).toBeNull();
    expect(textoOpcional("   ")).toBeNull();
    expect(textoOpcional("  Cesto à frente  ")).toBe("Cesto à frente");
  });
});

describe("identificadores e códigos de pedido", () => {
  it("gera identificadores sequenciais", () => {
    expect(proximoIdentificador("CL", null)).toBe("CL-0001");
    expect(proximoIdentificador("CL", "CL-0001")).toBe("CL-0002");
    expect(proximoIdentificador("BI", "BI-0009")).toBe("BI-0010");
    expect(proximoIdentificador("CL", "CL-9999")).toBe("CL-10000");
    expect(proximoIdentificador("CL", "CL-abc")).toBe("CL-0001");
    expect(proximoIdentificador("CL", "CL-0000")).toBe("CL-0001");
  });

  it("valida e formata códigos de pedido", () => {
    expect(validarCodigoPedido("PA-2026-0001")).toBe(true);
    expect(validarCodigoPedido("PA-26-0001")).toBe(false);
    expect(validarCodigoPedido("PA-2026-001")).toBe(false);
    expect(validarCodigoPedido("XX-2026-0001")).toBe(false);

    expect(formatarCodigoPedido(2026, 1)).toBe("PA-2026-0001");
    expect(formatarCodigoPedido(2026, 9999)).toBe("PA-2026-9999");
    expect(() => formatarCodigoPedido(2026, 0)).toThrow(ErroValidacao);
    expect(() => formatarCodigoPedido(2026, 10000)).toThrow(ErroValidacao);
    expect(() => formatarCodigoPedido(2026, 1.5)).toThrow(ErroValidacao);
  });

  it("calcula o próximo código de pedido para o ano", () => {
    expect(proximoCodigoPedido(null, 2026)).toBe("PA-2026-0001");
    expect(proximoCodigoPedido("PA-2025-0042", 2026)).toBe("PA-2026-0001");
    expect(proximoCodigoPedido("PA-2026-0007", 2026)).toBe("PA-2026-0008");
    expect(proximoCodigoPedido("PA-2026-0000", 2026)).toBe("PA-2026-0001");
    expect(() => proximoCodigoPedido("PA-2026-9999", 2026)).toThrow();
    expect(() => proximoCodigoPedido("PA-2026-abc", 2026)).toThrow();
  });
});

describe("estados e papéis", () => {
  it("valida estados e devolve rótulos e estado em aberto", () => {
    for (const estado of ESTADOS_PEDIDO) {
      expect(eEstadoPedido(estado)).toBe(true);
      expect(rotuloEstado(estado).length).toBeGreaterThan(0);
    }
    expect(eEstadoPedido("DESCONHECIDO")).toBe(false);
    expect(eEstadoPedido(123)).toBe(false);

    expect(estadoEmAberto("RECEBIDO")).toBe(true);
    expect(estadoEmAberto("EM_REPARACAO")).toBe(true);
    expect(estadoEmAberto("PRONTO_PARA_ENTREGA")).toBe(true);
    expect(estadoEmAberto("ENTREGUE")).toBe(false);
    expect(estadoEmAberto("CANCELADO")).toBe(false);
  });

  it("valida papéis de funcionário", () => {
    expect(ePapelFuncionario("RECECIONISTA")).toBe(true);
    expect(ePapelFuncionario("MECANICO")).toBe(true);
    expect(ePapelFuncionario("ADMIN")).toBe(false);
    expect(ePapelFuncionario(null)).toBe(false);
  });
});

describe("regras de negócio de PedidoReparacao", () => {
  it("cria pedido no estado RECEBIDO com descrição aparada e sem datas finais", () => {
    const pedido = criarPedidoBase();

    expect(pedido.estado).toBe("RECEBIDO");
    expect(pedido.mecanicoId).toBeNull();
    expect(pedido.descricaoAvaria).toBe("Travão traseiro desafinado");
    expect(pedido.dataInicioReparacao).toBeNull();
    expect(pedido.dataConclusao).toBeNull();
    expect(pedido.dataEntrega).toBeNull();
    expect(pedido.dataCancelamento).toBeNull();
    expect(pedido.dataReabertura).toBeNull();
    expect(estaEmAberto(pedido)).toBe(true);
    expect(temMecanicoAtribuido(pedido)).toBe(false);
    expect(podeAtribuirMecanico(pedido)).toBe(true);
    expect(podeCancelar(pedido)).toBe(true);
    expect(podeIniciarReparacao(pedido)).toBe(false);
    expect(podeAtualizarProgresso(pedido)).toBe(false);
    expect(podeConcluirReparacao(pedido)).toBe(false);
    expect(podeEntregar(pedido)).toBe(false);
  });

  it("executa o ciclo completo sem mutar os objetos anteriores", () => {
    const recebido = criarPedidoBase();
    const atribuido = atribuirMecanico(recebido, "  FU-0002  ");
    expect(recebido.mecanicoId).toBeNull();
    expect(atribuido.mecanicoId).toBe("FU-0002");
    expect(podeIniciarReparacao(atribuido)).toBe(true);

    const emReparacao = iniciarReparacao(atribuido, "FU-0002", "2026-06-15T11:00:00.000Z");
    expect(emReparacao.estado).toBe("EM_REPARACAO");
    expect(emReparacao.dataInicioReparacao).toBe("2026-06-15T11:00:00.000Z");
    expect(podeCancelar(emReparacao)).toBe(false);
    expect(podeAtualizarProgresso(emReparacao)).toBe(true);
    expect(podeConcluirReparacao(emReparacao)).toBe(true);

    const registo = atualizarProgresso(
      emReparacao,
      "FU-0002",
      "  Cabo substituído  ",
      "2026-06-15T11:30:00.000Z",
      "reg-1",
    );
    expect(registo).toEqual({
      idRegisto: "reg-1",
      pedidoCodigo: "PA-2026-0001",
      mecanicoId: "FU-0002",
      dataHora: "2026-06-15T11:30:00.000Z",
      descricao: "Cabo substituído",
      estado: "EM_REPARACAO",
    });

    const pronto = concluirReparacao(emReparacao, "FU-0002", "2026-06-15T12:00:00.000Z");
    expect(pronto.estado).toBe("PRONTO_PARA_ENTREGA");
    expect(pronto.dataConclusao).toBe("2026-06-15T12:00:00.000Z");
    expect(podeEntregar(pronto)).toBe(true);

    const reatribuido = atribuirMecanico(pronto, "FU-0003");
    expect(reatribuido.mecanicoId).toBe("FU-0003");

    const entregue = confirmarEntrega(reatribuido, "2026-06-16T09:00:00.000Z");
    expect(entregue.estado).toBe("ENTREGUE");
    expect(entregue.dataEntrega).toBe("2026-06-16T09:00:00.000Z");
    expect(estaEmAberto(entregue)).toBe(false);
    expect(podeAtribuirMecanico(entregue)).toBe(false);
  });

  it("rejeita transições e atribuições inválidas", () => {
    const recebido = criarPedidoBase();

    expect(() => atribuirMecanico(recebido, "   ")).toThrow(ErroValidacao);
    expect(() => iniciarReparacao(recebido, "FU-0002", "2026-06-15T11:00:00.000Z")).toThrow(
      ErroConflito,
    );
    expect(() => concluirReparacao(recebido, "FU-0002", "2026-06-15T12:00:00.000Z")).toThrow(
      ErroConflito,
    );
    expect(() =>
      atualizarProgresso(recebido, "FU-0002", "Teste", "2026-06-15T11:30:00.000Z", "reg-1"),
    ).toThrow(ErroConflito);
    expect(() => confirmarEntrega(recebido, "2026-06-16T09:00:00.000Z")).toThrow(ErroConflito);

    const atribuido = atribuirMecanico(recebido, "FU-0002");
    expect(() => iniciarReparacao(atribuido, "FU-0003", "2026-06-15T11:00:00.000Z")).toThrow(
      ErroConflito,
    );

    const emReparacao = iniciarReparacao(atribuido, "FU-0002", "2026-06-15T11:00:00.000Z");
    expect(() =>
      atualizarProgresso(emReparacao, "FU-0003", "Teste", "2026-06-15T11:30:00.000Z", "reg-2"),
    ).toThrow(ErroConflito);
    expect(() =>
      atualizarProgresso(emReparacao, "FU-0002", "   ", "2026-06-15T11:30:00.000Z", "reg-3"),
    ).toThrow(ErroValidacao);
    expect(() => concluirReparacao(emReparacao, "FU-0003", "2026-06-15T12:00:00.000Z")).toThrow(
      ErroConflito,
    );
    expect(() => cancelarPedido(emReparacao, "2026-06-15T12:00:00.000Z")).toThrow(ErroConflito);

    const cancelado = cancelarPedido(atribuido, "2026-06-15T12:00:00.000Z");
    expect(cancelado.estado).toBe("CANCELADO");
    expect(() => atribuirMecanico(cancelado, "FU-0003")).toThrow(ErroConflito);
    expect(() => cancelarPedido(cancelado, "2026-06-15T12:05:00.000Z")).toThrow(ErroConflito);
  });
});