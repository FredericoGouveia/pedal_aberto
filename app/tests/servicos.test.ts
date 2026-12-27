import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ErroConflito, ErroNaoEncontrado, ErroValidacao } from "@/lib/dominio/erros";
import type { BaseDados } from "@/lib/persistencia/basedados";
import { listarBicicletas, registarBicicleta } from "@/lib/servicos/servico_bicicletas";
import { listarClientes, registarCliente } from "@/lib/servicos/servico_clientes";
import { listarFuncionarios, listarMecanicos } from "@/lib/servicos/servico_funcionarios";
import {
  atribuirMecanicoPedido,
  atualizarProgressoPedido,
  cancelarPedido,
  concluirReparacaoPedido,
  consultarPedidoDetalhado,
  entregarPedido,
  iniciarReparacaoPedido,
  listarPedidosResumo,
  registarPedido,
} from "@/lib/servicos/servico_pedidos";
import { criarBaseDadosVazia, inserirFuncionariosBase } from "./apoio_db";

describe("serviços da aplicação", () => {
  let baseDados: BaseDados;

  beforeEach(() => {
    baseDados = criarBaseDadosVazia();
    inserirFuncionariosBase(baseDados);
  });

  afterEach(() => {
    baseDados.close();
  });

  it("regista e lista clientes, bicicletas e funcionários", () => {
    const cliente1 = registarCliente(baseDados, {
      nome: "  Joana Silva ",
      telefone: " 913000001 ",
      email: " joana@exemplo.pt ",
      morada: "   ",
    });
    const cliente2 = registarCliente(baseDados, {
      nome: "Pedro Costa",
      telefone: "914000002",
      email: "pedro@exemplo.pt",
      morada: "Trofa",
    });

    expect(cliente1.idCliente).toBe("CL-0001");
    expect(cliente1.morada).toBeNull();
    expect(cliente2.idCliente).toBe("CL-0002");
    expect(listarClientes(baseDados)).toHaveLength(2);

    expect(() =>
      registarCliente(baseDados, {
        nome: "Ana",
        telefone: "910000000",
        email: "email-invalido",
      }),
    ).toThrow(ErroValidacao);

    const bike1 = registarBicicleta(baseDados, {
      clienteId: cliente1.idCliente,
      marca: "Orbit",
      modelo: "City 200",
      numeroSerie: "SN-100",
      observacoes: "  Cesto frontal ",
    });
    const bike2 = registarBicicleta(baseDados, {
      clienteId: cliente2.idCliente,
      marca: "Specialized",
      modelo: "Sirrus",
      numeroSerie: "SN-200",
    });

    expect(bike1.idBicicleta).toBe("BI-0001");
    expect(bike1.observacoes).toBe("Cesto frontal");
    expect(bike2.idBicicleta).toBe("BI-0002");
    expect(bike2.observacoes).toBeNull();
    expect(listarBicicletas(baseDados)).toHaveLength(2);
    expect(listarBicicletas(baseDados, cliente1.idCliente)).toEqual([bike1]);

    expect(() =>
      registarBicicleta(baseDados, {
        clienteId: "CL-9999",
        marca: "Trek",
        modelo: "FX",
        numeroSerie: "SN-300",
      }),
    ).toThrow(ErroNaoEncontrado);

    expect(() =>
      registarBicicleta(baseDados, {
        clienteId: cliente1.idCliente,
        marca: "Trek",
        modelo: "FX",
        numeroSerie: "SN-100",
      }),
    ).toThrow(ErroConflito);

    expect(listarFuncionarios(baseDados)).toHaveLength(3);
    expect(listarFuncionarios(baseDados, "RECECIONISTA")).toHaveLength(1);
    expect(listarMecanicos(baseDados)).toHaveLength(2);
  });

  it("executa o ciclo de vida completo de um pedido e permite novo pedido após entrega", () => {
    const cliente = registarCliente(baseDados, {
      nome: "Joana Silva",
      telefone: "913000001",
      email: "joana@exemplo.pt",
    });
    const bicicleta = registarBicicleta(baseDados, {
      clienteId: cliente.idCliente,
      marca: "Orbit",
      modelo: "City 200",
      numeroSerie: "SN-100",
    });

    const pedido = registarPedido(
      baseDados,
      {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-0001",
        descricaoAvaria: "Roda empenada",
      },
      new Date(2026, 5, 15, 10, 0, 0),
    );
    expect(pedido.codigo).toBe("PA-2026-0001");
    expect(pedido.estado).toBe("RECEBIDO");

    expect(() =>
      registarPedido(
        baseDados,
        {
          bicicletaId: bicicleta.idBicicleta,
          rececionistaId: "FU-0001",
          descricaoAvaria: "Segundo pedido aberto",
        },
        new Date(2026, 5, 15, 11, 0, 0),
      ),
    ).toThrow(ErroConflito);

    atribuirMecanicoPedido(baseDados, pedido.codigo, "FU-0002");
    iniciarReparacaoPedido(baseDados, pedido.codigo, "FU-0002", new Date(2026, 5, 15, 12, 0, 0));

    const reg1 = atualizarProgressoPedido(
      baseDados,
      pedido.codigo,
      "FU-0002",
      "Roda desempenada",
      new Date(2026, 5, 15, 13, 0, 0),
    );
    const reg2 = atualizarProgressoPedido(
      baseDados,
      pedido.codigo,
      "FU-0002",
      "Teste de estrada concluído",
      new Date(2026, 5, 15, 14, 0, 0),
    );

    const detalhe = consultarPedidoDetalhado(baseDados, pedido.codigo);
    expect(detalhe.bicicleta.idBicicleta).toBe(bicicleta.idBicicleta);
    expect(detalhe.cliente.idCliente).toBe(cliente.idCliente);
    expect(detalhe.mecanico?.idFuncionario).toBe("FU-0002");
    expect(detalhe.registosProgresso).toEqual([reg1, reg2]);

    concluirReparacaoPedido(baseDados, pedido.codigo, "FU-0002", new Date(2026, 5, 15, 15, 0, 0));
    const entregue = entregarPedido(baseDados, pedido.codigo, new Date(2026, 5, 16, 9, 0, 0));
    expect(entregue.estado).toBe("ENTREGUE");

    const pedidoAnoSeguinte = registarPedido(
      baseDados,
      {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-0001",
        descricaoAvaria: "Revisão anual",
      },
      new Date(2027, 0, 10, 10, 0, 0),
    );
    expect(pedidoAnoSeguinte.codigo).toBe("PA-2027-0001");

    expect(listarPedidosResumo(baseDados, { estado: "ENTREGUE" })).toHaveLength(1);
    expect(listarPedidosResumo(baseDados, { mecanicoId: "FU-0002" })).toHaveLength(1);
    expect(listarPedidosResumo(baseDados, { bicicletaId: bicicleta.idBicicleta })).toHaveLength(2);
  });

  it("valida erros de domínio/referência e permite cancelar pedido recebido", () => {
    const cliente = registarCliente(baseDados, {
      nome: "Rui",
      telefone: "915000003",
      email: "rui@exemplo.pt",
    });
    const bicicleta = registarBicicleta(baseDados, {
      clienteId: cliente.idCliente,
      marca: "Btwin",
      modelo: "Riverside",
      numeroSerie: "SN-500",
    });

    expect(() =>
      registarPedido(baseDados, {
        bicicletaId: "BI-9999",
        rececionistaId: "FU-0001",
        descricaoAvaria: "Teste",
      }),
    ).toThrow(ErroNaoEncontrado);

    expect(() =>
      registarPedido(baseDados, {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-9999",
        descricaoAvaria: "Teste",
      }),
    ).toThrow(ErroNaoEncontrado);

    expect(() =>
      registarPedido(baseDados, {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-0002",
        descricaoAvaria: "Teste",
      }),
    ).toThrow(ErroValidacao);

    const pedido = registarPedido(baseDados, {
      bicicletaId: bicicleta.idBicicleta,
      rececionistaId: "FU-0001",
      descricaoAvaria: "Mudanças desafinadas",
    });

    expect(() => atribuirMecanicoPedido(baseDados, pedido.codigo, "FU-9999")).toThrow(
      ErroNaoEncontrado,
    );
    expect(() => atribuirMecanicoPedido(baseDados, pedido.codigo, "FU-0001")).toThrow(
      ErroValidacao,
    );
    expect(() => consultarPedidoDetalhado(baseDados, "PA-2026-9999")).toThrow(ErroNaoEncontrado);

    const cancelado = cancelarPedido(baseDados, pedido.codigo, new Date(2026, 5, 20, 10, 0, 0));
    expect(cancelado.estado).toBe("CANCELADO");
    expect(cancelado.dataCancelamento).not.toBeNull();
  });
});