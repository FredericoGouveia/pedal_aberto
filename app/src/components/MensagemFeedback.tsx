import type { ReactElement } from "react";

export type TipoMensagem = "sucesso" | "erro";

interface PropsMensagemFeedback {
  tipo: TipoMensagem;
  texto: string;
}

const CLASSE_BASE = "m-0 rounded-fino border px-4 py-2 text-sm";

export default function MensagemFeedback({ tipo, texto }: PropsMensagemFeedback): ReactElement {
  const classeTipo =
    tipo === "sucesso"
      ? "border-primaria bg-primaria-clara text-primaria-escura"
      : "border-perigo bg-perigo-clara text-perigo-escura";

  return (
    <p role="status" aria-live="polite" className={`${CLASSE_BASE} ${classeTipo}`}>
      {texto}
    </p>
  );
}
