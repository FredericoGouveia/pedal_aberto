import { Tool02 } from "@untitledui/icons";
import type { Metadata } from "next";
import type { ReactElement } from "react";
import AcoesPedidoMecanico from "@/components/AcoesPedidoMecanico";
import { Badge } from "@/components/base/badges/badges";
import CabecalhoEcra from "@/components/CabecalhoEcra";
import CartaoPedido from "@/components/CartaoPedido";
import EstadoVazio from "@/components/EstadoVazio";
import MensagemFeedback from "@/components/MensagemFeedback";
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
      <div className="flex flex-col gap-8">
        <CabecalhoEcra
          etiqueta="Perfil de teste · Mecânico"
          titulo="Mecânico"
          descricao="Pedidos atribuídos e atualizações do progresso da reparação."
        />
        <MensagemFeedback
          tipo="erro"
          texto="Não há mecânicos registados na base de dados. Confirme os dados iniciais com npm run db:reset."
        />
      </div>
    );
  }

  const pedidosResumo = listarPedidosResumo(baseDados, { mecanicoId: mecanicoAtual.idFuncionario });
  const pedidos: PedidoDetalhado[] = pedidosResumo.map((pedido) =>
    consultarPedidoDetalhado(baseDados, pedido.codigo),
  );

  return (
    <div className="flex flex-col gap-8">
      <CabecalhoEcra
        etiqueta="Perfil de teste · Mecânico"
        titulo="Mecânico"
        descricao="Pedidos atribuídos a cada mecânico, com o início, o progresso e a conclusão da reparação."
        acoes={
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
        }
      />

      <section aria-labelledby="titulo-atribuidos" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 id="titulo-atribuidos" className="text-lg font-semibold text-primary">
              Pedidos atribuídos
            </h2>
            <Badge type="pill-color" size="sm" color="gray">
              {pedidos.length}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-tertiary">
          Só é possível iniciar, registar progresso ou concluir os pedidos atribuídos a {mecanicoAtual.nome}.
        </p>

        {pedidos.length === 0 ? (
          <EstadoVazio
            titulo="Sem pedidos atribuídos"
            descricao="Não tem pedidos atribuídos de momento. Escolha outro mecânico ou aguarde uma nova atribuição."
            icone={Tool02}
          />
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
