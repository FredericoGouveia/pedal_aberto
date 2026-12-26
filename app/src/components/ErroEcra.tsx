"use client";

import { AlertTriangle } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import type { ReactElement } from "react";

interface PropsErroEcra {
  titulo: string;
  aoTentarNovamente: () => void;
}

export default function ErroEcra({ titulo, aoTentarNovamente }: PropsErroEcra): ReactElement {
  return (
    <section
      role="alert"
      className="flex max-w-xl flex-col items-start gap-4 rounded-2xl border border-secondary bg-primary p-6 shadow-xs"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-xl font-bold tracking-tight text-asfalto">{titulo}</h1>
        <p className="text-sm text-tertiary">
          Ocorreu um erro ao carregar os dados. Tente novamente. Se o problema continuar, confirme que a
          base de dados foi criada com npm run db:reset.
        </p>
      </div>
      <Button color="secondary" onClick={aoTentarNovamente}>
        Tentar novamente
      </Button>
    </section>
  );
}
