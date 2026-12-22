import type { Cliente } from "@/lib/dominio/cliente";
import type { BaseDados } from "./basedados";

interface LinhaCliente {
  id_cliente: string;
  nome: string;
  telefone: string;
  email: string;
  morada: string | null;
}

const COLUNAS = "id_cliente, nome, telefone, email, morada";

function mapearCliente(linha: LinhaCliente): Cliente {
  return {
    idCliente: linha.id_cliente,
    nome: linha.nome,
    telefone: linha.telefone,
    email: linha.email,
    morada: linha.morada,
  };
}

export function obterCliente(baseDados: BaseDados, idCliente: string): Cliente | null {
  const linha = baseDados
    .prepare(`SELECT ${COLUNAS} FROM clientes WHERE id_cliente = ?`)
    .get(idCliente) as LinhaCliente | undefined;
  return linha === undefined ? null : mapearCliente(linha);
}

export function listarClientes(baseDados: BaseDados): Cliente[] {
  const linhas = baseDados
    .prepare(`SELECT ${COLUNAS} FROM clientes ORDER BY id_cliente ASC`)
    .all() as LinhaCliente[];
  return linhas.map(mapearCliente);
}

export function inserirCliente(baseDados: BaseDados, cliente: Cliente): void {
  baseDados
    .prepare(
      `INSERT INTO clientes (id_cliente, nome, telefone, email, morada)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(cliente.idCliente, cliente.nome, cliente.telefone, cliente.email, cliente.morada);
}

export function ultimoIdCliente(baseDados: BaseDados): string | null {
  const linha = baseDados
    .prepare("SELECT id_cliente FROM clientes ORDER BY id_cliente DESC LIMIT 1")
    .get() as { id_cliente: string } | undefined;
  return linha?.id_cliente ?? null;
}
