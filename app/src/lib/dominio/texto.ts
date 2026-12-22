import { ErroValidacao } from "./erros";

export function textoObrigatorio(valor: string, mensagem: string): string {
  const texto = valor.trim();
  if (texto.length === 0) {
    throw new ErroValidacao(mensagem);
  }
  return texto;
}

export function textoOpcional(valor: string | null | undefined): string | null {
  if (valor === null || valor === undefined) {
    return null;
  }
  const texto = valor.trim();
  return texto.length === 0 ? null : texto;
}
