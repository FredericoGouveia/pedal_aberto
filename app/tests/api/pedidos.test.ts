import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as atribuirMecanico } from "@/app/api/pedidos/[codigo]/atribuir/route";
import { POST as cancelarPedido } from "@/app/api/pedidos/[codigo]/cancelar/route";
import { POST as concluirReparacao } from "@/app/api/pedidos/[codigo]/concluir/route";
import { POST as entregarPedido } from "@/app/api/pedidos/[codigo]/entregar/route";
import { POST as iniciarReparacao } from "@/app/api/pedidos/[codigo]/iniciar/route";
import { POST as registarProgresso } from "@/app/api/pedidos/[codigo]/progresso/route";
import { GET as consultarPedido } from "@/app/api/pedidos/[codigo]/route";
import { GET as listarPedidos, POST as criarPedido } from "@/app/api/pedidos/route";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";
import type { PedidoReparacao } from "@/lib/dominio/pedido_reparacao";
import type { RegistoProgresso } from "@/lib/dominio/registo_progresso";
import type { BaseDados } from "@/lib/persistencia/basedados";
import { definirBaseDadosAtiva } from "@/lib/persistencia/basedados";
import {
  criarBaseDadosTeste,
  fecharBaseDadosTeste,
  ID_BICICLETA,
  ID_BICICLETA_2,
  ID_FUNCIONARIO_MECANICO,
  ID_FUNCIONARIO_MECANICO_2,
  ID_FUNCIONARIO_RECECIONISTA,
  semearDadosMinimos,
} from "../ajuda/base_dados_teste";

interface Contexto {
  params: Promise<{ codigo: string }>;
}

function contexto(codigo: string): Contexto {
  return { params: Promise.resolve({ codigo }) };
}

function pedidoComCorpo(url: string, corpo: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
}

async function lerJson<T>(resposta: Response): Promise<T> {
  return (await resposta.json()) as T;
}

async function criarPedidoValido(
  bicicletaId = ID_BICICLETA,
  descricaoAvaria = "Travão traseiro sem resposta",
): Promise<PedidoReparacao> {
  const resposta = await criarPedido(
    pedidoComCorpo("http://localhost/api/pedidos", {
      bicicletaId,
      rececionistaId: ID_FUNCIONARIO_RECECIONISTA,
      descricaoAvaria,
    }),
  );
  expect(resposta.status).toBe(201);
  return lerJson<PedidoReparacao>(resposta);
}

async function atribuir(
  codigo: string,
  mecanicoId = ID_FUNCIONARIO_MECANICO,
): Promise<PedidoReparacao> {
  const resposta = await atribuirMecanico(
    pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId }),
    contexto(codigo),
  );
  expect(resposta.status).toBe(200);
  return lerJson<PedidoReparacao>(resposta);
}

async function iniciar(
  codigo: string,
  mecanicoId = ID_FUNCIONARIO_MECANICO,
): Promise<PedidoReparacao> {
  const resposta = await iniciarReparacao(
    pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId }),
    contexto(codigo),
  );
  expect(resposta.status).toBe(200);
  return lerJson<PedidoReparacao>(resposta);
}

async function concluir(
  codigo: string,
  mecanicoId = ID_FUNCIONARIO_MECANICO,
): Promise<PedidoReparacao> {
  const resposta = await concluirReparacao(
    pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId }),
    contexto(codigo),
  );
  expect(resposta.status).toBe(200);
  return lerJson<PedidoReparacao>(resposta);
}

async function entregar(codigo: string): Promise<PedidoReparacao> {
  const resposta = await entregarPedido(
    new Request("http://localhost/api/pedidos", { method: "POST" }),
    contexto(codigo),
  );
  expect(resposta.status).toBe(200);
  return lerJson<PedidoReparacao>(resposta);
}

async function avancarAtePronto(codigo: string): Promise<PedidoReparacao> {
  await atribuir(codigo);
  await iniciar(codigo);
  return concluir(codigo);
}

