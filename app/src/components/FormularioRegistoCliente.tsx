"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactElement } from "react";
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
  CLASSE_OPCIONAL,
  CLASSE_TITULO_BLOCO,
} from "@/components/estilos_ui";
import { chamarApi } from "@/components/resposta_api";

interface Mensagem {
  tipo: TipoMensagem;
  texto: string;
}

interface ClienteCriadoApi {
  idCliente: string;
  nome: string;
}

export default function FormularioRegistoCliente(): ReactElement {
  const router = useRouter();
  const [aEnviar, setAEnviar] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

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

    setMensagem(null);
    setAEnviar(true);
    const resultado = await chamarApi<ClienteCriadoApi>("/api/clientes", corpo);
    setAEnviar(false);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({
      tipo: "sucesso",
      texto: `Cliente ${resultado.dados.nome} registado com o identificador ${resultado.dados.idCliente}.`,
    });
    elementoFormulario.reset();
    router.refresh();
  }

  return (
    <section className={CLASSE_BLOCO} aria-labelledby="titulo-registar-cliente">
      <h3 id="titulo-registar-cliente" className={CLASSE_TITULO_BLOCO}>
        Registar cliente
      </h3>
      <p className={CLASSE_DESCRICAO_BLOCO}>
        Cliente que ainda não existe no sistema. Nome, telefone e email são obrigatórios.
      </p>
      <form onSubmit={aoSubmeter} className={CLASSE_FORMULARIO} aria-busy={aEnviar}>
        <div className={CLASSE_CAMPO}>
          <label htmlFor="cliente-nome" className={CLASSE_ETIQUETA}>
            Nome
          </label>
          <input id="cliente-nome" name="nome" type="text" required autoComplete="off" className={CLASSE_CONTROLO} />
        </div>
        <div className={CLASSE_CAMPO}>
          <label htmlFor="cliente-telefone" className={CLASSE_ETIQUETA}>
            Telefone
          </label>
          <input
            id="cliente-telefone"
            name="telefone"
            type="tel"
            required
            autoComplete="off"
            className={CLASSE_CONTROLO}
          />
        </div>
        <div className={CLASSE_CAMPO}>
          <label htmlFor="cliente-email" className={CLASSE_ETIQUETA}>
            Email
          </label>
          <input
            id="cliente-email"
            name="email"
            type="email"
            required
            autoComplete="off"
            className={CLASSE_CONTROLO}
          />
        </div>
        <div className={CLASSE_CAMPO}>
          <label htmlFor="cliente-morada" className={CLASSE_ETIQUETA}>
            Morada <span className={CLASSE_OPCIONAL}>(opcional)</span>
          </label>
          <input id="cliente-morada" name="morada" type="text" autoComplete="off" className={CLASSE_CONTROLO} />
        </div>
        <div className={CLASSE_ACOES}>
          <button type="submit" disabled={aEnviar} className={CLASSE_BOTAO_PRIMARIO}>
            {aEnviar ? "A registar…" : "Registar cliente"}
          </button>
        </div>
        {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
      </form>
    </section>
  );
}
