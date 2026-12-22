export function proximoIdentificador(prefixo: string, ultimoIdentificador: string | null): string {
  if (ultimoIdentificador === null) {
    return `${prefixo}-0001`;
  }

  const partes = ultimoIdentificador.split("-");
  const numero = Number(partes[partes.length - 1]);
  const proximo = Number.isInteger(numero) && numero >= 1 ? numero + 1 : 1;
  return `${prefixo}-${String(proximo).padStart(4, "0")}`;
}
