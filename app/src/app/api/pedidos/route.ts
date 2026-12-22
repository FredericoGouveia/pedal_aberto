import { eEstadoPedido, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import { ErroValidacao } from "@/lib/dominio/erros";
import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarPedidosResumo, registarPedido } from "@/lib/servicos/servico_pedidos";
import { exigirTexto, lerCorpoJson, lerParametroOpcional } from "@/lib/validacao/campos";

export async function GET(request: Request): Promise<Response> {
  return executar(() => {
    const parametros = new URL(request.url).searchParams;

    let estado: EstadoPedido | undefined;
    const parametroEstado = lerParametroOpcional(parametros, "estado");
    if (parametroEstado !== undefined) {
      if (!eEstadoPedido(parametroEstado)) {
        throw new ErroValidacao("O estado indicado não é válido.");
      }
      estado = parametroEstado;
    }

    const pedidos = listarPedidosResumo(obterBaseDados(), {
      estado,
      mecanicoId: lerParametroOpcional(parametros, "mecanicoId"),
      bicicletaId: lerParametroOpcional(parametros, "bicicletaId"),
    });
    return respostaJson(pedidos);
  });
}

export async function POST(request: Request): Promise<Response> {
  return executar(async () => {
    const corpo = await lerCorpoJson(request);
    const pedido = registarPedido(obterBaseDados(), {
      bicicletaId: exigirTexto(corpo, "bicicletaId", "bicicleta"),
      rececionistaId: exigirTexto(corpo, "rececionistaId", "rececionista"),
      descricaoAvaria: exigirTexto(corpo, "descricaoAvaria", "descrição da avaria"),
    });
    return respostaJson(pedido, 201);
  });
}
