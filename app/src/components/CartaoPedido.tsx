import { ChevronRight } from "@untitledui/icons";
import EstadoBadge from "@/components/EstadoBadge";
import HistoricoProgresso from "@/components/HistoricoProgresso";
import { formatarDataHora } from "@/components/datas_ecra";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";
import type { ReactElement, ReactNode } from "react";

interface PropsCartaoPedido {
  pedido: PedidoDetalhado;
  mostrarCliente?: boolean;
  mostrarContacto?: boolean;
  historicoAberto?: boolean;
  acoes?: ReactNode;
}

interface DataDoPedido {
  rotulo: string;
  valor: string;
}

function datasPreenchidas(pedido: PedidoDetalhado): DataDoPedido[] {
  const datas: DataDoPedido[] = [];
  if (pedido.dataInicioReparacao !== null) {
    datas.push({ rotulo: "Início", valor: pedido.dataInicioReparacao });
  }
  if (pedido.dataConclusao !== null) {
    datas.push({ rotulo: "Conclusão", valor: pedido.dataConclusao });
  }
  if (pedido.dataEntrega !== null) {
    datas.push({ rotulo: "Entrega", valor: pedido.dataEntrega });
  }
  if (pedido.dataCancelamento !== null) {
    datas.push({ rotulo: "Cancelamento", valor: pedido.dataCancelamento });
  }
  return datas;
}

export default function CartaoPedido({
  pedido,
  mostrarCliente = true,
  mostrarContacto = false,
  historicoAberto = false,
  acoes,
}: PropsCartaoPedido): ReactElement {
  const idTitulo = `pedido-${pedido.codigo}`;
  const datas = datasPreenchidas(pedido);

  return (
    <article
      className="overflow-hidden rounded-2xl border border-secondary bg-primary shadow-xs"
      aria-labelledby={idTitulo}
    >
      <div className="flex flex-col gap-5 px-5 py-5 md:px-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 id={idTitulo} className="rounded-md bg-tertiary px-2 py-0.5 font-mono text-sm font-semibold tracking-tight text-asfalto">
                {pedido.codigo}
              </h3>
              <EstadoBadge estado={pedido.estado} />
            </div>
            <p className="text-xs text-tertiary">Entrada: {formatarDataHora(pedido.dataEntrada)}</p>
          </div>
        </header>

        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {mostrarCliente ? (
            <div className="min-w-0">
              <dt className="text-xs font-medium text-tertiary">Cliente</dt>
              <dd className="mt-0.5 text-sm font-medium text-primary">
                {pedido.cliente.nome}
                {mostrarContacto ? (
                  <span className="mt-0.5 block text-xs font-normal text-tertiary">
                    {pedido.cliente.telefone} · {pedido.cliente.email}
                  </span>
                ) : null}
              </dd>
            </div>
          ) : null}

          <div className="min-w-0">
            <dt className="text-xs font-medium text-tertiary">Bicicleta</dt>
            <dd className="mt-0.5 text-sm font-medium text-primary">
              {pedido.bicicleta.marca} {pedido.bicicleta.modelo}{" "}
              <span className="whitespace-nowrap font-normal text-tertiary">
                ({pedido.bicicleta.numeroSerie})
              </span>
              {pedido.bicicleta.observacoes !== null ? (
                <span className="mt-0.5 block text-xs font-normal text-tertiary">
                  {pedido.bicicleta.observacoes}
                </span>
              ) : null}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-tertiary">Mecânico</dt>
            <dd className="mt-0.5 text-sm font-medium text-primary">
              {pedido.mecanico === null ? (
                <span className="font-normal text-tertiary">Sem mecânico atribuído</span>
              ) : (
                pedido.mecanico.nome
              )}
            </dd>
          </div>

          <div className="min-w-0 sm:col-span-2 lg:col-span-4">
            <dt className="text-xs font-medium text-tertiary">Descrição da avaria</dt>
            <dd className="mt-0.5 text-sm text-secondary">{pedido.descricaoAvaria}</dd>
          </div>
        </dl>

        {datas.length > 0 ? (
          <dl className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-secondary pt-4 text-xs">
            {datas.map((data) => (
              <div key={data.rotulo} className="flex items-center gap-1.5">
                <dt className="font-medium text-tertiary">{data.rotulo}:</dt>
                <dd className="text-secondary">{formatarDataHora(data.valor)}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <details className="group border-t border-secondary" open={historicoAberto}>
        <summary className="flex cursor-pointer items-center gap-1.5 px-5 py-3.5 text-sm font-medium text-secondary transition duration-100 ease-linear hover:bg-primary_hover md:px-6">
          <ChevronRight
            className="size-4 text-fg-quaternary transition-transform duration-100 group-open:rotate-90"
            aria-hidden="true"
          />
          Histórico de progresso ({pedido.registosProgresso.length})
        </summary>
        <div className="px-5 pb-5 md:px-6">
          <HistoricoProgresso registos={pedido.registosProgresso} />
        </div>
      </details>

      {acoes}
    </article>
  );
}
