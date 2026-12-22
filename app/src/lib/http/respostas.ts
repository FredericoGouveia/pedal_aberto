import { ErroAplicacao } from "@/lib/dominio/erros";

export function respostaJson(corpo: unknown, estado = 200): Response {
  return Response.json(corpo, { status: estado });
}

export function respostaErro(erro: unknown): Response {
  if (erro instanceof ErroAplicacao) {
    const estado =
      erro.codigo === "VALIDACAO" ? 400 : erro.codigo === "NAO_ENCONTRADO" ? 404 : 409;
    return respostaJson({ erro: erro.message }, estado);
  }

  console.error("Erro inesperado na API:", erro instanceof Error ? erro.message : "erro desconhecido");
  return respostaJson({ erro: "Ocorreu um erro interno. Tente novamente." }, 500);
}

export async function executar(acao: () => Response | Promise<Response>): Promise<Response> {
  try {
    return await acao();
  } catch (erro) {
    return respostaErro(erro);
  }
}
