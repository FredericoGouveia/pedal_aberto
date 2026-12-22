export const PAPEIS_FUNCIONARIO = ["RECECIONISTA", "MECANICO"] as const;

export type PapelFuncionario = (typeof PAPEIS_FUNCIONARIO)[number];

export function ePapelFuncionario(valor: unknown): valor is PapelFuncionario {
  return typeof valor === "string" && (PAPEIS_FUNCIONARIO as readonly string[]).includes(valor);
}

interface DadosFuncionario {
  idFuncionario: string;
  nome: string;
  contacto: string;
}

export interface Rececionista extends DadosFuncionario {
  papel: "RECECIONISTA";
}

export interface Mecanico extends DadosFuncionario {
  papel: "MECANICO";
}

export type Funcionario = Rececionista | Mecanico;
