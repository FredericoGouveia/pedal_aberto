import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Database from "better-sqlite3";
import type { PedidoReparacao } from "@/lib/dominio/pedido_reparacao";
import type { RegistoProgresso } from "@/lib/dominio/registo_progresso";
import type { BaseDados } from "@/lib/persistencia/basedados";
import {
  existePedidoEmAbertoParaBicicleta,
  inserirPedido,
  inserirRegistoProgresso,
  listarPedidosResumo,
  obterPedido,
  ultimoCodigoDoAno,
} from "@/lib/persistencia/repositorio_pedidos";
import {
  criarBaseDadosTeste,
  fecharBaseDadosTeste,
  ID_BICICLETA,
  ID_BICICLETA_2,
  ID_FUNCIONARIO_MECANICO,
  ID_FUNCIONARIO_RECECIONISTA,
  semearDadosMinimos,
} from "../ajuda/base_dados_teste";

function criarPedido(sobreposicoes: Partial<PedidoReparacao> = {}): PedidoReparacao {
  return {
    codigo: "PA-2026-0001",
    bicicletaId: ID_BICICLETA,
    rececionistaId: ID_FUNCIONARIO_RECECIONISTA,
    mecanicoId: null,
    descricaoAvaria: "Travão traseiro sem resposta",
    estado: "RECEBIDO",
    dataEntrada: "2026-12-22T09:00:00.000Z",
    dataInicioReparacao: null,
    dataConclusao: null,
    dataEntrega: null,
    dataCancelamento: null,
    dataReabertura: null,
    ...sobreposicoes,
  };
}

describe("esquema e integridade da base de dados", () => {
  let baseDados: BaseDados;

  beforeEach(() => {
    baseDados = criarBaseDadosTeste();
    semearDadosMinimos(baseDados);
  });

  afterEach(() => {
    fecharBaseDadosTeste(baseDados);
  });

  it("guarda e volta a ler um pedido sem perder campos", () => {
    const pedido = criarPedido({ mecanicoId: ID_FUNCIONARIO_MECANICO });
    inserirPedido(baseDados, pedido);
    expect(obterPedido(baseDados, pedido.codigo)).toEqual(pedido);
  });

  it("impede dois pedidos em aberto para a mesma bicicleta", () => {
    inserirPedido(baseDados, criarPedido({ codigo: "PA-2026-0001" }));
    expect(() => inserirPedido(baseDados, criarPedido({ codigo: "PA-2026-0002" }))).toThrow(
      Database.SqliteError,
    );
  });

  it("permite novo pedido depois de o anterior ser entregue ou cancelado", () => {
    inserirPedido(baseDados, criarPedido({ codigo: "PA-2026-0001", estado: "ENTREGUE" }));
    inserirPedido(baseDados, criarPedido({ codigo: "PA-2026-0002", estado: "CANCELADO" }));
    expect(() => inserirPedido(baseDados, criarPedido({ codigo: "PA-2026-0003" }))).not.toThrow();
    expect(existePedidoEmAbertoParaBicicleta(baseDados, ID_BICICLETA)).toBe(true);
  });

  it("recusa estado inválido e reparação sem mecânico", () => {
    expect(() =>
      inserirPedido(baseDados, criarPedido({ estado: "EM_REPARACAO" })),
    ).toThrow(Database.SqliteError);
    expect(() =>
      inserirPedido(baseDados, criarPedido({ estado: "PENDENTE" as PedidoReparacao["estado"] })),
    ).toThrow(Database.SqliteError);
  });

  it("recusa referências a bicicletas ou rececionistas inexistentes", () => {
    expect(() =>
      inserirPedido(baseDados, criarPedido({ bicicletaId: "BI-9999" })),
    ).toThrow(Database.SqliteError);
    expect(() =>
      inserirPedido(baseDados, criarPedido({ rececionistaId: "FU-9999" })),
    ).toThrow(Database.SqliteError);
  });

  it("torna os registos de progresso imutáveis", () => {
    inserirPedido(baseDados, criarPedido());
    const registo: RegistoProgresso = {
      idRegisto: "registo-1",
      pedidoCodigo: "PA-2026-0001",
      mecanicoId: ID_FUNCIONARIO_MECANICO,
      dataHora: "2026-12-22T10:00:00.000Z",
      descricao: "Substituída a câmara de ar.",
      estado: "RECEBIDO",
    };
    inserirRegistoProgresso(baseDados, registo);
    expect(() => baseDados.prepare("UPDATE registos_progresso SET descricao = 'Outra'").run()).toThrow(
      Database.SqliteError,
    );
    expect(() => baseDados.prepare("DELETE FROM registos_progresso").run()).toThrow(
      Database.SqliteError,
    );
  });

  it("devolve o último código do ano para gerar o próximo", () => {
    inserirPedido(baseDados, criarPedido({ codigo: "PA-2025-0042", bicicletaId: ID_BICICLETA }));
    inserirPedido(
      baseDados,
      criarPedido({ codigo: "PA-2026-0001", estado: "ENTREGUE", bicicletaId: ID_BICICLETA_2 }),
    );
    expect(ultimoCodigoDoAno(baseDados, 2026)).toBe("PA-2026-0001");
    expect(ultimoCodigoDoAno(baseDados, 2025)).toBe("PA-2025-0042");
    expect(ultimoCodigoDoAno(baseDados, 2027)).toBeNull();
  });

  it("lista resumos com bicicleta, cliente e mecânico", () => {
    inserirPedido(
      baseDados,
      criarPedido({ codigo: "PA-2026-0001", mecanicoId: ID_FUNCIONARIO_MECANICO }),
    );
    const resumos = listarPedidosResumo(baseDados);
    expect(resumos).toHaveLength(1);
    expect(resumos[0].bicicleta.modelo).toBe("City 200");
    expect(resumos[0].cliente.nome).toBe("Joana Silva");
    expect(resumos[0].mecanico?.nome).toBe("Miguel Antunes");
    expect(resumos[0].mecanico?.papel).toBe("MECANICO");
  });
});
