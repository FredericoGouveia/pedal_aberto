"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import MensagemFeedback, { type TipoMensagem } from "@/components/MensagemFeedback";
import {
  CLASSE_ACOES_PEDIDO,
  CLASSE_AJUDA,
  CLASSE_BOTAO_PERIGO,
  CLASSE_BOTAO_PRIMARIO,
  CLASSE_BOTAO_SECUNDARIO,
  CLASSE_CAMPO_INLINE,
  CLASSE_CONFIRMACAO,
  CLASSE_CONFIRMACAO_TEXTO,
  CLASSE_CONTROLO,
  CLASSE_ETIQUETA,
  CLASSE_LINHA_ACOES,
} from "@/components/estilos_ui";
import { chamarApi } from "@/components/resposta_api";
import { estadoEmAberto, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { Mecanico } from "@/lib/dominio/funcionario";

interface PropsAcoesPedidoRececao {
  codigo: string;
  estado: EstadoPedido;
  mecanicoId: string | null;
  mecanicos: Mecanico[];
}

interface Mensagem {
  tipo: TipoMensagem;
  texto: string;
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
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  const podeAtribuir = estadoEmAberto(estado);
  const podeCancelar = estado === "RECEBIDO";
  const podeEntregar = estado === "PRONTO_PARA_ENTREGA";
  const ocupado = acaoEmCurso !== null;

  if (!podeAtribuir && !podeCancelar && !podeEntregar && mensagem === null) {
    return null;
  }

  const idSeletorMecanico = `mecanico-${codigo}`;
  const caminhoPedido = `/api/pedidos/${encodeURIComponent(codigo)}`;

  async function aoAtribuir(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (mecanicoEscolhido === "") {
      setMensagem({ tipo: "erro", texto: "Escolha um mecânico para atribuir ao pedido." });
      return;
    }
    setMensagem(null);
    setAcaoEmCurso("atribuir");
    const resultado = await chamarApi(`${caminhoPedido}/atribuir`, { mecanicoId: mecanicoEscolhido });
    setAcaoEmCurso(null);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    const mecanico = mecanicos.find((elemento) => elemento.idFuncionario === mecanicoEscolhido);
    setMensagem({
      tipo: "sucesso",
      texto: `Mecânico ${mecanico?.nome ?? mecanicoEscolhido} atribuído ao pedido ${codigo}.`,
    });
    router.refresh();
  }

  async function executarAcao(acao: "cancelar" | "entregar"): Promise<void> {
    setMensagem(null);
    setAcaoEmCurso(acao);
    const resultado = await chamarApi(`${caminhoPedido}/${acao}`);
    setAcaoEmCurso(null);
    setConfirmacao(null);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({
      tipo: "sucesso",
      texto:
        acao === "cancelar"
          ? `Pedido ${codigo} cancelado.`
          : `Entrega do pedido ${codigo} registada. O pedido está Entregue.`,
    });
    router.refresh();
  }

  return (
    <div className={CLASSE_ACOES_PEDIDO}>
      {podeAtribuir && mecanicos.length > 0 ? (
        <form onSubmit={aoAtribuir} className={CLASSE_LINHA_ACOES}>
          <div className={CLASSE_CAMPO_INLINE}>
            <label htmlFor={idSeletorMecanico} className={CLASSE_ETIQUETA}>
              Atribuir a
            </label>
            <select
              id={idSeletorMecanico}
              name="mecanicoId"
              required
              value={mecanicoEscolhido}
              onChange={(evento) => setMecanicoEscolhido(evento.target.value)}
              disabled={ocupado}
              className={CLASSE_CONTROLO}
            >
              <option value="">Escolher mecânico</option>
              {mecanicos.map((mecanico) => (
                <option key={mecanico.idFuncionario} value={mecanico.idFuncionario}>
                  {mecanico.nome}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={ocupado} className={CLASSE_BOTAO_PRIMARIO}>
            {acaoEmCurso === "atribuir" ? "A atribuir…" : mecanicoId === null ? "Atribuir" : "Reatribuir"}
          </button>
        </form>
      ) : null}

      {podeAtribuir && mecanicos.length === 0 ? (
        <p className={CLASSE_AJUDA}>Não há mecânicos registados para atribuir.</p>
      ) : null}

      {confirmacao === null && (podeCancelar || podeEntregar) ? (
        <div className={CLASSE_LINHA_ACOES}>
          {podeCancelar ? (
            <button
              type="button"
              onClick={() => setConfirmacao("cancelar")}
              disabled={ocupado}
              className={CLASSE_BOTAO_PERIGO}
            >
              Cancelar pedido
            </button>
          ) : null}
          {podeEntregar ? (
            <button
              type="button"
              onClick={() => setConfirmacao("entregar")}
              disabled={ocupado}
              className={CLASSE_BOTAO_PRIMARIO}
            >
              Confirmar entrega
            </button>
          ) : null}
        </div>
      ) : null}

      {confirmacao === "cancelar" ? (
        <div
          className={CLASSE_CONFIRMACAO}
          role="group"
          aria-label={`Confirmar cancelamento do pedido ${codigo}`}
        >
          <p className={CLASSE_CONFIRMACAO_TEXTO}>
            Cancelar o pedido {codigo}? O cancelamento só é possível antes de iniciar a reparação e não
            pode ser anulado na aplicação.
          </p>
          <div className={CLASSE_LINHA_ACOES}>
            <button
              type="button"
              onClick={() => {
                void executarAcao("cancelar");
              }}
              disabled={ocupado}
              className={CLASSE_BOTAO_PERIGO}
            >
              {acaoEmCurso === "cancelar" ? "A cancelar…" : "Sim, cancelar pedido"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmacao(null)}
              disabled={ocupado}
              className={CLASSE_BOTAO_SECUNDARIO}
            >
              Voltar
            </button>
          </div>
        </div>
      ) : null}

      {confirmacao === "entregar" ? (
        <div className={CLASSE_CONFIRMACAO} role="group" aria-label={`Confirmar entrega do pedido ${codigo}`}>
          <p className={CLASSE_CONFIRMACAO_TEXTO}>
            Confirmar a entrega do pedido {codigo}? O pedido passa a Entregue e a bicicleta sai da oficina.
          </p>
          <div className={CLASSE_LINHA_ACOES}>
            <button
              type="button"
              onClick={() => {
                void executarAcao("entregar");
              }}
              disabled={ocupado}
              className={CLASSE_BOTAO_PRIMARIO}
            >
              {acaoEmCurso === "entregar" ? "A registar…" : "Sim, entregar bicicleta"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmacao(null)}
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
