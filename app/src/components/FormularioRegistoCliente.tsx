"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useFeedbackTemporario } from "@/components/feedback_temporario";
import MensagemFeedback from "@/components/MensagemFeedback";
import { chamarApi } from "@/components/resposta_api";


interface ClienteCriadoApi {
  idCliente: string;
  nome: string;
}

export default function FormularioRegistoCliente(): ReactElement {
  const router = useRouter();
  const [aEnviar, setAEnviar] = useState(false);
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const { mensagem, mostrarMensagem, fecharMensagem } = useFeedbackTemporario();

  async function aoSubmeter(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    const elementoFormulario = evento.currentTarget;
    const dados = new FormData(elementoFormulario);
    const corpo = {
      nome: String(dados.get("nome") ?? ""),
      telefone: String(dados.get("telefone") ?? ""),
      email: String(dados.get("email") ?? ""),
      morada: String(dados.get("morada") ?? ""),
    };

    fecharMensagem();
    setAEnviar(true);
    const resultado = await chamarApi<ClienteCriadoApi>("/api/clientes", corpo);
    setAEnviar(false);

    if (!resultado.sucesso) {
      mostrarMensagem("erro", resultado.erro);
      router.refresh();
      return;
    }

    mostrarMensagem("sucesso", `Cliente ${resultado.dados.nome} registado com o identificador ${resultado.dados.idCliente}.`);
    setVersaoFormulario((versao) => versao + 1);
    router.refresh();
  }

  return (
    <section
      className="flex h-full flex-col rounded-xl border border-secondary bg-primary shadow-xs"
      aria-labelledby="titulo-registar-cliente"
    >
      <div className="flex flex-col gap-1 border-b border-secondary px-5 py-4">
        <h3 id="titulo-registar-cliente" className="text-md font-semibold text-primary">
          Registar cliente
        </h3>
        <p className="text-sm text-tertiary">Cliente que ainda não existe no sistema.</p>
      </div>

      <form key={versaoFormulario} onSubmit={aoSubmeter} className="flex flex-1 flex-col gap-4 px-5 py-5" aria-busy={aEnviar}>
        <Input label="Nome" name="nome" placeholder="Nome completo" isRequired />
        <Input label="Telefone" name="telefone" type="tel" placeholder="912 345 678" isRequired />
        <Input label="Email" name="email" type="email" placeholder="nome@exemplo.pt" isRequired />
        <Input label="Morada (opcional)" name="morada" placeholder="Rua, número, localidade" />
        <Button type="submit" size="md" isLoading={aEnviar} showTextWhileLoading className="mt-auto">
          Registar cliente
        </Button>
        {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
      </form>
    </section>
  );
}
