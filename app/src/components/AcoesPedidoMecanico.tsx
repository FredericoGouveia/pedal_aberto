"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import MensagemFeedback, { type TipoMensagem } from "@/components/MensagemFeedback";
import {
  CLASSE_ACOES_PEDIDO,
  CLASSE_BOTAO_PERIGO,
  CLASSE_BOTAO_PRIMARIO,
  CLASSE_BOTAO_SECUNDARIO,
  CLASSE_CAMPO,
  CLASSE_CONFIRMACAO,
  CLASSE_CONFIRMACAO_TEXTO,
  CLASSE_ETIQUETA,
  CLASSE_FORMULARIO,
  CLASSE_LINHA_ACOES,
  CLASSE_TEXTOAREA,
} from "@/components/estilos_ui";
import { chamarApi } from "@/components/resposta_api";
import type { EstadoPedido } from "@/lib/dominio/estado_pedido";

interface PropsAcoesPedidoMecanico {
  codigo: string;
  estado: EstadoPedido;
  mecanicoId: string;
}

interface Mensagem {
  tipo: TipoMensagem;
  texto: string;
}

type AcaoEmCurso = "iniciar" | "progresso" | "concluir" | null;

export default function AcoesPedidoMecanico({
  codigo,
  estado,
  mecanicoId,
}: PropsAcoesPedidoMecanico): ReactElement | null {
  const router = useRouter();
  const [acaoEmCurso, setAcaoEmCurso] = useState<AcaoEmCurso>(null);
  const [confirmarConclusao, setConfirmarConclusao] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  const podeIniciar = estado === "RECEBIDO";
  const podeAtualizarProgresso = estado === "EM_REPARACAO";
  const ocupado = acaoEmCurso !== null;

  if (!podeIniciar && !podeAtualizarProgresso && mensagem === null) {
    return null;
  }

  const idCampoProgresso = `progresso-${codigo}`;
  const caminhoPedido = `/api/pedidos/${encodeURIComponent(codigo)}`;

  async function iniciarReparacao(): Promise<void> {
    setMensagem(null);
    setAcaoEmCurso("iniciar");
    const resultado = await chamarApi(`${caminhoPedido}/iniciar`, { mecanicoId });
    setAcaoEmCurso(null);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({ tipo: "sucesso", texto: `Reparação do pedido ${codigo} iniciada.` });
    router.refresh();
  }

  async function aoRegistarProgresso(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const elementoFormulario = evento.currentTarget;
    const dados = new FormData(elementoFormulario);
    const descricao = String(dados.get("descricao") ?? "");

    setMensagem(null);
    setAcaoEmCurso("progresso");
    const resultado = await chamarApi(`${caminhoPedido}/progresso`, { mecanicoId, descricao });
    setAcaoEmCurso(null);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({ tipo: "sucesso", texto: "Registo de progresso acrescentado ao histórico." });
    elementoFormulario.reset();
    router.refresh();
  }

  async function concluirReparacao(): Promise<void> {
    setMensagem(null);
    setAcaoEmCurso("concluir");
    const resultado = await chamarApi(`${caminhoPedido}/concluir`, { mecanicoId });
    setAcaoEmCurso(null);
    setConfirmarConclusao(false);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({
      tipo: "sucesso",
      texto: `Reparação do pedido ${codigo} concluída. O pedido passou a Pronto para entrega.`,
    });
    router.refresh();
  }

  return (
    <div className={CLASSE_ACOES_PEDIDO}>
      {podeIniciar ? (
        <div className={CLASSE_LINHA_ACOES}>
          <button
            type="button"
            onClick={() => {
              void iniciarReparacao();
            }}
            disabled={ocupado}
            className={CLASSE_BOTAO_PRIMARIO}
          >
            {acaoEmCurso === "iniciar" ? "A iniciar…" : "Iniciar reparação"}
          </button>
        </div>
      ) : null}

      {podeAtualizarProgresso ? (
        <form onSubmit={aoRegistarProgresso} className={CLASSE_FORMULARIO}>
          <div className={CLASSE_CAMPO}>
            <label htmlFor={idCampoProgresso} className={CLASSE_ETIQUETA}>
              Novo registo de progresso
            </label>
            <textarea
              id={idCampoProgresso}
              name="descricao"
              required
              disabled={ocupado}
              className={CLASSE_TEXTOAREA}
              placeholder="O que foi feito na bicicleta"
            />
          </div>
          <div className={CLASSE_LINHA_ACOES}>
            <button type="submit" disabled={ocupado} className={CLASSE_BOTAO_PRIMARIO}>
              {acaoEmCurso === "progresso" ? "A guardar…" : "Registar progresso"}
            </button>
          </div>
        </form>
      ) : null}

      {podeAtualizarProgresso && !confirmarConclusao ? (
        <div className={CLASSE_LINHA_ACOES}>
          <button
            type="button"
            onClick={() => setConfirmarConclusao(true)}
            disabled={ocupado}
            className={CLASSE_BOTAO_PERIGO}
          >
            Concluir reparação
          </button>
        </div>
      ) : null}

      {confirmarConclusao ? (
        <div
          className={CLASSE_CONFIRMACAO}
          role="group"
          aria-label={`Confirmar conclusão do pedido ${codigo}`}
        >
          <p className={CLASSE_CONFIRMACAO_TEXTO}>
            Concluir a reparação do pedido {codigo}? O pedido passa a Pronto para entrega e já não aceita
            novos registos de progresso.
          </p>
          <div className={CLASSE_LINHA_ACOES}>
            <button
              type="button"
              onClick={() => {
                void concluirReparacao();
              }}
              disabled={ocupado}
              className={CLASSE_BOTAO_PERIGO}
            >
              {acaoEmCurso === "concluir" ? "A concluir…" : "Sim, concluir reparação"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmarConclusao(false)}
              disabled={ocupado}
              className={CLASSE_BOTAO_SECUNDARIO}
            >
              Voltar
            </button>
          </div>
        </div>
      ) : null}

      {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
    </div>
  );
}
