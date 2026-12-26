export type ValorParametro = string | string[] | undefined;

export function lerParametro(valor: ValorParametro): string | undefined {
  const primeiro = Array.isArray(valor) ? valor[0] : valor;
  if (primeiro === undefined) {
    return undefined;
  }
  const texto = primeiro.trim();
  return texto.length === 0 ? undefined : texto;
}
