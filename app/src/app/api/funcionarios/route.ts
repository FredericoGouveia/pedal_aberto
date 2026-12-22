import { ePapelFuncionario, type PapelFuncionario } from "@/lib/dominio/funcionario";
import { ErroValidacao } from "@/lib/dominio/erros";
import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarFuncionarios } from "@/lib/servicos/servico_funcionarios";
import { lerParametroOpcional } from "@/lib/validacao/campos";

export async function GET(request: Request): Promise<Response> {
  return executar(() => {
    const parametros = new URL(request.url).searchParams;

    let papel: PapelFuncionario | undefined;
    const parametroPapel = lerParametroOpcional(parametros, "papel");
    if (parametroPapel !== undefined) {
      if (!ePapelFuncionario(parametroPapel)) {
        throw new ErroValidacao("O papel indicado não é válido.");
      }
      papel = parametroPapel;
    }

    return respostaJson(listarFuncionarios(obterBaseDados(), papel));
  });
}
