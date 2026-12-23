"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactElement } from "react";
import MensagemFeedback, { type TipoMensagem } from "@/components/MensagemFeedback";
import {
  CLASSE_ACOES,
  CLASSE_BLOCO,
  CLASSE_BOTAO_PRIMARIO,
  CLASSE_CAMPO,
  CLASSE_CONTROLO,
  CLASSE_DESCRICAO_BLOCO,
  CLASSE_ETIQUETA,
  CLASSE_FORMULARIO,
  CLASSE_TEXTOAREA,
  CLASSE_TITULO_BLOCO,
} from "@/components/estilos_ui";
import { chamarApi } from "@/components/resposta_api";
import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { Cliente } from "@/lib/dominio/cliente";

interface PropsFormularioRegistoPedido {
  rececionistaId: string | null;
  bicicletas: Bicicleta[];
  clientes: Cliente[];
}

interface Mensagem {
  tipo: TipoMensagem;
  texto: string;
}

interface PedidoCriadoApi {
  codigo: string;
}

export default function FormularioRegistoPedido({
  rececionistaId,
  bicicletas,
  clientes,
}: PropsFormularioRegistoPedido): ReactElement {
  const router = useRouter();
  const [aEnviar, setAEnviar] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  const clientePorId = useMemo(
    () => new Map(clientes.map((cliente) => [cliente.idCliente, cliente.nome])),
    [clientes],
  );

  async function aoSubmeter(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (rececionistaId === null) {
      return;
    }
    const elementoFormulario = evento.currentTarget;
    const dados = new FormData(elementoFormulario);
    const corpo = {
      bicicletaId: String(dados.get("bicicletaId") ?? ""),
      rececionistaId,
      descricaoAvaria: String(dados.get("descricaoAvaria") ?? ""),
    };

    setMensagem(null);
    setAEnviar(true);
    const resultado = await chamarApi<PedidoCriadoApi>("/api/pedidos", corpo);
    setAEnviar(false);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({
      tipo: "sucesso",
      texto: `Pedido registado com o código ${resultado.dados.codigo}. Comunique o código ao cliente para consulta.`,
    });
    elementoFormulario.reset();
    router.refresh();
  }

  return (
    <section className={CLASSE_BLOCO} aria-labelledby="titulo-registar-pedido">
      <h3 id="titulo-registar-pedido" className={CLASSE_TITULO_BLOCO}>
        Registar pedido
      </h3>
      {rececionistaId === null ? (
        <p className={CLASSE_DESCRICAO_BLOCO}>
          Não há rececionistas registados na base de dados. Não é possível registar pedidos.
        </p>
      ) : bicicletas.length === 0 ? (
        <p className={CLASSE_DESCRICAO_BLOCO}>
          Ainda não há bicicletas registadas. Registe primeiro o cliente e a bicicleta.
        </p>
      ) : (
        <>
          <p className={CLASSE_DESCRICAO_BLOCO}>
            Pedido para uma bicicleta registada. O código é gerado automaticamente no formato PA-AAAA-NNNN.
          </p>
          <form onSubmit={aoSubmeter} className={CLASSE_FORMULARIO} aria-busy={aEnviar}>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="pedido-bicicleta" className={CLASSE_ETIQUETA}>
                Bicicleta
              </label>
              <select id="pedido-bicicleta" name="bicicletaId" required className={CLASSE_CONTROLO}>
                <option value="">Escolher bicicleta</option>
                {bicicletas.map((bicicleta) => (
                  <option key={bicicleta.idBicicleta} value={bicicleta.idBicicleta}>
                    {bicicleta.marca} {bicicleta.modelo} — {bicicleta.numeroSerie} ·{" "}
                    {clientePorId.get(bicicleta.clienteId) ?? bicicleta.clienteId}
                  </option>
                ))}
              </select>
            </div>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="pedido-descricao-avaria" className={CLASSE_ETIQUETA}>
                Descrição da avaria
              </label>
              <textarea
                id="pedido-descricao-avaria"
                name="descricaoAvaria"
                required
                className={CLASSE_TEXTOAREA}
                placeholder="O que o cliente indicou sobre a avaria"
              />
            </div>
            <div className={CLASSE_ACOES}>
              <button type="submit" disabled={aEnviar} className={CLASSE_BOTAO_PRIMARIO}>
                {aEnviar ? "A registar…" : "Registar pedido"}
              </button>
            </div>
            {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
          </form>
        </>
      )}
    </section>
  );
}
