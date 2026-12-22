import type { ContextoPedido } from "@/lib/http/contexto";
import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { concluirReparacaoPedido } from "@/lib/servicos/servico_pedidos";
import { exigirTexto, lerCorpoJson } from "@/lib/validacao/campos";

export async function POST(request: Request, contexto: ContextoPedido): Promise<Response> {
  return executar(async () => {
    const { codigo } = await contexto.params;
    const corpo = await lerCorpoJson(request);
    const pedido = concluirReparacaoPedido(
      obterBaseDados(),
      codigo,
      exigirTexto(corpo, "mecanicoId", "mecânico"),
    );
    return respostaJson(pedido);
  });
}
