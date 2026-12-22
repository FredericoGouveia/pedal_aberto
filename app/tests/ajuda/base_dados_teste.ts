import { readFileSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { definirBaseDadosAtiva, type BaseDados } from "@/lib/persistencia/basedados";

export const ID_FUNCIONARIO_RECECIONISTA = "FU-0001";
export const ID_FUNCIONARIO_MECANICO = "FU-0002";
export const ID_FUNCIONARIO_MECANICO_2 = "FU-0003";
export const ID_CLIENTE = "CL-0001";
export const ID_BICICLETA = "BI-0001";
export const ID_BICICLETA_2 = "BI-0002";

export function criarBaseDadosTeste(): BaseDados {
  const baseDados = new Database(":memory:");
  baseDados.pragma("foreign_keys = ON");
  baseDados.exec(readFileSync(path.join(process.cwd(), "dados", "esquema.sql"), "utf8"));
  return baseDados;
}

export function semearDadosMinimos(baseDados: BaseDados): void {
  const inserirFuncionario = baseDados.prepare(
    "INSERT INTO funcionarios (id_funcionario, nome, contacto, papel) VALUES (?, ?, ?, ?)",
  );
  inserirFuncionario.run(ID_FUNCIONARIO_RECECIONISTA, "Rita Marques", "912 000 001", "RECECIONISTA");
  inserirFuncionario.run(ID_FUNCIONARIO_MECANICO, "Miguel Antunes", "912 000 002", "MECANICO");
  inserirFuncionario.run(ID_FUNCIONARIO_MECANICO_2, "Sara Pinto", "912 000 003", "MECANICO");

  baseDados
    .prepare("INSERT INTO clientes (id_cliente, nome, telefone, email, morada) VALUES (?, ?, ?, ?, ?)")
    .run(ID_CLIENTE, "Joana Silva", "913 000 001", "joana.silva@exemplo.pt", "Rua das Flores 12, Braga");

  const inserirBicicleta = baseDados.prepare(
    "INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie, observacoes) VALUES (?, ?, ?, ?, ?, ?)",
  );
  inserirBicicleta.run(ID_BICICLETA, ID_CLIENTE, "Orbit", "City 200", "SN-0001", "Tem cesto à frente");
  inserirBicicleta.run(ID_BICICLETA_2, ID_CLIENTE, "Decathlon", "Rockrider ST100", "SN-0002", null);
}

export function fecharBaseDadosTeste(baseDados: BaseDados): void {
  definirBaseDadosAtiva(null);
  baseDados.close();
}
