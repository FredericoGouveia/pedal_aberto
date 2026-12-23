import type { Metadata } from "next";
import type { ReactElement } from "react";
import AcoesPedidoMecanico from "@/components/AcoesPedidoMecanico";
import CabecalhoEcra from "@/components/CabecalhoEcra";
import CartaoPedido from "@/components/CartaoPedido";
import SeletorFuncionario from "@/components/SeletorFuncionario";
import { lerParametro, type ValorParametro } from "@/components/parametros_url";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarMecanicos } from "@/lib/servicos/servico_funcionarios";
import { consultarPedidoDetalhado, listarPedidosResumo } from "@/lib/servicos/servico_pedidos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mecânico",
};

interface PropsPaginaMecanico {
  searchParams: Promise<Record<string, ValorParametro>>;
}

export default async function PaginaMecanico({ searchParams }: PropsPaginaMecanico): Promise<ReactElement> {
  const parametros = await searchParams;
  const baseDados = obterBaseDados();

  const mecanicos = listarMecanicos(baseDados);
  const mecanicoIdParametro = lerParametro(parametros.mecanicoId);
  const mecanicoAtual =
    mecanicos.find((mecanico) => mecanico.idFuncionario === mecanicoIdParametro) ?? mecanicos[0] ?? null;

  if (mecanicoAtual === null) {
    return (
      <div>
        <CabecalhoEcra
          etiqueta="Perfil de teste · Mecânico"
          titulo="Mecânico"
          descricao="Pedidos atribuídos e atualizações do progresso da reparação."
        />
        <p className="rounded-cartao bg-perigo-clara p-4 text-perigo-escura">
          Não há mecânicos registados na base de dados. Confirme os dados iniciais com npm run db:reset.
        </p>
      </div>
    );
  }

  const pedidosResumo = listarPedidosResumo(baseDados, { mecanicoId: mecanicoAtual.idFuncionario });
  const pedidos: PedidoDetalhado[] = pedidosResumo.map((pedido) =>
    consultarPedidoDetalhado(baseDados, pedido.codigo),
  );

  return (
    <div>
      <CabecalhoEcra
        etiqueta="Perfil de teste · Mecânico"
        titulo="Mecânico"
        descricao="Pedidos atribuídos a cada mecânico, com o início, o progresso e a conclusão da reparação."
      />

      <section className="mb-10" aria-labelledby="titulo-mecanico">
        <h2 id="titulo-mecanico" className="mb-2">
          Mecânico em serviço
        </h2>
        <SeletorFuncionario
          acao="/mecanico"
          nomeCampo="mecanicoId"
          rotulo="Mecânico"
          funcionarios={mecanicos.map((mecanico) => ({
            idFuncionario: mecanico.idFuncionario,
            nome: mecanico.nome,
          }))}
          selecionadoId={mecanicoAtual.idFuncionario}
        />
      </section>

      <section className="mb-10" aria-labelledby="titulo-atribuidos">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 id="titulo-atribuidos" className="m-0">
            Pedidos atribuídos
          </h2>
          <p className="m-0 text-sm text-texto-suave">
            {pedidos.length === 1 ? "1 pedido" : `${pedidos.length} pedidos`}
          </p>
        </div>
        <p className="mb-4 mt-0 text-sm text-texto-suave">
          Só é possível iniciar, registar progresso ou concluir os pedidos atribuídos a {mecanicoAtual.nome}.
        </p>

        {pedidos.length === 0 ? (
          <p className="mt-4 rounded-cartao border border-dashed border-borda bg-superficie p-6 text-center text-texto-suave">
            Não tem pedidos atribuídos de momento.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {pedidos.map((pedido) => (
              <CartaoPedido
                key={pedido.codigo}
                pedido={pedido}
                historicoAberto={pedido.estado === "EM_REPARACAO"}
                acoes={
                  <AcoesPedidoMecanico
                    codigo={pedido.codigo}
                    estado={pedido.estado}
                    mecanicoId={mecanicoAtual.idFuncionario}
                  />
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
