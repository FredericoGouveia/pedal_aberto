import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarBicicletas, registarBicicleta } from "@/lib/servicos/servico_bicicletas";
import { exigirTexto, lerCorpoJson, lerParametroOpcional, lerTextoOpcional } from "@/lib/validacao/campos";

export async function GET(request: Request): Promise<Response> {
  return executar(() => {
    const parametros = new URL(request.url).searchParams;
    return respostaJson(listarBicicletas(obterBaseDados(), lerParametroOpcional(parametros, "clienteId")));
  });
}

export async function POST(request: Request): Promise<Response> {
  return executar(async () => {
    const corpo = await lerCorpoJson(request);
    const bicicleta = registarBicicleta(obterBaseDados(), {
      clienteId: exigirTexto(corpo, "clienteId", "cliente"),
      marca: exigirTexto(corpo, "marca", "marca"),
      modelo: exigirTexto(corpo, "modelo", "modelo"),
      numeroSerie: exigirTexto(corpo, "numeroSerie", "número de série"),
      observacoes: lerTextoOpcional(corpo, "observacoes", "observações"),
    });
    return respostaJson(bicicleta, 201);
  });
}
