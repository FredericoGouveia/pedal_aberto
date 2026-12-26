"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";
import { TextArea } from "@/components/base/textarea/textarea";
import { useFeedbackTemporario } from "@/components/feedback_temporario";
import MensagemFeedback from "@/components/MensagemFeedback";
import { chamarApi } from "@/components/resposta_api";
import type { Cliente } from "@/lib/dominio/cliente";

interface PropsFormularioRegistoBicicleta {
  clientes: Cliente[];
}


interface BicicletaCriadaApi {
  idBicicleta: string;
  marca: string;
  modelo: string;
}

export default function FormularioRegistoBicicleta({ clientes }: PropsFormularioRegistoBicicleta): ReactElement {
  const router = useRouter();
  const [aEnviar, setAEnviar] = useState(false);
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const { mensagem, mostrarMensagem, fecharMensagem } = useFeedbackTemporario();

  async function aoSubmeter(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const elementoFormulario = evento.currentTarget;
    const dados = new FormData(elementoFormulario);
    const corpo = {
      clienteId: String(dados.get("clienteId") ?? ""),
      marca: String(dados.get("marca") ?? ""),
      modelo: String(dados.get("modelo") ?? ""),
      numeroSerie: String(dados.get("numeroSerie") ?? ""),
      observacoes: String(dados.get("observacoes") ?? ""),
    };

    fecharMensagem();
    setAEnviar(true);
    const resultado = await chamarApi<BicicletaCriadaApi>("/api/bicicletas", corpo);
    setAEnviar(false);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", `Bicicleta registada: ${resultado.dados.marca} ${resultado.dados.modelo} (${resultado.dados.idBicicleta}).`);
    setVersaoFormulario((versao) => versao + 1);
    router.refresh();
  }

  return (
    <section
      className="flex h-full flex-col rounded-xl border border-secondary bg-primary shadow-xs"
      aria-labelledby="titulo-registar-bicicleta"
    >
      <div className="flex flex-col gap-1 border-b border-secondary px-5 py-4">
        <h3 id="titulo-registar-bicicleta" className="text-md font-semibold text-primary">
          Registar bicicleta
        </h3>
        <p className="text-sm text-tertiary">Bicicleta de um cliente já registado. O número de série não pode repetir.</p>
      </div>

      {clientes.length === 0 ? (
        <p className="flex-1 px-5 py-5 text-sm text-tertiary">
          Ainda não há clientes registados. Registe primeiro um cliente para poder registar a bicicleta.
        </p>
      ) : (
        <form key={versaoFormulario} onSubmit={aoSubmeter} className="flex flex-1 flex-col gap-4 px-5 py-5" aria-busy={aEnviar}>
          <NativeSelect
            label="Cliente"
            name="clienteId"
            required
            defaultValue=""
            options={[
              { label: "Escolher cliente", value: "" },
              ...clientes.map((cliente) => ({
                label: `${cliente.nome} (${cliente.idCliente})`,
                value: cliente.idCliente,
              })),
            ]}
          />
          <Input label="Marca" name="marca" placeholder="Ex.: Orbit" isRequired />
          <Input label="Modelo" name="modelo" placeholder="Ex.: City 200" isRequired />
          <Input label="Número de série" name="numeroSerie" placeholder="Ex.: SN-0001" isRequired />
          <TextArea label="Observações (opcional)" name="observacoes" placeholder="Detalhes da bicicleta" rows={2} />
          <Button type="submit" size="md" isLoading={aEnviar} showTextWhileLoading className="mt-auto">
            Registar bicicleta
          </Button>
          {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
        </form>
      )}
    </section>
  );
}
