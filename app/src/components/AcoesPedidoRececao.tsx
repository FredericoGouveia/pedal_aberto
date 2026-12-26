"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { useFeedbackTemporario } from "@/components/feedback_temporario";
import MensagemFeedback from "@/components/MensagemFeedback";
import { chamarApi } from "@/components/resposta_api";
import { estadoEmAberto, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { Mecanico } from "@/lib/dominio/funcionario";

interface PropsAcoesPedidoRececao {
  codigo: string;
  estado: EstadoPedido;
  mecanicoId: string | null;
  mecanicos: Mecanico[];
}


type AcaoEmCurso = "atribuir" | "cancelar" | "entregar" | null;
type Confirmacao = "cancelar" | "entregar" | null;

export default function AcoesPedidoRececao({
  codigo,
  estado,
  mecanicoId,
  mecanicos,
}: PropsAcoesPedidoRececao): ReactElement | null {
  const router = useRouter();
  const [mecanicoEscolhido, setMecanicoEscolhido] = useState(mecanicoId ?? "");
  const [acaoEmCurso, setAcaoEmCurso] = useState<AcaoEmCurso>(null);
  const [confirmacao, setConfirmacao] = useState<Confirmacao>(null);
  const { mensagem, mostrarMensagem, fecharMensagem } = useFeedbackTemporario();

  const podeAtribuir = estadoEmAberto(estado);
  const podeCancelar = estado === "RECEBIDO";
  const podeEntregar = estado === "PRONTO_PARA_ENTREGA";
  const ocupado = acaoEmCurso !== null;

  if (!podeAtribuir && !podeCancelar && !podeEntregar && mensagem === null) {
    return null;
  }

  const caminhoPedido = `/api/pedidos/${encodeURIComponent(codigo)}`;

  async function aoAtribuir(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (mecanicoEscolhido === "") {
      mostrarMensagem("erro", "Escolha um mecânico para atribuir ao pedido.");
      return;
    }
    fecharMensagem();
    setAcaoEmCurso("atribuir");
    const resultado = await chamarApi(`${caminhoPedido}/atribuir`, { mecanicoId: mecanicoEscolhido });
    setAcaoEmCurso(null);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    const mecanico = mecanicos.find((elemento) => elemento.idFuncionario === mecanicoEscolhido);
    mostrarMensagem("sucesso", `Mecânico ${mecanico?.nome ?? mecanicoEscolhido} atribuído ao pedido ${codigo}.`);
    router.refresh();
  }

  async function executarAcao(acao: "cancelar" | "entregar"): Promise<void> {
    fecharMensagem();
    setAcaoEmCurso(acao);
    const resultado = await chamarApi(`${caminhoPedido}/${acao}`);
    setAcaoEmCurso(null);
    setConfirmacao(null);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", acao === "cancelar"
          ? `Pedido ${codigo} cancelado.`
          : `Entrega do pedido ${codigo} registada. O pedido está Entregue.`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4 border-t border-secondary bg-secondary px-5 py-4 md:px-6">
      {podeAtribuir && mecanicos.length > 0 ? (
        <form onSubmit={aoAtribuir} className="flex flex-wrap items-end gap-3">
          <NativeSelect
            name="mecanicoId"
            label="Atribuir a"
            size="sm"
            required
            className="w-56"
            value={mecanicoEscolhido}
            onChange={(evento) => setMecanicoEscolhido(evento.target.value)}
            options={[
              { label: "Escolher mecânico", value: "" },
              ...mecanicos.map((mecanico) => ({ label: mecanico.nome, value: mecanico.idFuncionario })),
            ]}
          />
          <Button
            type="submit"
            size="sm"
            isLoading={acaoEmCurso === "atribuir"}
            showTextWhileLoading
            isDisabled={ocupado && acaoEmCurso !== "atribuir"}
          >
            {mecanicoId === null ? "Atribuir" : "Reatribuir"}
          </Button>
        </form>
      ) : null}

      {podeAtribuir && mecanicos.length === 0 ? (
        <p className="text-sm text-tertiary">Não há mecânicos registados para atribuir.</p>
      ) : null}

      {confirmacao === null && (podeCancelar || podeEntregar) ? (
        <div className="flex flex-wrap items-center gap-3">
          {podeCancelar ? (
            <Button
              type="button"
              size="sm"
              color="secondary-destructive"
              onClick={() => setConfirmacao("cancelar")}
              isDisabled={ocupado}
            >
              Cancelar pedido
            </Button>
          ) : null}
          {podeEntregar ? (
            <Button
              type="button"
              size="sm"
              color="primary"
              onClick={() => setConfirmacao("entregar")}
              isDisabled={ocupado}
            >
              Confirmar entrega
            </Button>
          ) : null}
        </div>
      ) : null}

      {confirmacao === "cancelar" ? (
        <div
          role="group"
          aria-label={`Confirmar cancelamento do pedido ${codigo}`}
          className="flex flex-col gap-3 rounded-lg border border-secondary bg-primary p-4 shadow-xs"
        >
          <p className="text-sm text-secondary">
            Cancelar o pedido {codigo}? O cancelamento só é possível antes de iniciar a reparação e não pode
            ser anulado na aplicação.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="sm"
              color="primary-destructive"
              isLoading={acaoEmCurso === "cancelar"}
              showTextWhileLoading
              isDisabled={ocupado && acaoEmCurso !== "cancelar"}
              onClick={() => {
                void executarAcao("cancelar");
              }}
            >
              Sim, cancelar pedido
            </Button>
            <Button type="button" size="sm" color="secondary" onClick={() => setConfirmacao(null)} isDisabled={ocupado}>
              Voltar
            </Button>
          </div>
        </div>
      ) : null}

      {confirmacao === "entregar" ? (
        <div
          role="group"
          aria-label={`Confirmar entrega do pedido ${codigo}`}
          className="flex flex-col gap-3 rounded-lg border border-secondary bg-primary p-4 shadow-xs"
        >
          <p className="text-sm text-secondary">
            Confirmar a entrega do pedido {codigo}? O pedido passa a Entregue e a bicicleta sai da oficina.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="sm"
              color="primary"
              isLoading={acaoEmCurso === "entregar"}
              showTextWhileLoading
              isDisabled={ocupado && acaoEmCurso !== "entregar"}
              onClick={() => {
                void executarAcao("entregar");
              }}
            >
              Sim, entregar bicicleta
            </Button>
            <Button type="button" size="sm" color="secondary" onClick={() => setConfirmacao(null)} isDisabled={ocupado}>
              Voltar
            </Button>
          </div>
        </div>
      ) : null}

      {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
    </div>
  );
}
