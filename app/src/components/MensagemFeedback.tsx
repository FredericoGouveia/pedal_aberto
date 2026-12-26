import { AlertCircle, CheckCircle } from "@untitledui/icons";
import type { ReactElement } from "react";

export type TipoMensagem = "sucesso" | "erro";

interface PropsMensagemFeedback {
  tipo: TipoMensagem;
  texto: string;
}

export default function MensagemFeedback({ tipo, texto }: PropsMensagemFeedback): ReactElement {
  const sucesso = tipo === "sucesso";

  return (
    <p
      role="status"
      aria-live="polite"
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ring-1 ring-inset ${
        sucesso
          ? "bg-primary text-asfalto ring-secondary"
          : "bg-brand-50 text-brand-900 ring-brand-200"
      }`}
    >
      {sucesso ? (
        <CheckCircle className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
      )}
      <span>{texto}</span>
    </p>
  );
}
