"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import { TextArea } from "@/components/base/textarea/textarea";
import { useFeedbackTemporario } from "@/components/feedback_temporario";
import MensagemFeedback from "@/components/MensagemFeedback";
import { chamarApi } from "@/components/resposta_api";
import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { Cliente } from "@/lib/dominio/cliente";

interface PropsFormularioRegistoPedido {
  rececionistaId: string | null;
  bicicletas: Bicicleta[];
  clientes: Cliente[];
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
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const { mensagem, mostrarMensagem, fecharMensagem } = useFeedbackTemporario();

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

    fecharMensagem();
    setAEnviar(true);
    const resultado = await chamarApi<PedidoCriadoApi>("/api/pedidos", corpo);
    setAEnviar(false);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", `Pedido registado com o código ${resultado.dados.codigo}. Comunique o código ao cliente para consulta.`);
    setVersaoFormulario((versao) => versao + 1);
    router.refresh();
  }

  return (
    <section
      className="flex h-full flex-col rounded-xl border border-secondary bg-primary shadow-xs"
      aria-labelledby="titulo-registar-pedido"
    >
      <div className="flex flex-col gap-1 border-b border-secondary px-5 py-4">
        <h3 id="titulo-registar-pedido" className="text-md font-semibold text-primary">
          Registar pedido
        </h3>
        <p className="text-sm text-tertiary">
          O código é gerado automaticamente no formato PA-AAAA-NNNN e comunicado ao cliente.
        </p>
      </div>

      {rececionistaId === null ? (
        <p className="flex-1 px-5 py-5 text-sm text-tertiary">
          Não há rececionistas registados na base de dados. Não é possível registar pedidos.
        </p>
      ) : bicicletas.length === 0 ? (
        <p className="flex-1 px-5 py-5 text-sm text-tertiary">
          Ainda não há bicicletas registadas. Registe primeiro o cliente e a bicicleta.
        </p>
      ) : (
        <form key={versaoFormulario} onSubmit={aoSubmeter} className="flex flex-1 flex-col gap-4 px-5 py-5" aria-busy={aEnviar}>
          <NativeSelect
            label="Bicicleta"
            name="bicicletaId"
            required
            defaultValue=""
            options={[
              { label: "Escolher bicicleta", value: "" },
              ...bicicletas.map((bicicleta) => ({
                label: `${bicicleta.marca} ${bicicleta.modelo} — ${bicicleta.numeroSerie} · ${
                  clientePorId.get(bicicleta.clienteId) ?? bicicleta.clienteId
                }`,
                value: bicicleta.idBicicleta,
              })),
            ]}
          />
          <TextArea
            label="Descrição da avaria"
            name="descricaoAvaria"
            placeholder="O que o cliente indicou sobre a avaria"
            rows={3}
            isRequired
          />
          <Button type="submit" size="md" isLoading={aEnviar} showTextWhileLoading className="mt-auto">
            Registar pedido
          </Button>
          {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
        </form>
      )}
    </section>
  );
}
