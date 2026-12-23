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
  CLASSE_TEXTOAREA,
  CLASSE_TITULO_BLOCO,
} from "@/components/estilos_ui";
import { chamarApi } from "@/components/resposta_api";
import type { Cliente } from "@/lib/dominio/cliente";

interface PropsFormularioRegistoBicicleta {
  clientes: Cliente[];
}

interface Mensagem {
  tipo: TipoMensagem;
  texto: string;
}

interface BicicletaCriadaApi {
  idBicicleta: string;
  marca: string;
  modelo: string;
}

export default function FormularioRegistoBicicleta({ clientes }: PropsFormularioRegistoBicicleta): ReactElement {
  const router = useRouter();
  const [aEnviar, setAEnviar] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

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

    setMensagem(null);
    setAEnviar(true);
    const resultado = await chamarApi<BicicletaCriadaApi>("/api/bicicletas", corpo);
    setAEnviar(false);

    if (!resultado.sucesso) {
      setMensagem({ tipo: "erro", texto: resultado.erro });
      router.refresh();
      return;
    }

    setMensagem({
      tipo: "sucesso",
      texto: `Bicicleta registada: ${resultado.dados.marca} ${resultado.dados.modelo} (${resultado.dados.idBicicleta}).`,
    });
    elementoFormulario.reset();
    router.refresh();
  }

  return (
    <section className={CLASSE_BLOCO} aria-labelledby="titulo-registar-bicicleta">
      <h3 id="titulo-registar-bicicleta" className={CLASSE_TITULO_BLOCO}>
        Registar bicicleta
      </h3>
      {clientes.length === 0 ? (
        <p className={CLASSE_DESCRICAO_BLOCO}>
          Ainda não há clientes registados. Registe primeiro um cliente para poder registar a bicicleta.
        </p>
      ) : (
        <>
          <p className={CLASSE_DESCRICAO_BLOCO}>
            Bicicleta de um cliente já registado. O número de série não pode repetir.
          </p>
          <form onSubmit={aoSubmeter} className={CLASSE_FORMULARIO} aria-busy={aEnviar}>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="bicicleta-cliente" className={CLASSE_ETIQUETA}>
                Cliente
              </label>
              <select id="bicicleta-cliente" name="clienteId" required className={CLASSE_CONTROLO}>
                <option value="">Escolher cliente</option>
                {clientes.map((cliente) => (
                  <option key={cliente.idCliente} value={cliente.idCliente}>
                    {cliente.nome} ({cliente.idCliente})
                  </option>
                ))}
              </select>
            </div>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="bicicleta-marca" className={CLASSE_ETIQUETA}>
                Marca
              </label>
              <input id="bicicleta-marca" name="marca" type="text" required autoComplete="off" className={CLASSE_CONTROLO} />
            </div>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="bicicleta-modelo" className={CLASSE_ETIQUETA}>
                Modelo
              </label>
              <input id="bicicleta-modelo" name="modelo" type="text" required autoComplete="off" className={CLASSE_CONTROLO} />
            </div>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="bicicleta-numero-serie" className={CLASSE_ETIQUETA}>
                Número de série
              </label>
              <input
                id="bicicleta-numero-serie"
                name="numeroSerie"
                type="text"
                required
                autoComplete="off"
                className={CLASSE_CONTROLO}
              />
            </div>
            <div className={CLASSE_CAMPO}>
              <label htmlFor="bicicleta-observacoes" className={CLASSE_ETIQUETA}>
                Observações <span className={CLASSE_OPCIONAL}>(opcional)</span>
              </label>
              <textarea id="bicicleta-observacoes" name="observacoes" className={CLASSE_TEXTOAREA} />
            </div>
            <div className={CLASSE_ACOES}>
              <button type="submit" disabled={aEnviar} className={CLASSE_BOTAO_PRIMARIO}>
                {aEnviar ? "A registar…" : "Registar bicicleta"}
              </button>
            </div>
            {mensagem !== null ? <MensagemFeedback tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
          </form>
        </>
      )}
    </section>
  );
}
