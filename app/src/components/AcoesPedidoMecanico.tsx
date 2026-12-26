"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";
import { TextArea } from "@/components/base/textarea/textarea";
import { useFeedbackTemporario } from "@/components/feedback_temporario";
import MensagemFeedback from "@/components/MensagemFeedback";
import { chamarApi } from "@/components/resposta_api";
import type { EstadoPedido } from "@/lib/dominio/estado_pedido";

interface PropsAcoesPedidoMecanico {
  codigo: string;
  estado: EstadoPedido;
  mecanicoId: string;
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
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const { mensagem, mostrarMensagem, fecharMensagem } = useFeedbackTemporario();

  const podeIniciar = estado === "RECEBIDO";
  const podeAtualizarProgresso = estado === "EM_REPARACAO";
  const ocupado = acaoEmCurso !== null;

  if (!podeIniciar && !podeAtualizarProgresso && mensagem === null) {
    return null;
  }

  const caminhoPedido = `/api/pedidos/${encodeURIComponent(codigo)}`;

  async function iniciarReparacao(): Promise<void> {
    fecharMensagem();
    setAcaoEmCurso("iniciar");
    const resultado = await chamarApi(`${caminhoPedido}/iniciar`, { mecanicoId });
    setAcaoEmCurso(null);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", `Reparação do pedido ${codigo} iniciada.`);
    router.refresh();
  }

  async function aoRegistarProgresso(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const elementoFormulario = evento.currentTarget;
    const dados = new FormData(elementoFormulario);
    const descricao = String(dados.get("descricao") ?? "");

    fecharMensagem();
    setAcaoEmCurso("progresso");
    const resultado = await chamarApi(`${caminhoPedido}/progresso`, { mecanicoId, descricao });
    setAcaoEmCurso(null);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", "Registo de progresso acrescentado ao histórico.");
    setVersaoFormulario((versao) => versao + 1);
    router.refresh();
  }

  async function concluirReparacao(): Promise<void> {
    fecharMensagem();
    setAcaoEmCurso("concluir");
    const resultado = await chamarApi(`${caminhoPedido}/concluir`, { mecanicoId });
    setAcaoEmCurso(null);
    setConfirmarConclusao(false);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", `Reparação do pedido ${codigo} concluída. O pedido passou a Pronto para entrega.`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4 border-t border-secondary bg-secondary px-5 py-4 md:px-6">
      {podeIniciar ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            size="sm"
            isLoading={acaoEmCurso === "iniciar"}
            showTextWhileLoading
            isDisabled={ocupado && acaoEmCurso !== "iniciar"}
            onClick={() => {
              void iniciarReparacao();
            }}
          >
            Iniciar reparação
          </Button>
        </div>
      ) : null}

      {podeAtualizarProgresso ? (
        <form key={versaoFormulario} onSubmit={aoRegistarProgresso} className="flex flex-col gap-3">
          <TextArea
            name="descricao"
            label="Novo registo de progresso"
            placeholder="O que foi feito na bicicleta"
            rows={2}
            isRequired
          />
          <div>
            <Button
              type="submit"
              size="sm"
              color="secondary"
              isLoading={acaoEmCurso === "progresso"}
              showTextWhileLoading
              isDisabled={ocupado && acaoEmCurso !== "progresso"}
            >
              Registar progresso
            </Button>
          </div>
        </form>
      ) : null}

      {podeAtualizarProgresso && !confirmarConclusao ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            size="sm"
            color="primary"
            onClick={() => setConfirmarConclusao(true)}
            isDisabled={ocupado}
          >
            Concluir reparação
          </Button>
        </div>
      ) : null}

      {confirmarConclusao ? (
        <div
          role="group"
          aria-label={`Confirmar conclusão do pedido ${codigo}`}
          className="flex flex-col gap-3 rounded-lg border border-secondary bg-primary p-4 shadow-xs"
        >
          <p className="text-sm text-secondary">
            Concluir a reparação do pedido {codigo}? O pedido passa a Pronto para entrega e já não aceita
            novos registos de progresso.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="sm"
              color="primary"
              isLoading={acaoEmCurso === "concluir"}
              showTextWhileLoading
              isDisabled={ocupado && acaoEmCurso !== "concluir"}
              onClick={() => {
                void concluirReparacao();
              }}
            >
              Sim, concluir reparação
            </Button>
            <Button
              type="button"
              size="sm"
              color="secondary"
              onClick={() => setConfirmarConclusao(false)}
              isDisabled={ocupado}
            >
              Voltar
            </Button>
          </div>
        </div>
      ) : null}

      {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
    </div>
  );
}
