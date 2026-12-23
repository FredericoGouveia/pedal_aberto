import Link from "next/link";
import type { ReactElement } from "react";

interface PropsCabecalhoEcra {
  etiqueta: string;
  titulo: string;
  descricao: string;
}

export default function CabecalhoEcra({ etiqueta, titulo, descricao }: PropsCabecalhoEcra): ReactElement {
  return (
    <header className="mb-10 max-w-[48rem]">
      <Link href="/" className="mb-4 inline-block text-sm font-semibold no-underline hover:underline">
        ← Voltar ao início
      </Link>
      <p className="mb-1 text-[0.78rem] font-bold uppercase tracking-[0.12em] text-primaria">{etiqueta}</p>
      <h1 className="mb-2">{titulo}</h1>
      <p className="m-0 max-w-[42rem] text-[1.05rem] text-texto-suave">{descricao}</p>
    </header>
  );
}
