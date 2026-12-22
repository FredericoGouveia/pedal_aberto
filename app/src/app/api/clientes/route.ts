import { executar, respostaJson } from "@/lib/http/respostas";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarClientes, registarCliente } from "@/lib/servicos/servico_clientes";
import { exigirTexto, lerCorpoJson, lerTextoOpcional } from "@/lib/validacao/campos";

export async function GET(): Promise<Response> {
  return executar(() => respostaJson(listarClientes(obterBaseDados())));
}

export async function POST(request: Request): Promise<Response> {
  return executar(async () => {
    const corpo = await lerCorpoJson(request);
    const cliente = registarCliente(obterBaseDados(), {
      nome: exigirTexto(corpo, "nome", "nome"),
      telefone: exigirTexto(corpo, "telefone", "telefone"),
      email: exigirTexto(corpo, "email", "email"),
      morada: lerTextoOpcional(corpo, "morada", "morada"),
    });
    return respostaJson(cliente, 201);
  });
}
