import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";
import AcoesPedidoRececao from "@/components/AcoesPedidoRececao";
import { Badge } from "@/components/base/badges/badges";
import CabecalhoEcra from "@/components/CabecalhoEcra";
import CartaoPedido from "@/components/CartaoPedido";
import EstadoVazio from "@/components/EstadoVazio";
import FiltrosPedidos from "@/components/FiltrosPedidos";
import FormularioRegistoBicicleta from "@/components/FormularioRegistoBicicleta";
import FormularioRegistoCliente from "@/components/FormularioRegistoCliente";
import FormularioRegistoPedido from "@/components/FormularioRegistoPedido";
import MensagemFeedback from "@/components/MensagemFeedback";
import { ORDEM_PADRAO, lerOrdemPedidos, ordenarPedidos } from "@/components/ordenacao_pedidos";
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
  const codigoFiltro = lerParametro(parametros.codigo);
  const ordem = lerOrdemPedidos(lerParametro(parametros.ordem));
  const temFiltros =
    codigoFiltro !== undefined ||
    estadoFiltro !== undefined ||
    mecanicoIdFiltro !== undefined ||
    bicicletaIdFiltro !== undefined;
  const mostrarOrdemNaUrl = ordem !== ORDEM_PADRAO;

  const pedidosResumo = listarPedidosResumo(baseDados, {
    estado: estadoFiltro,
    mecanicoId: mecanicoIdFiltro,
    bicicletaId: bicicletaIdFiltro,
  });
  const codigoPesquisa = codigoFiltro?.toUpperCase();
  const pedidosFiltrados =
    codigoPesquisa === undefined
      ? pedidosResumo
      : pedidosResumo.filter((pedido) => pedido.codigo.toUpperCase().includes(codigoPesquisa));
  const pedidos: PedidoDetalhado[] = ordenarPedidos(
    pedidosFiltrados.map((pedido) => consultarPedidoDetalhado(baseDados, pedido.codigo)),
    ordem,
  );

  const camposFiltro: CampoOculto[] = [
    codigoFiltro !== undefined ? { nome: "codigo", valor: codigoFiltro } : null,
    estadoFiltro !== undefined ? { nome: "estado", valor: estadoFiltro } : null,
    mecanicoIdFiltro !== undefined ? { nome: "mecanicoId", valor: mecanicoIdFiltro } : null,
    bicicletaIdFiltro !== undefined ? { nome: "bicicletaId", valor: bicicletaIdFiltro } : null,
    mostrarOrdemNaUrl ? { nome: "ordem", valor: ordem } : null,
  ].filter((campo): campo is CampoOculto => campo !== null);

  const parametrosLimpar = new URLSearchParams();
  if (rececionistaIdParametro !== undefined) {
    parametrosLimpar.set("rececionistaId", rececionistaIdParametro);
  }
  if (mostrarOrdemNaUrl) {
    parametrosLimpar.set("ordem", ordem);
  }
  const consultaLimpar = parametrosLimpar.toString();
  const enderecoLimparFiltros = consultaLimpar === "" ? "/rececao" : `/rececao?${consultaLimpar}`;

  return (
    <div className="flex flex-col gap-8">
      <CabecalhoEcra
        etiqueta="Perfil de teste · Rececionista"
        titulo="Receção"
        descricao="Registo de clientes, bicicletas e pedidos e acompanhamento das reparações, da entrada à entrega."
        acoes={
          rececionistaAtual !== null ? (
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
          ) : undefined
        }
      />

      {rececionistaAtual === null ? (
        <MensagemFeedback
          tipo="erro"
          texto="Não há rececionistas registados na base de dados. Confirme os dados iniciais com npm run db:reset."
        />
      ) : (
        <>
          <section aria-labelledby="titulo-registo" className="flex flex-col gap-4">
            <h2 id="titulo-registo" className="text-lg font-semibold text-primary">
              Registo
            </h2>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <FormularioRegistoCliente />
              <FormularioRegistoBicicleta clientes={clientes} />
              <FormularioRegistoPedido
                rececionistaId={rececionistaAtual.idFuncionario}
                bicicletas={bicicletas}
                clientes={clientes}
              />
            </div>
          </section>

          <section aria-labelledby="titulo-pedidos" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 id="titulo-pedidos" className="text-lg font-semibold text-primary">
                  Pedidos
                </h2>
                <Badge type="pill-color" size="sm" color="gray">
                  {pedidos.length}
                </Badge>
              </div>
              {temFiltros ? (
                <Link href={enderecoLimparFiltros} className="text-sm font-semibold text-brand-secondary hover:underline">
                  Limpar filtros
                </Link>
              ) : null}
            </div>

            <FiltrosPedidos
              key={`${codigoFiltro ?? ""}|${estadoFiltro ?? ""}|${mecanicoIdFiltro ?? ""}|${bicicletaIdFiltro ?? ""}|${ordem}`}
              filtros={{
                codigo: codigoFiltro ?? "",
                estado: estadoFiltro ?? "",
                mecanicoId: mecanicoIdFiltro ?? "",
                bicicletaId: bicicletaIdFiltro ?? "",
                ordem,
              }}
              mecanicos={mecanicos}
              bicicletas={bicicletas}
              clientes={clientes}
              rececionistaId={rececionistaIdParametro ?? ""}
            />

            {estadoInvalido ? (
              <MensagemFeedback
                tipo="erro"
                texto="O estado indicado no endereço não é válido e foi ignorado."
              />
            ) : null}

            {pedidos.length === 0 ? (
              <EstadoVazio
                titulo={temFiltros ? "Sem pedidos para estes filtros" : "Ainda não há pedidos"}
                descricao={
                  temFiltros
                    ? "Nenhum pedido corresponde aos filtros escolhidos. Ajuste os filtros ou limpe-os para ver todos."
                    : "Registe o primeiro pedido no formulário de registo. O código é gerado automaticamente."
                }
              />
            ) : (
              <div className="flex flex-col gap-4">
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
