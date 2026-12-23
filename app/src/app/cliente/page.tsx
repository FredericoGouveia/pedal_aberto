import type { Metadata } from "next";
import type { ReactElement } from "react";
import CabecalhoEcra from "@/components/CabecalhoEcra";
import CartaoPedido from "@/components/CartaoPedido";
import MensagemFeedback from "@/components/MensagemFeedback";
import {
  CLASSE_BOTAO_PRIMARIO,
  CLASSE_CAMPO,
  CLASSE_CONTROLO,
  CLASSE_ETIQUETA,
} from "@/components/estilos_ui";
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
    <div>
      <CabecalhoEcra
        etiqueta="Perfil de teste · Cliente"
        titulo="Consulta do pedido"
        descricao="Indique o código que recebeu na receção para consultar o estado e o progresso da reparação."
      />

      <form
        method="get"
        action="/cliente"
        className="mb-6 flex max-w-[38rem] flex-wrap items-end gap-4 rounded-cartao border border-borda bg-superficie p-6 shadow-cartao"
      >
        <div className={`${CLASSE_CAMPO} flex-[1_1_14rem]`}>
          <label htmlFor="consulta-codigo" className={CLASSE_ETIQUETA}>
            Código do pedido
          </label>
          <input
            id="consulta-codigo"
            name="codigo"
            type="text"
            required
            defaultValue={codigo}
            placeholder="PA-2026-0001"
            autoComplete="off"
            className={CLASSE_CONTROLO}
          />
        </div>
        <button type="submit" className={CLASSE_BOTAO_PRIMARIO}>
          Consultar
        </button>
      </form>

      {codigo === "" ? (
        <p className="mb-4 text-texto-suave">
          Introduza o código do pedido para ver o estado, as datas e o histórico de progresso.
        </p>
      ) : null}

      {erro !== null ? <MensagemFeedback tipo="erro" texto={erro} /> : null}

      {pedido !== null ? (
        <section className="mt-6 max-w-[52rem]" aria-labelledby="titulo-resultado">
          <h2 id="titulo-resultado" className="mb-4 text-[1.15rem]">
            Estado e progresso
          </h2>
          <CartaoPedido pedido={pedido} mostrarCliente={false} historicoAberto />
        </section>
      ) : null}
    </div>
  );
}
