"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactElement } from "react";
import {
  CLASSE_BOTAO_PRIMARIO,
  CLASSE_BOTAO_SECUNDARIO,
  CLASSE_CONTROLO,
  CLASSE_ETIQUETA,
} from "@/components/estilos_ui";
import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { Cliente } from "@/lib/dominio/cliente";
import { ESTADOS_PEDIDO, rotuloEstado, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { Mecanico } from "@/lib/dominio/funcionario";

export interface ValoresFiltrosPedidos {
  estado: EstadoPedido | "";
  mecanicoId: string;
  bicicletaId: string;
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
  const [estado, setEstado] = useState<string>(filtros.estado);
  const [mecanicoId, setMecanicoId] = useState(filtros.mecanicoId);
  const [bicicletaId, setBicicletaId] = useState(filtros.bicicletaId);
  const [aAtualizar, iniciarTransicao] = useTransition();

  const clientePorId = new Map(clientes.map((cliente) => [cliente.idCliente, cliente.nome]));
  const temFiltros = estado !== "" || mecanicoId !== "" || bicicletaId !== "";

  function construirEndereco(estadoFiltro: string, mecanicoFiltro: string, bicicletaFiltro: string): string {
    const parametros = new URLSearchParams();
    if (estadoFiltro !== "") {
      parametros.set("estado", estadoFiltro);
    }
    if (mecanicoFiltro !== "") {
      parametros.set("mecanicoId", mecanicoFiltro);
    }
    if (bicicletaFiltro !== "") {
      parametros.set("bicicletaId", bicicletaFiltro);
    }
    if (rececionistaId !== "") {
      parametros.set("rececionistaId", rececionistaId);
    }
    const consulta = parametros.toString();
    return consulta === "" ? "/rececao" : `/rececao?${consulta}`;
  }

  function aoSubmeter(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    const destino = construirEndereco(estado, mecanicoId, bicicletaId);
    iniciarTransicao(() => {
      router.push(destino);
    });
  }

  function aoLimpar(): void {
    setEstado("");
    setMecanicoId("");
    setBicicletaId("");
    const destino = construirEndereco("", "", "");
    iniciarTransicao(() => {
      router.push(destino);
    });
  }

  return (
    <form
      onSubmit={aoSubmeter}
      className="flex flex-wrap items-end gap-4 rounded-cartao border border-borda bg-superficie px-6 py-4"
      aria-busy={aAtualizar}
    >
      <div className="flex min-w-[11rem] flex-1 basis-[11rem] flex-col gap-1">
        <label htmlFor="filtro-estado" className={CLASSE_ETIQUETA}>
          Estado
        </label>
        <select
          id="filtro-estado"
          name="estado"
          value={estado}
          onChange={(evento) => setEstado(evento.target.value)}
          className={CLASSE_CONTROLO}
        >
          <option value="">Todos os estados</option>
          {ESTADOS_PEDIDO.map((estadoPedido) => (
            <option key={estadoPedido} value={estadoPedido}>
              {rotuloEstado(estadoPedido)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-w-[11rem] flex-1 basis-[11rem] flex-col gap-1">
        <label htmlFor="filtro-mecanico" className={CLASSE_ETIQUETA}>
          Mecânico
        </label>
        <select
          id="filtro-mecanico"
          name="mecanicoId"
          value={mecanicoId}
          onChange={(evento) => setMecanicoId(evento.target.value)}
          className={CLASSE_CONTROLO}
        >
          <option value="">Todos os mecânicos</option>
          {mecanicos.map((mecanico) => (
            <option key={mecanico.idFuncionario} value={mecanico.idFuncionario}>
              {mecanico.nome}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-w-[11rem] flex-1 basis-[11rem] flex-col gap-1">
        <label htmlFor="filtro-bicicleta" className={CLASSE_ETIQUETA}>
          Bicicleta
        </label>
        <select
          id="filtro-bicicleta"
          name="bicicletaId"
          value={bicicletaId}
          onChange={(evento) => setBicicletaId(evento.target.value)}
          className={CLASSE_CONTROLO}
        >
          <option value="">Todas as bicicletas</option>
          {bicicletas.map((bicicleta) => (
            <option key={bicicleta.idBicicleta} value={bicicleta.idBicicleta}>
              {bicicleta.marca} {bicicleta.modelo} — {bicicleta.numeroSerie} (
              {clientePorId.get(bicicleta.clienteId) ?? bicicleta.clienteId})
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={aAtualizar} className={CLASSE_BOTAO_PRIMARIO}>
          {aAtualizar ? "A filtrar…" : "Filtrar"}
        </button>
        <button
          type="button"
          onClick={aoLimpar}
          disabled={aAtualizar || !temFiltros}
          className={CLASSE_BOTAO_SECUNDARIO}
        >
          Limpar filtros
        </button>
      </div>
    </form>
  );
}
