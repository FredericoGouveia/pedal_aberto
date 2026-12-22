import type { Funcionario, Mecanico, PapelFuncionario } from "@/lib/dominio/funcionario";
import type { BaseDados } from "./basedados";

interface LinhaFuncionario {
  id_funcionario: string;
  nome: string;
  contacto: string;
  papel: string;
}

const COLUNAS = "id_funcionario, nome, contacto, papel";

function mapearFuncionario(linha: LinhaFuncionario): Funcionario {
  if (linha.papel === "RECECIONISTA") {
    return {
      idFuncionario: linha.id_funcionario,
      nome: linha.nome,
      contacto: linha.contacto,
      papel: "RECECIONISTA",
    };
  }
  if (linha.papel === "MECANICO") {
    return {
      idFuncionario: linha.id_funcionario,
      nome: linha.nome,
      contacto: linha.contacto,
      papel: "MECANICO",
    };
  }
  throw new Error(`Papel de funcionário inválido na base de dados: ${linha.papel}`);
}

export function obterFuncionario(baseDados: BaseDados, idFuncionario: string): Funcionario | null {
  const linha = baseDados
    .prepare(`SELECT ${COLUNAS} FROM funcionarios WHERE id_funcionario = ?`)
    .get(idFuncionario) as LinhaFuncionario | undefined;
  return linha === undefined ? null : mapearFuncionario(linha);
}

export function listarFuncionarios(baseDados: BaseDados, papel?: PapelFuncionario): Funcionario[] {
  const linhas =
    papel === undefined
      ? (baseDados
          .prepare(`SELECT ${COLUNAS} FROM funcionarios ORDER BY id_funcionario ASC`)
          .all() as LinhaFuncionario[])
      : (baseDados
          .prepare(`SELECT ${COLUNAS} FROM funcionarios WHERE papel = ? ORDER BY id_funcionario ASC`)
          .all(papel) as LinhaFuncionario[]);
  return linhas.map(mapearFuncionario);
}

export function listarMecanicos(baseDados: BaseDados): Mecanico[] {
  const linhas = baseDados
    .prepare(`SELECT ${COLUNAS} FROM funcionarios WHERE papel = 'MECANICO' ORDER BY id_funcionario ASC`)
    .all() as LinhaFuncionario[];
  return linhas.map((linha) => ({
    idFuncionario: linha.id_funcionario,
    nome: linha.nome,
    contacto: linha.contacto,
    papel: "MECANICO",
  }));
}
