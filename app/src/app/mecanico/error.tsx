"use client";

import type { ReactElement } from "react";
import ErroEcra from "@/components/ErroEcra";

interface PropsErroMecanico {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErroMecanico({ reset }: PropsErroMecanico): ReactElement {
  return <ErroEcra titulo="Não foi possível carregar a área do mecânico" aoTentarNovamente={reset} />;
}
