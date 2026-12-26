export type ResultadoApi<T> = { sucesso: true; dados: T } | { sucesso: false; erro: string };

interface CorpoErroApi {
  erro?: unknown;
}

function mensagemErroApi(dados: unknown): string | null {
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    return null;
  }
  const erro = (dados as CorpoErroApi).erro;
  if (typeof erro !== "string") {
    return null;
  }
  const mensagem = erro.trim();
  return mensagem.length === 0 ? null : mensagem;
}

export async function chamarApi<T>(
  caminho: string,
  corpo?: Record<string, string>,
): Promise<ResultadoApi<T>> {
  try {
    const resposta = await fetch(caminho, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });

    let dados: unknown = null;
    try {
      dados = await resposta.json();
    } catch {
      dados = null;
    }

    if (!resposta.ok) {
      return {
        sucesso: false,
        erro: mensagemErroApi(dados) ?? "Não foi possível concluir a operação. Tente novamente.",
      };
    }

    return { sucesso: true, dados: dados as T };
  } catch {
    return {
      sucesso: false,
      erro: "Não foi possível contactar o servidor. Verifique a ligação e tente novamente.",
    };
  }
}
