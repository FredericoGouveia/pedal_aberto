"use client";

import type { ReactElement } from "react";
import ErroEcra from "@/components/ErroEcra";

interface PropsErroCliente {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErroCliente({ reset }: PropsErroCliente): ReactElement {
  return <ErroEcra titulo="Não foi possível carregar a consulta do cliente" aoTentarNovamente={reset} />;
}
