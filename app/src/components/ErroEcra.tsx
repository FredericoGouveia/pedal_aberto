"use client";

import type { ReactElement } from "react";

interface PropsErroEcra {
  titulo: string;
  aoTentarNovamente: () => void;
}

export default function ErroEcra({ titulo, aoTentarNovamente }: PropsErroEcra): ReactElement {
  return (
    <section
      role="alert"
      className="flex max-w-[44rem] flex-col gap-4 rounded-cartao border border-perigo bg-superficie p-6"
    >
      <h1 className="m-0 text-[1.35rem] font-bold">{titulo}</h1>
      <p className="m-0 text-texto-suave">
        Ocorreu um erro ao carregar os dados. Tente novamente. Se o problema continuar, confirme que a
        base de dados foi criada com npm run db:reset.
      </p>
      <button
        type="button"
        onClick={aoTentarNovamente}
        className="cursor-pointer self-start rounded-pilula border border-transparent bg-primaria px-4 py-2 font-bold text-superficie hover:bg-primaria-escura"
      >
        Tentar novamente
      </button>
    </section>
  );
}
