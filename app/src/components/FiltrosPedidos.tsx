"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";
import { ORDEM_PADRAO, type OrdemPedidos } from "@/components/ordenacao_pedidos";
import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { Cliente } from "@/lib/dominio/cliente";
import { ESTADOS_PEDIDO, rotuloEstado, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { Mecanico } from "@/lib/dominio/funcionario";

export interface ValoresFiltrosPedidos {
  codigo: string;
  estado: EstadoPedido | "";
  mecanicoId: string;
  bicicletaId: string;
  ordem: OrdemPedidos;
}

interface PropsFiltrosPedidos {
  filtros: ValoresFiltrosPedidos;
  mecanicos: Mecanico[];
  bicicletas: Bicicleta[];
  clientes: Cliente[];
  rececionistaId: string;
}

export default function FiltrosPedidos({
  filtros,
  mecanicos,
  bicicletas,
  clientes,
  rececionistaId,
}: PropsFiltrosPedidos): ReactElement {
  const router = useRouter();
  const [codigo, setCodigo] = useState<string>(filtros.codigo);
  const [estado, setEstado] = useState<string>(filtros.estado);
  const [mecanicoId, setMecanicoId] = useState(filtros.mecanicoId);
  const [bicicletaId, setBicicletaId] = useState(filtros.bicicletaId);
  const [ordem, setOrdem] = useState<OrdemPedidos>(filtros.ordem);
  const [aAtualizar, iniciarTransicao] = useTransition();

  const clientePorId = new Map(clientes.map((cliente) => [cliente.idCliente, cliente.nome]));
  const temFiltros = codigo.trim() !== "" || estado !== "" || mecanicoId !== "" || bicicletaId !== "";

  function construirEndereco(
    codigoFiltro: string,
    estadoFiltro: string,
    mecanicoFiltro: string,
    bicicletaFiltro: string,
    ordemEscolhida: OrdemPedidos,
  ): string {
    const parametros = new URLSearchParams();
    const codigoLimpo = codigoFiltro.trim();
    if (codigoLimpo !== "") {
      parametros.set("codigo", codigoLimpo);
    }
    if (estadoFiltro !== "") {
      parametros.set("estado", estadoFiltro);
    }
    if (mecanicoFiltro !== "") {
      parametros.set("mecanicoId", mecanicoFiltro);
    }
    if (bicicletaFiltro !== "") {
      parametros.set("bicicletaId", bicicletaFiltro);
    }
    if (ordemEscolhida !== ORDEM_PADRAO) {
      parametros.set("ordem", ordemEscolhida);
    }
    if (rececionistaId !== "") {
      parametros.set("rececionistaId", rececionistaId);
    }
    const consulta = parametros.toString();
    return consulta === "" ? "/rececao" : `/rececao?${consulta}`;
  }

  function aoSubmeter(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const destino = construirEndereco(codigo, estado, mecanicoId, bicicletaId, ordem);
    iniciarTransicao(() => {
      router.push(destino, { scroll: false });
    });
  }

  function aoMudarOrdem(novaOrdem: string): void {
    const ordemEscolhida: OrdemPedidos = novaOrdem === "antigos" ? "antigos" : ORDEM_PADRAO;
    setOrdem(ordemEscolhida);
    const destino = construirEndereco(codigo, estado, mecanicoId, bicicletaId, ordemEscolhida);
    iniciarTransicao(() => {
      router.push(destino, { scroll: false });
    });
  }

  function aoLimpar(): void {
    setCodigo("");
    setEstado("");
    setMecanicoId("");
    setBicicletaId("");
    const destino = construirEndereco("", "", "", "", ordem);
    iniciarTransicao(() => {
      router.push(destino, { scroll: false });
    });
  }

  return (
    <form
      onSubmit={aoSubmeter}
      aria-busy={aAtualizar}
      className="rounded-xl border border-secondary bg-primary p-4 shadow-xs sm:p-5"
    >
      <div className="mb-4 max-w-md">
        <Input
          label="Pesquisar por código"
          name="codigo"
          placeholder="PA-2026-0001"
          value={codigo}
          onChange={setCodigo}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NativeSelect
          label="Estado"
          name="estado"
          value={estado}
          onChange={(evento) => setEstado(evento.target.value)}
          options={[
            { label: "Todos os estados", value: "" },
            ...ESTADOS_PEDIDO.map((estadoPedido) => ({ label: rotuloEstado(estadoPedido), value: estadoPedido })),
          ]}
        />
        <NativeSelect
          label="Mecânico"
          name="mecanicoId"
          value={mecanicoId}
          onChange={(evento) => setMecanicoId(evento.target.value)}
          options={[
            { label: "Todos os mecânicos", value: "" },
            ...mecanicos.map((mecanico) => ({ label: mecanico.nome, value: mecanico.idFuncionario })),
          ]}
        />
        <NativeSelect
          label="Bicicleta"
          name="bicicletaId"
          value={bicicletaId}
          onChange={(evento) => setBicicletaId(evento.target.value)}
          options={[
            { label: "Todas as bicicletas", value: "" },
            ...bicicletas.map((bicicleta) => ({
              label: `${bicicleta.marca} ${bicicleta.modelo} — ${bicicleta.numeroSerie} (${
                clientePorId.get(bicicleta.clienteId) ?? bicicleta.clienteId
              })`,
              value: bicicleta.idBicicleta,
            })),
          ]}
        />
        <NativeSelect
          label="Ordenar por data"
          name="ordem"
          value={ordem}
          onChange={(evento) => aoMudarOrdem(evento.target.value)}
          options={[
            { label: "Mais recentes primeiro", value: "recentes" },
            { label: "Mais antigos primeiro", value: "antigos" },
          ]}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" color="secondary" size="sm" isLoading={aAtualizar} showTextWhileLoading>
          Filtrar
        </Button>
        <Button type="button" color="tertiary" size="sm" onClick={aoLimpar} isDisabled={aAtualizar || !temFiltros}>
          Limpar filtros
        </Button>
      </div>
    </form>
  );
}
