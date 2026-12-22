import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarMecanicos } from "@/lib/servicos/servico_funcionarios";

export async function GET(): Promise<Response> {
  return executar(() => respostaJson(listarMecanicos(obterBaseDados())));
}
