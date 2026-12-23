import type { ReactElement, ReactNode } from "react";
import { formatarDataHora } from "@/components/datas_ecra";
import EstadoBadge from "@/components/EstadoBadge";
import HistoricoProgresso from "@/components/HistoricoProgresso";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";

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
      className="flex flex-col gap-4 rounded-cartao border border-borda bg-superficie p-6 shadow-cartao"
      aria-labelledby={idTitulo}
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h3 id={idTitulo} className="m-0 font-mono text-[1.05rem] font-bold tracking-[0.02em]">
          {pedido.codigo}
        </h3>
        <EstadoBadge estado={pedido.estado} />
        <span className="text-sm text-texto-suave">Entrada: {formatarDataHora(pedido.dataEntrada)}</span>
      </header>

      <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-x-6 gap-y-4">
        {mostrarCliente ? (
          <div className="min-w-0">
            <dt className="mb-0.5 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-texto-suave">Cliente</dt>
            <dd className="m-0">
              {pedido.cliente.nome}
              {mostrarContacto ? ` · ${pedido.cliente.telefone}` : ""}
            </dd>
          </div>
        ) : null}
        <div className="min-w-0">
          <dt className="mb-0.5 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-texto-suave">Bicicleta</dt>
          <dd className="m-0">
            {pedido.bicicleta.marca} {pedido.bicicleta.modelo}{" "}
            <span className="whitespace-nowrap text-sm text-texto-suave">({pedido.bicicleta.numeroSerie})</span>
            {pedido.bicicleta.observacoes !== null ? (
              <span className="block text-sm text-texto-suave">{pedido.bicicleta.observacoes}</span>
            ) : null}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-0.5 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-texto-suave">Mecânico</dt>
          <dd className="m-0">{pedido.mecanico === null ? "Sem mecânico atribuído" : pedido.mecanico.nome}</dd>
        </div>
        <div className="col-span-full min-w-0">
          <dt className="mb-0.5 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-texto-suave">
            Descrição da avaria
          </dt>
          <dd className="m-0">{pedido.descricaoAvaria}</dd>
        </div>
      </dl>

      {datas.length > 0 ? (
        <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-sm text-texto-suave">
          {datas.map((data) => (
            <span key={data.rotulo}>
              <span className="font-semibold">{data.rotulo}:</span> {formatarDataHora(data.valor)}
            </span>
          ))}
        </p>
      ) : null}

      <details className="border-t border-dashed border-borda pt-4" open={historicoAberto}>
        <summary className="cursor-pointer text-[0.92rem] font-bold text-primaria-escura">
          Histórico de progresso ({pedido.registosProgresso.length})
        </summary>
        <HistoricoProgresso registos={pedido.registosProgresso} />
      </details>

      {acoes}
    </article>
  );
}
