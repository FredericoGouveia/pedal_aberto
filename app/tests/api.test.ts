import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as listarBicicletasApi, POST as criarBicicletaApi } from "@/app/api/bicicletas/route";
import { GET as listarClientesApi, POST as criarClienteApi } from "@/app/api/clientes/route";
import { GET as listarFuncionariosApi } from "@/app/api/funcionarios/route";
import { GET as listarMecanicosApi } from "@/app/api/mecanicos/route";
import { GET as listarPedidosApi, POST as criarPedidoApi } from "@/app/api/pedidos/route";
import { POST as atribuirPedidoApi } from "@/app/api/pedidos/[codigo]/atribuir/route";
import { POST as cancelarPedidoApi } from "@/app/api/pedidos/[codigo]/cancelar/route";
import { POST as concluirPedidoApi } from "@/app/api/pedidos/[codigo]/concluir/route";
import { POST as entregarPedidoApi } from "@/app/api/pedidos/[codigo]/entregar/route";
import { POST as iniciarPedidoApi } from "@/app/api/pedidos/[codigo]/iniciar/route";
import { POST as registarProgressoApi } from "@/app/api/pedidos/[codigo]/progresso/route";
import { GET as obterPedidoApi } from "@/app/api/pedidos/[codigo]/route";
import { ErroValidacao } from "@/lib/dominio/erros";
import { respostaErro } from "@/lib/http/respostas";
import { definirBaseDadosAtiva, type BaseDados } from "@/lib/persistencia/basedados";
import {
  exigirTexto,
  lerCorpoJson,
  lerParametroOpcional,
  lerTextoOpcional,
} from "@/lib/validacao/campos";
import { criarBaseDadosVazia, inserirFuncionariosBase } from "./apoio_db";

function contextoPedido(codigo: string): { params: Promise<{ codigo: string }> } {
  return { params: Promise.resolve({ codigo }) };
}

function pedidoJson(url: string, dados: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
}

describe("validação de campos e respostas HTTP", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("valida JSON, campos obrigatórios, opcionais e query params", async () => {
    await expect(
      lerCorpoJson(new Request("http://localhost/api/teste", { method: "POST", body: "{errado" })),
    ).rejects.toThrow(ErroValidacao);

    await expect(
      lerCorpoJson(new Request("http://localhost/api/teste", { method: "POST", body: "[]" })),
    ).rejects.toThrow(ErroValidacao);

    expect(exigirTexto({ nome: "  Ana  " }, "nome", "nome")).toBe("Ana");
    expect(() => exigirTexto({ nome: 123 }, "nome", "nome")).toThrow(ErroValidacao);
    expect(() => exigirTexto({ nome: "   " }, "nome", "nome")).toThrow(ErroValidacao);

    expect(lerTextoOpcional({}, "morada", "morada")).toBeNull();
    expect(lerTextoOpcional({ morada: "  " }, "morada", "morada")).toBeNull();
    expect(lerTextoOpcional({ morada: " Porto " }, "morada", "morada")).toBe("Porto");
    expect(() => lerTextoOpcional({ morada: 42 }, "morada", "morada")).toThrow(ErroValidacao);

    const parametros = new URLSearchParams("vazio=   &ok= valor ");
    expect(lerParametroOpcional(parametros, "ausente")).toBeUndefined();
    expect(lerParametroOpcional(parametros, "vazio")).toBeUndefined();
    expect(lerParametroOpcional(parametros, "ok")).toBe("valor");
  });

  it("devolve 500 para erros inesperados sem expor detalhes internos", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const resposta = respostaErro(new Error("detalhe interno"));
    expect(resposta.status).toBe(500);
    expect(await resposta.json()).toEqual({ erro: "Ocorreu um erro interno. Tente novamente." });
  });
});

