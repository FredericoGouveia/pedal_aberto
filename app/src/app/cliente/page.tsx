import type { Metadata } from "next";
import { formatarDataHora } from "@/lib/dominio/datas";
import { ErroNaoEncontrado } from "@/lib/dominio/erros";
import { rotuloEstado } from "@/lib/dominio/estado_pedido";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { consultarPedidoDetalhado } from "@/lib/servicos/servico_pedidos";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cliente",
};

interface PropriedadesPaginaCliente {
  searchParams: Promise<{ codigo?: string }>;
}

export default async function PaginaCliente({ searchParams }: PropriedadesPaginaCliente) {
  const parametros = await searchParams;
  const codigoPedido = parametros.codigo?.trim() ?? "";

  let pedido: PedidoDetalhado | null = null;
  let mensagemErro: string | null = null;

  if (codigoPedido.length > 0) {
    try {
      pedido = consultarPedidoDetalhado(obterBaseDados(), codigoPedido);
    } catch (erro) {
      if (erro instanceof ErroNaoEncontrado) {
        mensagemErro = erro.message;
      } else {
        throw erro;
      }
    }
  }

  return (
    <section className={styles.secao}>
      <p className={styles.etiqueta}>Perfil de teste</p>
      <h1>Cliente</h1>
      <p className={styles.descricao}>
        Indique o código do pedido para consultar o estado e o progresso da reparação.
      </p>

      <form method="get" action="/cliente" className={styles.formulario}>
        <div className={styles.campo}>
          <label htmlFor="codigo" className={styles.rotulo}>
            Código do pedido
          </label>
          <input
            id="codigo"
            name="codigo"
            type="text"
            required
            defaultValue={codigoPedido}
            placeholder="PA-2026-0004"
            className={styles.entrada}
          />
        </div>
        <button type="submit" className={styles.botao}>
          Consultar
        </button>
      </form>

      {mensagemErro !== null && (
        <p role="status" aria-live="polite" className={styles.mensagem}>
          {mensagemErro}
        </p>
      )}

      {pedido !== null && (
        <article className={styles.cartao}>
          <div className={styles.cabecalhoCartao}>
            <h2 className={styles.tituloCartao}>
              Pedido <span className={styles.codigo}>{pedido.codigo}</span>
            </h2>
            <span className={styles.estado}>{rotuloEstado(pedido.estado)}</span>
          </div>

          <dl className={styles.detalhes}>
            <div>
              <dt className={styles.termo}>Entrada</dt>
              <dd className={styles.valor}>{formatarDataHora(pedido.dataEntrada)}</dd>
            </div>
            <div>
              <dt className={styles.termo}>Cliente</dt>
              <dd className={styles.valor}>{pedido.cliente.nome}</dd>
            </div>
            <div>
              <dt className={styles.termo}>Bicicleta</dt>
              <dd className={styles.valor}>
                {pedido.bicicleta.marca} {pedido.bicicleta.modelo}
              </dd>
            </div>
            <div>
              <dt className={styles.termo}>Número de série</dt>
              <dd className={styles.valor}>{pedido.bicicleta.numeroSerie}</dd>
            </div>
            <div>
              <dt className={styles.termo}>Mecânico</dt>
              <dd className={styles.valor}>
                {pedido.mecanico === null ? "Sem mecânico atribuído" : pedido.mecanico.nome}
              </dd>
            </div>
            <div className={styles.valorLargo}>
              <dt className={styles.termo}>Descrição da avaria</dt>
              <dd className={styles.valor}>{pedido.descricaoAvaria}</dd>
            </div>
          </dl>

          <h3 className={styles.subtitulo}>Progresso da reparação</h3>
          {pedido.registosProgresso.length === 0 ? (
            <p className={styles.semRegistos}>Ainda não há registos de progresso.</p>
          ) : (
            <ol className={styles.historico}>
              {pedido.registosProgresso.map((registo) => (
                <li key={registo.idRegisto} className={styles.registo}>
                  <span className={styles.registoData}>{formatarDataHora(registo.dataHora)}</span>
                  <span>{registo.descricao}</span>
                </li>
              ))}
            </ol>
          )}
        </article>
      )}
    </section>
  );
}
