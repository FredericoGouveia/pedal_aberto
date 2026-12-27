"use client";

import type { ReactElement } from "react";
import ErroEcra from "@/components/ErroEcra";

interface PropsErroRececao {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErroRececao({ reset }: PropsErroRececao): ReactElement {
  return <ErroEcra titulo="Não foi possível carregar a receção" aoTentarNovamente={reset} />;
}
