import { ErroValidacao } from "@/lib/dominio/erros";

export async function lerCorpoJson(request: Request): Promise<Record<string, unknown>> {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    throw new ErroValidacao("O corpo do pedido tem de ser um JSON válido.");
  }

  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) {
    throw new ErroValidacao("O corpo do pedido tem de ser um objeto JSON.");
  }

  return corpo as Record<string, unknown>;
}

export function exigirTexto(corpo: Record<string, unknown>, campo: string, nomeAmigavel: string): string {
  const valor = corpo[campo];
  if (typeof valor !== "string") {
    throw new ErroValidacao(`O campo ${nomeAmigavel} é obrigatório.`);
  }

  const texto = valor.trim();
  if (texto.length === 0) {
    throw new ErroValidacao(`O campo ${nomeAmigavel} não pode estar vazio.`);
  }
  return texto;
}

export function lerTextoOpcional(
  corpo: Record<string, unknown>,
  campo: string,
  nomeAmigavel: string,
): string | null {
  const valor = corpo[campo];
  if (valor === undefined || valor === null) {
    return null;
  }
  if (typeof valor !== "string") {
    throw new ErroValidacao(`O campo ${nomeAmigavel} tem de ser texto.`);
  }

  const texto = valor.trim();
  return texto.length === 0 ? null : texto;
}

export function lerParametroOpcional(parametros: URLSearchParams, nome: string): string | undefined {
  const valor = parametros.get(nome);
  if (valor === null) {
    return undefined;
  }
  const texto = valor.trim();
  return texto.length === 0 ? undefined : texto;
}
