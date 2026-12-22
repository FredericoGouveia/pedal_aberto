import { ErroValidacao } from "./erros";

const PADRAO_CODIGO_PEDIDO = /^PA-\d{4}-\d{4}$/;

export function validarCodigoPedido(codigo: string): boolean {
  return PADRAO_CODIGO_PEDIDO.test(codigo);
}

export function formatarCodigoPedido(ano: number, numero: number): string {
  if (!Number.isInteger(numero) || numero < 1 || numero > 9999) {
    throw new ErroValidacao("O número do pedido tem de estar entre 1 e 9999.");
  }
  return `PA-${ano}-${String(numero).padStart(4, "0")}`;
}

export function proximoCodigoPedido(ultimoCodigoDoAno: string | null, ano: number): string {
  if (ultimoCodigoDoAno === null) {
    return formatarCodigoPedido(ano, 1);
  }

  const prefixo = `PA-${ano}-`;
  if (!ultimoCodigoDoAno.startsWith(prefixo)) {
    return formatarCodigoPedido(ano, 1);
  }

  const numero = Number(ultimoCodigoDoAno.slice(prefixo.length));
  if (!Number.isInteger(numero) || numero < 0 || numero >= 9999) {
    throw new Error("Não foi possível gerar um novo código de pedido para este ano.");
  }
  return formatarCodigoPedido(ano, numero + 1);
}