describe("API de pedidos", () => {
  let baseDados: BaseDados;
  const anoAtual = new Date().getFullYear();

  beforeEach(() => {
    baseDados = criarBaseDadosTeste();
    semearDadosMinimos(baseDados);
    definirBaseDadosAtiva(baseDados);
  });

  afterEach(() => {
    fecharBaseDadosTeste(baseDados);
  });

  it("registo válido devolve 201 e cria o pedido no estado Recebido", async () => {
    const pedido = await criarPedidoValido();
    expect(pedido.estado).toBe("RECEBIDO");
    expect(pedido.codigo).toBe(`PA-${anoAtual}-0001`);
    expect(pedido.mecanicoId).toBeNull();
    expect(pedido.dataInicioReparacao).toBeNull();
    expect(pedido.dataEntrada).toEqual(expect.any(String));

    const resposta = await consultarPedido(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}`),
      contexto(pedido.codigo),
    );
    expect(resposta.status).toBe(200);
    const detalhado = await lerJson<PedidoDetalhado>(resposta);
    expect(detalhado.codigo).toBe(pedido.codigo);
    expect(detalhado.bicicleta.modelo).toBe("City 200");
    expect(detalhado.cliente.nome).toBe("Joana Silva");
    expect(detalhado.registosProgresso).toEqual([]);
  });

  it("registo duplicado para a mesma bicicleta com pedido em aberto devolve 409", async () => {
    await criarPedidoValido();
    const resposta = await criarPedido(
      pedidoComCorpo("http://localhost/api/pedidos", {
        bicicletaId: ID_BICICLETA,
        rececionistaId: ID_FUNCIONARIO_RECECIONISTA,
        descricaoAvaria: "Corrente partida",
      }),
    );
    expect(resposta.status).toBe(409);
    expect(await lerJson<{ erro: string }>(resposta)).toEqual({
      erro: "Esta bicicleta já tem um pedido em aberto.",
    });

    const lista = await listarPedidos(
      new Request(`http://localhost/api/pedidos?bicicletaId=${ID_BICICLETA}`),
    );
    expect(await lerJson<PedidoReparacao[]>(lista)).toHaveLength(1);
  });

  it("início de reparação passa o pedido a Em reparação", async () => {
    const pedido = await criarPedidoValido();
    const atribuido = await atribuir(pedido.codigo);
    expect(atribuido.mecanicoId).toBe(ID_FUNCIONARIO_MECANICO);

    const atualizado = await iniciar(pedido.codigo);
    expect(atualizado.estado).toBe("EM_REPARACAO");
    expect(atualizado.dataInicioReparacao).toEqual(expect.any(String));
  });

  it("conclusão de reparação passa o pedido a Pronto para entrega", async () => {
    const pedido = await criarPedidoValido();
    const pronto = await avancarAtePronto(pedido.codigo);
    expect(pronto.estado).toBe("PRONTO_PARA_ENTREGA");
    expect(pronto.dataConclusao).toEqual(expect.any(String));
  });

  it("entrega válida passa o pedido a Entregue", async () => {
    const pedido = await criarPedidoValido();
    await avancarAtePronto(pedido.codigo);

    const entregue = await entregar(pedido.codigo);
    expect(entregue.estado).toBe("ENTREGUE");
    expect(entregue.dataEntrega).toEqual(expect.any(String));
  });

  it("recusa de entrega prematura devolve 409 e mantém o estado", async () => {
    const pedido = await criarPedidoValido();
    const resposta = await entregarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto(pedido.codigo),
    );
    expect(resposta.status).toBe(409);
    expect((await lerJson<{ erro: string }>(resposta)).erro).toContain("pronto para entrega");

    const consulta = await consultarPedido(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}`),
      contexto(pedido.codigo),
    );
    const detalhado = await lerJson<PedidoDetalhado>(consulta);
    expect(detalhado.estado).toBe("RECEBIDO");
    expect(detalhado.dataEntrega).toBeNull();
  });

  it("recusa entrega durante a reparação e mantém o estado", async () => {
    const pedido = await criarPedidoValido();
    await atribuir(pedido.codigo);
    await iniciar(pedido.codigo);

    const resposta = await entregarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto(pedido.codigo),
    );
    expect(resposta.status).toBe(409);

    const consulta = await consultarPedido(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}`),
      contexto(pedido.codigo),
    );
    const detalhado = await lerJson<PedidoDetalhado>(consulta);
    expect(detalhado.estado).toBe("EM_REPARACAO");
  });

  it("cancelamento só é permitido no estado Recebido", async () => {
    const pedido = await criarPedidoValido();
    const resposta = await cancelarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto(pedido.codigo),
    );
    expect(resposta.status).toBe(200);
    const cancelado = await lerJson<PedidoReparacao>(resposta);
    expect(cancelado.estado).toBe("CANCELADO");
    expect(cancelado.dataCancelamento).toEqual(expect.any(String));

    const segunda = await cancelarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto(pedido.codigo),
    );
    expect(segunda.status).toBe(409);

    const outro = await criarPedidoValido(ID_BICICLETA_2);
    await atribuir(outro.codigo);
    await iniciar(outro.codigo);
    const recusa = await cancelarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto(outro.codigo),
    );
    expect(recusa.status).toBe(409);

    const consulta = await consultarPedido(
      new Request(`http://localhost/api/pedidos/${outro.codigo}`),
      contexto(outro.codigo),
    );
    expect((await lerJson<PedidoDetalhado>(consulta)).estado).toBe("EM_REPARACAO");
  });

  it("código inválido ou inexistente devolve 404 na consulta e nas ações", async () => {
    for (const codigo of ["PA-2026-9999", "codigo-invalido"]) {
      const resposta = await consultarPedido(
        new Request(`http://localhost/api/pedidos/${codigo}`),
        contexto(codigo),
      );
      expect(resposta.status).toBe(404);
      expect((await lerJson<{ erro: string }>(resposta)).erro).toContain("não encontrado");
    }

    const acao = await entregarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto("PA-2026-9999"),
    );
    expect(acao.status).toBe(404);
  });

  it("operação em estado errado devolve 409 e não altera o pedido", async () => {
    const pedido = await criarPedidoValido();

    const iniciarSemMecanico = await iniciarReparacao(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: ID_FUNCIONARIO_MECANICO }),
      contexto(pedido.codigo),
    );
    expect(iniciarSemMecanico.status).toBe(409);

    const concluirCedo = await concluirReparacao(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: ID_FUNCIONARIO_MECANICO }),
      contexto(pedido.codigo),
    );
    expect(concluirCedo.status).toBe(409);

    const progressoCedo = await registarProgresso(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_MECANICO,
        descricao: "Ainda não começou",
      }),
      contexto(pedido.codigo),
    );
    expect(progressoCedo.status).toBe(409);

    await atribuir(pedido.codigo);
    await iniciar(pedido.codigo);
    const iniciarOutraVez = await iniciarReparacao(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: ID_FUNCIONARIO_MECANICO }),
      contexto(pedido.codigo),
    );
    expect(iniciarOutraVez.status).toBe(409);

    const consulta = await consultarPedido(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}`),
      contexto(pedido.codigo),
    );
    expect((await lerJson<PedidoDetalhado>(consulta)).estado).toBe("EM_REPARACAO");
  });

  it("só o mecânico atribuído pode iniciar, atualizar e concluir o pedido", async () => {
    const pedido = await criarPedidoValido();
    await atribuir(pedido.codigo, ID_FUNCIONARIO_MECANICO);

    const iniciarErrado = await iniciarReparacao(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: ID_FUNCIONARIO_MECANICO_2 }),
      contexto(pedido.codigo),
    );
    expect(iniciarErrado.status).toBe(409);

    await iniciar(pedido.codigo, ID_FUNCIONARIO_MECANICO);

    const progressoErrado = await registarProgresso(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_MECANICO_2,
        descricao: "Tentativa de outro mecânico",
      }),
      contexto(pedido.codigo),
    );
    expect(progressoErrado.status).toBe(409);

    const concluirErrado = await concluirReparacao(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: ID_FUNCIONARIO_MECANICO_2 }),
      contexto(pedido.codigo),
    );
    expect(concluirErrado.status).toBe(409);

    const progresso = await registarProgresso(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_MECANICO,
        descricao: "Substituída a câmara de ar.",
      }),
      contexto(pedido.codigo),
    );
    expect(progresso.status).toBe(201);

    const concluido = await concluir(pedido.codigo, ID_FUNCIONARIO_MECANICO);
    expect(concluido.estado).toBe("PRONTO_PARA_ENTREGA");
  });

  it("atualização de progresso acrescenta registos ao histórico e valida a descrição", async () => {
    const pedido = await criarPedidoValido();
    await atribuir(pedido.codigo);
    await iniciar(pedido.codigo);

    const primeiro = await registarProgresso(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_MECANICO,
        descricao: "  Substituída a câmara de ar.  ",
      }),
      contexto(pedido.codigo),
    );
    expect(primeiro.status).toBe(201);
    const registo = await lerJson<RegistoProgresso>(primeiro);
    expect(registo.descricao).toBe("Substituída a câmara de ar.");
    expect(registo.estado).toBe("EM_REPARACAO");
    expect(registo.idRegisto.length).toBeGreaterThan(0);

    const vazio = await registarProgresso(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_MECANICO,
        descricao: "   ",
      }),
      contexto(pedido.codigo),
    );
    expect(vazio.status).toBe(400);

    const segundo = await registarProgresso(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_MECANICO,
        descricao: "Afinado o desviador traseiro.",
      }),
      contexto(pedido.codigo),
    );
    expect(segundo.status).toBe(201);

    const consulta = await consultarPedido(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}`),
      contexto(pedido.codigo),
    );
    const detalhado = await lerJson<PedidoDetalhado>(consulta);
    expect(detalhado.estado).toBe("EM_REPARACAO");
    expect(detalhado.registosProgresso.map((item) => item.descricao)).toEqual([
      "Substituída a câmara de ar.",
      "Afinado o desviador traseiro.",
    ]);
  });

  it("atribui mecânico apenas a pedidos em aberto e valida o funcionário", async () => {
    const pedido = await criarPedidoValido();

    const papelErrado = await atribuirMecanico(
      pedidoComCorpo("http://localhost/api/pedidos", {
        mecanicoId: ID_FUNCIONARIO_RECECIONISTA,
      }),
      contexto(pedido.codigo),
    );
    expect(papelErrado.status).toBe(400);

    const inexistente = await atribuirMecanico(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: "FU-9999" }),
      contexto(pedido.codigo),
    );
    expect(inexistente.status).toBe(404);

    const semCampo = await atribuirMecanico(
      pedidoComCorpo("http://localhost/api/pedidos", {}),
      contexto(pedido.codigo),
    );
    expect(semCampo.status).toBe(400);

    const atribuido = await atribuir(pedido.codigo, ID_FUNCIONARIO_MECANICO_2);
    expect(atribuido.mecanicoId).toBe(ID_FUNCIONARIO_MECANICO_2);

    await avancarAtePronto(pedido.codigo);
    await entregar(pedido.codigo);
    const fechado = await atribuirMecanico(
      pedidoComCorpo("http://localhost/api/pedidos", { mecanicoId: ID_FUNCIONARIO_MECANICO }),
      contexto(pedido.codigo),
    );
    expect(fechado.status).toBe(409);
  });

  it("lista pedidos com filtros de estado e de mecânico", async () => {
    const primeiro = await criarPedidoValido(ID_BICICLETA, "Travão sem resposta");
    await criarPedidoValido(ID_BICICLETA_2, "Pneu furado");
    await atribuir(primeiro.codigo, ID_FUNCIONARIO_MECANICO);

    const todos = await listarPedidos(new Request("http://localhost/api/pedidos"));
    expect(await lerJson<PedidoReparacao[]>(todos)).toHaveLength(2);

    const recebidos = await listarPedidos(
      new Request("http://localhost/api/pedidos?estado=RECEBIDO"),
    );
    expect(await lerJson<PedidoReparacao[]>(recebidos)).toHaveLength(2);

    const doMecanico = await listarPedidos(
      new Request(`http://localhost/api/pedidos?mecanicoId=${ID_FUNCIONARIO_MECANICO}`),
    );
    const lista = await lerJson<PedidoReparacao[]>(doMecanico);
    expect(lista).toHaveLength(1);
    expect(lista[0].codigo).toBe(primeiro.codigo);

    const invalido = await listarPedidos(
      new Request("http://localhost/api/pedidos?estado=PENDENTE"),
    );
    expect(invalido.status).toBe(400);
  });

  it("gera um código novo depois de a bicicleta ficar livre", async () => {
    const primeiro = await criarPedidoValido();
    await avancarAtePronto(primeiro.codigo);
    await entregar(primeiro.codigo);

    const segundo = await criarPedidoValido();
    expect(segundo.codigo).toBe(`PA-${anoAtual}-0002`);

    const terceiro = await criarPedidoValido(ID_BICICLETA_2);
    const cancelar = await cancelarPedido(
      new Request("http://localhost/api/pedidos", { method: "POST" }),
      contexto(terceiro.codigo),
    );
    expect(cancelar.status).toBe(200);

    const quarto = await criarPedidoValido(ID_BICICLETA_2);
    expect(quarto.codigo).toBe(`PA-${anoAtual}-0004`);
  });

  it("valida o corpo e as referências do registo de pedido", async () => {
    const semDescricao = await criarPedido(
      pedidoComCorpo("http://localhost/api/pedidos", {
        bicicletaId: ID_BICICLETA,
        rececionistaId: ID_FUNCIONARIO_RECECIONISTA,
      }),
    );
    expect(semDescricao.status).toBe(400);

    const descricaoVazia = await criarPedido(
      pedidoComCorpo("http://localhost/api/pedidos", {
        bicicletaId: ID_BICICLETA,
        rececionistaId: ID_FUNCIONARIO_RECECIONISTA,
        descricaoAvaria: "   ",
      }),
    );
    expect(descricaoVazia.status).toBe(400);

    const bicicletaInexistente = await criarPedido(
      pedidoComCorpo("http://localhost/api/pedidos", {
        bicicletaId: "BI-9999",
        rececionistaId: ID_FUNCIONARIO_RECECIONISTA,
        descricaoAvaria: "Corrente partida",
      }),
    );
    expect(bicicletaInexistente.status).toBe(404);

    const rececionistaErrado = await criarPedido(
      pedidoComCorpo("http://localhost/api/pedidos", {
        bicicletaId: ID_BICICLETA,
        rececionistaId: ID_FUNCIONARIO_MECANICO,
        descricaoAvaria: "Corrente partida",
      }),
    );
    expect(rececionistaErrado.status).toBe(400);

    const rececionistaInexistente = await criarPedido(
      pedidoComCorpo("http://localhost/api/pedidos", {
        bicicletaId: ID_BICICLETA,
        rececionistaId: "FU-9999",
        descricaoAvaria: "Corrente partida",
      }),
    );
    expect(rececionistaInexistente.status).toBe(404);

    const jsonInvalido = await criarPedido(
      new Request("http://localhost/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      }),
    );
    expect(jsonInvalido.status).toBe(400);
    expect((await lerJson<{ erro: string }>(jsonInvalido)).erro).toContain("JSON");
  });
});
