import type { Metadata } from "next";
import type { ReactElement } from "react";
import AcoesPedidoRececao from "@/components/AcoesPedidoRececao";
import CabecalhoEcra from "@/components/CabecalhoEcra";
import CartaoPedido from "@/components/CartaoPedido";
import FiltrosPedidos from "@/components/FiltrosPedidos";
import FormularioRegistoBicicleta from "@/components/FormularioRegistoBicicleta";
import FormularioRegistoCliente from "@/components/FormularioRegistoCliente";
import FormularioRegistoPedido from "@/components/FormularioRegistoPedido";
import SeletorFuncionario, { type CampoOculto } from "@/components/SeletorFuncionario";
import { lerParametro, type ValorParametro } from "@/components/parametros_url";
import { eEstadoPedido, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { PedidoDetalhado } from "@/lib/dominio/pedido_consulta";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarBicicletas } from "@/lib/servicos/servico_bicicletas";
import { listarClientes } from "@/lib/servicos/servico_clientes";
import { listarFuncionarios, listarMecanicos } from "@/lib/servicos/servico_funcionarios";
import { consultarPedidoDetalhado, listarPedidosResumo } from "@/lib/servicos/servico_pedidos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Receção",
};

interface PropsPaginaRececao {
  searchParams: Promise<Record<string, ValorParametro>>;
}

export default async function PaginaRececao({ searchParams }: PropsPaginaRececao): Promise<ReactElement> {
  const parametros = await searchParams;
  const baseDados = obterBaseDados();

  const rececionistas = listarFuncionarios(baseDados, "RECECIONISTA");
  const mecanicos = listarMecanicos(baseDados);
  const clientes = listarClientes(baseDados);
  const bicicletas = listarBicicletas(baseDados);

  const rececionistaIdParametro = lerParametro(parametros.rececionistaId);
  const rececionistaAtual =
    rececionistas.find((rececionista) => rececionista.idFuncionario === rececionistaIdParametro) ??
    rececionistas[0] ??
    null;

  const estadoParametro = lerParametro(parametros.estado);
  const estadoFiltro: EstadoPedido | undefined =
    estadoParametro !== undefined && eEstadoPedido(estadoParametro) ? estadoParametro : undefined;
  const estadoInvalido = estadoParametro !== undefined && estadoFiltro === undefined;
  const mecanicoIdFiltro = lerParametro(parametros.mecanicoId);
  const bicicletaIdFiltro = lerParametro(parametros.bicicletaId);
  const temFiltros =
    estadoFiltro !== undefined || mecanicoIdFiltro !== undefined || bicicletaIdFiltro !== undefined;

  const pedidosResumo = listarPedidosResumo(baseDados, {
    estado: estadoFiltro,
    mecanicoId: mecanicoIdFiltro,
    bicicletaId: bicicletaIdFiltro,
  });
  const pedidos: PedidoDetalhado[] = pedidosResumo.map((pedido) =>
    consultarPedidoDetalhado(baseDados, pedido.codigo),
  );

  const camposFiltro: CampoOculto[] = [
    estadoFiltro !== undefined ? { nome: "estado", valor: estadoFiltro } : null,
    mecanicoIdFiltro !== undefined ? { nome: "mecanicoId", valor: mecanicoIdFiltro } : null,
    bicicletaIdFiltro !== undefined ? { nome: "bicicletaId", valor: bicicletaIdFiltro } : null,
  ].filter((campo): campo is CampoOculto => campo !== null);

  return (
    <div>
      <CabecalhoEcra
        etiqueta="Perfil de teste · Rececionista"
        titulo="Receção"
        descricao="Registo de clientes, bicicletas e pedidos e acompanhamento das reparações, da entrada à entrega."
      />

      {rececionistaAtual === null ? (
        <p className="rounded-cartao bg-perigo-clara p-4 text-perigo-escura">
          Não há rececionistas registados na base de dados. Confirme os dados iniciais com npm run db:reset.
        </p>
      ) : (
        <>
          <section className="mb-10" aria-labelledby="titulo-posto">
            <h2 id="titulo-posto" className="mb-2">
              Posto de atendimento
            </h2>
            <SeletorFuncionario
              acao="/rececao"
              nomeCampo="rececionistaId"
              rotulo="Rececionista"
              funcionarios={rececionistas.map((rececionista) => ({
                idFuncionario: rececionista.idFuncionario,
                nome: rececionista.nome,
              }))}
              selecionadoId={rececionistaAtual.idFuncionario}
              camposOcultos={camposFiltro}
            />
          </section>

          <section className="mb-10" aria-labelledby="titulo-registo">
            <h2 id="titulo-registo" className="mb-2">
              Registo
            </h2>
            <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(17rem,1fr))] items-start gap-4">
              <FormularioRegistoCliente />
              <FormularioRegistoBicicleta clientes={clientes} />
              <FormularioRegistoPedido
                rececionistaId={rececionistaAtual.idFuncionario}
                bicicletas={bicicletas}
                clientes={clientes}
              />
            </div>
          </section>

          <section className="mb-10" aria-labelledby="titulo-pedidos">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
              <h2 id="titulo-pedidos" className="m-0">
                Pedidos
              </h2>
              <p className="m-0 text-sm text-texto-suave">
                {pedidos.length === 1 ? "1 pedido" : `${pedidos.length} pedidos`}
              </p>
            </div>

            <FiltrosPedidos
              key={`${estadoFiltro ?? ""}|${mecanicoIdFiltro ?? ""}|${bicicletaIdFiltro ?? ""}`}
              filtros={{
                estado: estadoFiltro ?? "",
                mecanicoId: mecanicoIdFiltro ?? "",
                bicicletaId: bicicletaIdFiltro ?? "",
              }}
              mecanicos={mecanicos}
              bicicletas={bicicletas}
              clientes={clientes}
              rececionistaId={rececionistaIdParametro ?? ""}
            />

            {estadoInvalido ? (
              <p className="mt-2 text-sm text-perigo-escura" role="status">
                O estado indicado no endereço não é válido e foi ignorado.
              </p>
            ) : null}

            {pedidos.length === 0 ? (
              <p className="mt-4 rounded-cartao border border-dashed border-borda bg-superficie p-6 text-center text-texto-suave">
                {temFiltros
                  ? "Nenhum pedido corresponde aos filtros escolhidos."
                  : "Ainda não há pedidos registados."}
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-4">
                {pedidos.map((pedido) => (
                  <CartaoPedido
                    key={pedido.codigo}
                    pedido={pedido}
                    mostrarContacto
                    acoes={
                      <AcoesPedidoRececao
                        codigo={pedido.codigo}
                        estado={pedido.estado}
                        mecanicoId={pedido.mecanicoId}
                        mecanicos={mecanicos}
                      />
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
