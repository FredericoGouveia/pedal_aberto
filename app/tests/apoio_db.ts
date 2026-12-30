import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { abrirBaseDados, type BaseDados } from "@/lib/persistencia/basedados";

const CAMINHO_ESQUEMA = fileURLToPath(new URL("../dados/esquema.sql", import.meta.url));
const CAMINHO_DADOS_INICIAIS = fileURLToPath(
  new URL("../dados/dados_iniciais.sql", import.meta.url),
);

export function criarBaseDadosVazia(): BaseDados {
  const baseDados = abrirBaseDados(":memory:");
  baseDados.exec(readFileSync(CAMINHO_ESQUEMA, "utf8"));
  return baseDados;
}

export function criarBaseDadosComDadosIniciais(): BaseDados {
  const baseDados = criarBaseDadosVazia();
  baseDados.exec(readFileSync(CAMINHO_DADOS_INICIAIS, "utf8"));
  return baseDados;
}

export function inserirFuncionariosBase(baseDados: BaseDados): void {
  const inserir = baseDados.prepare(
    `INSERT INTO funcionarios (id_funcionario, nome, contacto, papel)
     VALUES (?, ?, ?, ?)`,
  );
  inserir.run("FU-0001", "Rita Marques", "912 000 001", "RECECIONISTA");
  inserir.run("FU-0002", "Miguel Antunes", "912 000 002", "MECANICO");
  inserir.run("FU-0003", "Sofia Mendes", "912 000 003", "MECANICO");
}