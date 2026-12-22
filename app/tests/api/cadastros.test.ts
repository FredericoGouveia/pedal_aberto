import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GET as listarBicicletas, POST as criarBicicleta } from "@/app/api/bicicletas/route";
import { GET as listarClientes, POST as criarCliente } from "@/app/api/clientes/route";
import { GET as listarFuncionarios } from "@/app/api/funcionarios/route";
import { GET as listarMecanicos } from "@/app/api/mecanicos/route";
import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { Cliente } from "@/lib/dominio/cliente";
import type { Funcionario } from "@/lib/dominio/funcionario";
import type { BaseDados } from "@/lib/persistencia/basedados";
import { definirBaseDadosAtiva } from "@/lib/persistencia/basedados";
import {
  criarBaseDadosTeste,
  fecharBaseDadosTeste,
  ID_CLIENTE,
  ID_FUNCIONARIO_MECANICO,
  ID_FUNCIONARIO_RECECIONISTA,
  semearDadosMinimos,
} from "../ajuda/base_dados_teste";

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

describe("API de clientes, bicicletas e funcionários", () => {
  let baseDados: BaseDados;

  beforeEach(() => {
    baseDados = criarBaseDadosTeste();
    semearDadosMinimos(baseDados);
    definirBaseDadosAtiva(baseDados);
  });

  afterEach(() => {
    fecharBaseDadosTeste(baseDados);
  });

  it("lista funcionários e mecânicos", async () => {
    const funcionarios = await lerJson<Funcionario[]>(
      await listarFuncionarios(new Request("http://localhost/api/funcionarios")),
    );
    expect(funcionarios).toHaveLength(3);

    const rececionistas = await listarFuncionarios(
      new Request("http://localhost/api/funcionarios?papel=RECECIONISTA"),
    );
    const listaRececionistas = await lerJson<Funcionario[]>(rececionistas);
    expect(listaRececionistas).toHaveLength(1);
    expect(listaRececionistas[0].idFuncionario).toBe(ID_FUNCIONARIO_RECECIONISTA);

    const mecanicos = await listarMecanicos();
    const listaMecanicos = await lerJson<Funcionario[]>(mecanicos);
    expect(listaMecanicos.map((mecanico) => mecanico.idFuncionario)).toEqual([
      ID_FUNCIONARIO_MECANICO,
      "FU-0003",
    ]);

    const invalido = await listarFuncionarios(
      new Request("http://localhost/api/funcionarios?papel=GERENTE"),
    );
    expect(invalido.status).toBe(400);
  });

  it("regista e lista clientes com identificador sequencial", async () => {
    const resposta = await criarCliente(
      pedidoComCorpo("http://localhost/api/clientes", {
        nome: "  Pedro Costa  ",
        telefone: "913 000 002",
        email: "pedro.costa@exemplo.pt",
      }),
    );
    expect(resposta.status).toBe(201);
    const cliente = await lerJson<Cliente>(resposta);
    expect(cliente.idCliente).toBe("CL-0002");
    expect(cliente.nome).toBe("Pedro Costa");
    expect(cliente.morada).toBeNull();

    const lista = await lerJson<Cliente[]>(await listarClientes());
    expect(lista).toHaveLength(2);

    const emailInvalido = await criarCliente(
      pedidoComCorpo("http://localhost/api/clientes", {
        nome: "Ana Rocha",
        telefone: "913 000 003",
        email: "ana.rocha",
      }),
    );
    expect(emailInvalido.status).toBe(400);

    const semNome = await criarCliente(
      pedidoComCorpo("http://localhost/api/clientes", {
        telefone: "913 000 003",
        email: "ana.rocha@exemplo.pt",
      }),
    );
    expect(semNome.status).toBe(400);
  });

  it("regista bicicletas associadas a clientes e recusa número de série repetido", async () => {
    const resposta = await criarBicicleta(
      pedidoComCorpo("http://localhost/api/bicicletas", {
        clienteId: ID_CLIENTE,
        marca: "Giant",
        modelo: "Escape 3",
        numeroSerie: "SN-0003",
        observacoes: "Travão de disco",
      }),
    );
    expect(resposta.status).toBe(201);
    const bicicleta = await lerJson<Bicicleta>(resposta);
    expect(bicicleta.idBicicleta).toBe("BI-0003");
    expect(bicicleta.clienteId).toBe(ID_CLIENTE);

    const repetida = await criarBicicleta(
      pedidoComCorpo("http://localhost/api/bicicletas", {
        clienteId: ID_CLIENTE,
        marca: "Outra",
        modelo: "Modelo",
        numeroSerie: "SN-0003",
      }),
    );
    expect(repetida.status).toBe(409);

    const clienteInexistente = await criarBicicleta(
      pedidoComCorpo("http://localhost/api/bicicletas", {
        clienteId: "CL-9999",
        marca: "Giant",
        modelo: "Escape 3",
        numeroSerie: "SN-0004",
      }),
    );
    expect(clienteInexistente.status).toBe(404);

    const semMarca = await criarBicicleta(
      pedidoComCorpo("http://localhost/api/bicicletas", {
        clienteId: ID_CLIENTE,
        modelo: "Escape 3",
        numeroSerie: "SN-0005",
      }),
    );
    expect(semMarca.status).toBe(400);

    const daCliente = await listarBicicletas(
      new Request(`http://localhost/api/bicicletas?clienteId=${ID_CLIENTE}`),
    );
    expect(await lerJson<Bicicleta[]>(daCliente)).toHaveLength(3);
  });
});
