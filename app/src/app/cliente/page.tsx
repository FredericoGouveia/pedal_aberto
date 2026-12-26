import type { Metadata } from "next";
import type { ReactElement } from "react";
import BotaoConsultar from "@/components/BotaoConsultar";
import { Input } from "@/components/base/input/input";
import CabecalhoEcra from "@/components/CabecalhoEcra";
import CartaoPedido from "@/components/CartaoPedido";
import MensagemFeedback from "@/components/MensagemFeedback";
import { lerParametro, type ValorParametro } from "@/components/parametros_url";
import { ErroNaoEncontrado } from "@/lib/dominio/erros";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { consultarPedidoDetalhado } from "@/lib/servicos/servico_pedidos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cliente",
};

interface PropsPaginaCliente {
  searchParams: Promise<Record<string, ValorParametro>>;
}

export default async function PaginaCliente({ searchParams }: PropsPaginaCliente): Promise<ReactElement> {
  const parametros = await searchParams;
  const codigo = lerParametro(parametros.codigo) ?? "";

  let pedido: PedidoDetalhado | null = null;
  let erro: string | null = null;

  if (codigo !== "") {
    try {
      pedido = consultarPedidoDetalhado(obterBaseDados(), codigo);
    } catch (falha) {
      if (falha instanceof ErroNaoEncontrado) {
        erro = "Código de pedido inválido. Confirme o código indicado.";
      } else {
        throw falha;
      }
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <CabecalhoEcra
        etiqueta="Perfil de teste · Cliente"
        titulo="Consulta do pedido"
        descricao="Indique o código que recebeu na receção para consultar o estado e o progresso da reparação."
      />

      <form
        method="get"
        action="/cliente"
        className="flex flex-col gap-4 rounded-xl border border-secondary bg-primary p-5 shadow-xs sm:flex-row sm:items-end sm:p-6"
      >
        <div className="flex-1">
          <Input label="Código do pedido" name="codigo" placeholder="PA-2026-0001" defaultValue={codigo} isRequired />
        </div>
        <BotaoConsultar />
      </form>

      {codigo === "" ? (
        <p className="text-sm text-tertiary">
          Introduza o código do pedido para ver o estado, as datas e o histórico de progresso.
        </p>
      ) : null}

      {erro !== null ? <MensagemFeedback tipo="erro" texto={erro} /> : null}

      {pedido !== null ? (
        <section aria-labelledby="titulo-resultado" className="flex flex-col gap-4">
          <h2 id="titulo-resultado" className="text-lg font-semibold text-primary">
            Estado e progresso
          </h2>
          <CartaoPedido pedido={pedido} mostrarCliente={false} historicoAberto />
        </section>
      ) : null}
    </div>
  );
}