describe("rotas da API", () => {
  let baseDados: BaseDados;

  beforeEach(() => {
    baseDados = criarBaseDadosVazia();
    inserirFuncionariosBase(baseDados);
    definirBaseDadosAtiva(baseDados);
  });

  afterEach(() => {
    definirBaseDadosAtiva(null);
    baseDados.close();
  });

  it("valida filtros inválidos em funcionários e pedidos", async () => {
    const resPapelInvalido = await listarFuncionariosApi(
      new Request("http://localhost/api/funcionarios?papel=INVALIDO"),
    );
    expect(resPapelInvalido.status).toBe(400);

    const resMecanicos = await listarMecanicosApi();
    expect(resMecanicos.status).toBe(200);
    expect((await resMecanicos.json()) as unknown[]).toHaveLength(2);

    const resEstadoInvalido = await listarPedidosApi(
      new Request("http://localhost/api/pedidos?estado=INVALIDO"),
    );
    expect(resEstadoInvalido.status).toBe(400);

    const resNaoEncontrado = await obterPedidoApi(
      new Request("http://localhost/api/pedidos/PA-2026-9999"),
      contextoPedido("PA-2026-9999"),
    );
    expect(resNaoEncontrado.status).toBe(404);
  });

  it("executa o fluxo completo de cliente, bicicleta e pedido via endpoints", async () => {
    const resCliente = await criarClienteApi(
      pedidoJson("http://localhost/api/clientes", {
        nome: "Joana Silva",
        telefone: "913000001",
        email: "joana@exemplo.pt",
      }),
    );
    expect(resCliente.status).toBe(201);
    const cliente = (await resCliente.json()) as { idCliente: string };

    expect(((await (await listarClientesApi()).json()) as unknown[]).length).toBe(1);

    const resBicicleta = await criarBicicletaApi(
      pedidoJson("http://localhost/api/bicicletas", {
        clienteId: cliente.idCliente,
        marca: "Orbit",
        modelo: "City 200",
        numeroSerie: "SN-API-1",
      }),
    );
    expect(resBicicleta.status).toBe(201);
    const bicicleta = (await resBicicleta.json()) as { idBicicleta: string };

    const resListarBikes = await listarBicicletasApi(
      new Request(`http://localhost/api/bicicletas?clienteId=${cliente.idCliente}`),
    );
    expect(resListarBikes.status).toBe(200);
    expect((await resListarBikes.json()) as unknown[]).toHaveLength(1);

    const resPedido = await criarPedidoApi(
      pedidoJson("http://localhost/api/pedidos", {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-0001",
        descricaoAvaria: "Pneu furado",
      }),
    );
    expect(resPedido.status).toBe(201);
    const pedido = (await resPedido.json()) as { codigo: string; estado: string };
    expect(pedido.estado).toBe("RECEBIDO");

    const resDuplicado = await criarPedidoApi(
      pedidoJson("http://localhost/api/pedidos", {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-0001",
        descricaoAvaria: "Outro pedido",
      }),
    );
    expect(resDuplicado.status).toBe(409);

    expect(
      (
        await atribuirPedidoApi(
          pedidoJson(`http://localhost/api/pedidos/${pedido.codigo}/atribuir`, {
            mecanicoId: "FU-0002",
          }),
          contextoPedido(pedido.codigo),
        )
      ).status,
    ).toBe(200);

    expect(
      (
        await iniciarPedidoApi(
          pedidoJson(`http://localhost/api/pedidos/${pedido.codigo}/iniciar`, {
            mecanicoId: "FU-0002",
          }),
          contextoPedido(pedido.codigo),
        )
      ).status,
    ).toBe(200);

    const resProgresso = await registarProgressoApi(
      pedidoJson(`http://localhost/api/pedidos/${pedido.codigo}/progresso`, {
        mecanicoId: "FU-0002",
        descricao: "Câmara de ar trocada",
      }),
      contextoPedido(pedido.codigo),
    );
    expect(resProgresso.status).toBe(201);

    expect(
      (
        await concluirPedidoApi(
          pedidoJson(`http://localhost/api/pedidos/${pedido.codigo}/concluir`, {
            mecanicoId: "FU-0002",
          }),
          contextoPedido(pedido.codigo),
        )
      ).status,
    ).toBe(200);

    const resEntregar = await entregarPedidoApi(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}/entregar`, { method: "POST" }),
      contextoPedido(pedido.codigo),
    );
    expect(resEntregar.status).toBe(200);

    const resDetalhe = await obterPedidoApi(
      new Request(`http://localhost/api/pedidos/${pedido.codigo}`),
      contextoPedido(pedido.codigo),
    );
    expect(resDetalhe.status).toBe(200);
    const detalhe = (await resDetalhe.json()) as {
      estado: string;
      registosProgresso: unknown[];
    };
    expect(detalhe.estado).toBe("ENTREGUE");
    expect(detalhe.registosProgresso).toHaveLength(1);

    const resSegundoPedido = await criarPedidoApi(
      pedidoJson("http://localhost/api/pedidos", {
        bicicletaId: bicicleta.idBicicleta,
        rececionistaId: "FU-0001",
        descricaoAvaria: "Afinação de travões",
      }),
    );
    const segundoPedido = (await resSegundoPedido.json()) as { codigo: string };

    const resCancelar = await cancelarPedidoApi(
      new Request(`http://localhost/api/pedidos/${segundoPedido.codigo}/cancelar`, {
        method: "POST",
      }),
      contextoPedido(segundoPedido.codigo),
    );
    expect(resCancelar.status).toBe(200);
    expect(((await resCancelar.json()) as { estado: string }).estado).toBe("CANCELADO");
  });
});