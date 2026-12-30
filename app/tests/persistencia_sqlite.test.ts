import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { abrirBaseDados, type BaseDados } from "@/lib/persistencia/basedados";
import { eViolacaoDeUnicidade } from "@/lib/persistencia/erros_sqlite";
import { criarBaseDadosComDadosIniciais } from "./apoio_db";

describe("persistência SQLite e restrições do esquema", () => {
  let baseDados: BaseDados | null = null;

  afterEach(() => {
    baseDados?.close();
    baseDados = null;
  });

  it("falha ao abrir um ficheiro de base de dados inexistente", () => {
    const caminhoInexistente = path.join(tmpdir(), `pedal-aberto-inexistente-${Date.now()}.db`);
    expect(() => abrirBaseDados(caminhoInexistente)).toThrow(/db:reset/);
  });

  it("carrega esquema.sql e dados_iniciais.sql com integridade", () => {
    const db = criarBaseDadosComDadosIniciais();
    baseDados = db;
    const contagem = db.prepare("SELECT COUNT(*) AS total FROM pedidos").get() as {
      total: number;
    };
    expect(contagem.total).toBe(1);
  });

  it("impede pedidos em aberto duplicados para a mesma bicicleta e permite fechados", () => {
    const db = criarBaseDadosComDadosIniciais();
    baseDados = db;
    const inserir = db.prepare(
      `INSERT INTO pedidos (
        codigo, bicicleta_id, rececionista_id, mecanico_id, descricao_avaria, estado, data_entrada
      ) VALUES (?, 'BI-0001', 'FU-0001', NULL, 'Nova avaria', ?, '2026-12-20T10:00:00.000Z')`,
    );

    let erroCapturado: unknown;
    try {
      inserir.run("PA-2026-0002", "RECEBIDO");
    } catch (erro) {
      erroCapturado = erro;
    }
    expect(eViolacaoDeUnicidade(erroCapturado)).toBe(true);
    expect(eViolacaoDeUnicidade(new Error("outro erro"))).toBe(false);

    expect(() => inserir.run("PA-2026-0003", "CANCELADO")).not.toThrow();
  });

  it("exige mecânico atribuído quando o pedido está EM_REPARACAO", () => {
    const db = criarBaseDadosComDadosIniciais();
    baseDados = db;
    db.prepare(
      `INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie)
       VALUES ('BI-0002', 'CL-0001', 'Trek', 'FX 2', 'SN-0002')`,
    ).run();

    expect(() =>
      db
        .prepare(
          `INSERT INTO pedidos (
            codigo, bicicleta_id, rececionista_id, mecanico_id, descricao_avaria, estado, data_entrada
          ) VALUES ('PA-2026-0002', 'BI-0002', 'FU-0001', NULL, 'Corrente partida', 'EM_REPARACAO', '2026-12-20T10:00:00.000Z')`,
        )
        .run(),
    ).toThrow(/CHECK/);
  });

  it("bloqueia UPDATE e DELETE em registos_progresso via triggers", () => {
    const db = criarBaseDadosComDadosIniciais();
    baseDados = db;

    expect(() =>
      db.prepare("UPDATE registos_progresso SET descricao = 'Alterado'").run(),
    ).toThrow(/imutaveis/);

    expect(() => db.prepare("DELETE FROM registos_progresso").run()).toThrow(/imutaveis/);
  });

  it("impede chaves estrangeiras inválidas e números de série repetidos", () => {
    const db = criarBaseDadosComDadosIniciais();
    baseDados = db;

    expect(() =>
      db
        .prepare(
          `INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie)
           VALUES ('BI-0002', 'CL-INEXISTENTE', 'Trek', 'FX 2', 'SN-0002')`,
        )
        .run(),
    ).toThrow(/FOREIGN KEY/);

    let erroUnicidade: unknown;
    try {
      db.prepare(
        `INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie)
         VALUES ('BI-0002', 'CL-0001', 'Trek', 'FX 2', 'SN-0001')`,
      ).run();
    } catch (erro) {
      erroUnicidade = erro;
    }
    expect(eViolacaoDeUnicidade(erroUnicidade)).toBe(true);
  });
});