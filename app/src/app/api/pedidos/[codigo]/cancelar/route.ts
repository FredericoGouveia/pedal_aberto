import type { ContextoPedido } from "@/lib/http/contexto";
import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { cancelarPedido } from "@/lib/servicos/servico_pedidos";

export async function POST(_request: Request, contexto: ContextoPedido): Promise<Response> {
  return executar(async () => {
    const { codigo } = await contexto.params;
    return respostaJson(cancelarPedido(obterBaseDados(), codigo));
  });
}
