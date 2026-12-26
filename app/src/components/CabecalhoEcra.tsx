import { ChevronLeft } from "@untitledui/icons";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

interface PropsCabecalhoEcra {
  etiqueta: string;
  titulo: string;
  descricao: string;
  acoes?: ReactNode;
}

export default function CabecalhoEcra({ etiqueta, titulo, descricao, acoes }: PropsCabecalhoEcra): ReactElement {
  return (
    <header className="flex flex-col gap-5">
      <Link
        href="/"
        className="flex w-max items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-tertiary transition duration-100 ease-linear hover:text-brand-600"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Voltar ao início
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">{etiqueta}</p>
          <h1 className="font-display text-display-sm font-extrabold tracking-tight text-asfalto">{titulo}</h1>
          <p className="max-w-2xl text-md text-tertiary">{descricao}</p>
        </div>
        {acoes ? <div className="flex flex-wrap items-center gap-3">{acoes}</div> : null}
      </div>

      <div className="h-px w-full bg-secondary" aria-hidden="true" />
    </header>
  );
}
