import type { Funcionario, Mecanico, PapelFuncionario } from "@/lib/dominio/funcionario";
import type { BaseDados } from "@/lib/persistencia/basedados";
import {
  listarFuncionarios as listarFuncionariosRepositorio,
  listarMecanicos as listarMecanicosRepositorio,
} from "@/lib/persistencia/repositorio_funcionarios";

export function listarFuncionarios(baseDados: BaseDados, papel?: PapelFuncionario): Funcionario[] {
  return listarFuncionariosRepositorio(baseDados, papel);
}

export function listarMecanicos(baseDados: BaseDados): Mecanico[] {
  return listarMecanicosRepositorio(baseDados);
}
