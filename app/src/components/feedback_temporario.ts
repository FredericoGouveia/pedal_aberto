"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TipoMensagem } from "@/components/MensagemFeedback";

export interface MensagemAtiva {
  tipo: TipoMensagem;
  texto: string;
}

const TEMPO_PADRAO_MS = 4000;

/**
 * Estado de feedback rápido: as mensagens de sucesso desaparecem sozinhas
 * ao fim de alguns segundos; as de erro ficam visíveis até serem substituídas.
 */
export function useFeedbackTemporario(tempoVisivel: number = TEMPO_PADRAO_MS) {
  const [mensagem, definirMensagem] = useState<MensagemAtiva | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelarTemporizador = useCallback(() => {
    if (temporizador.current !== null) {
      clearTimeout(temporizador.current);
      temporizador.current = null;
    }
  }, []);

  useEffect(() => cancelarTemporizador, [cancelarTemporizador]);

  const mostrarMensagem = useCallback(
    (tipo: TipoMensagem, texto: string) => {
      cancelarTemporizador();
      definirMensagem({ tipo, texto });
      if (tipo === "sucesso") {
        temporizador.current = setTimeout(() => {
          definirMensagem(null);
          temporizador.current = null;
        }, tempoVisivel);
      }
    },
    [cancelarTemporizador, tempoVisivel],
  );

  const fecharMensagem = useCallback(() => {
    cancelarTemporizador();
    definirMensagem(null);
  }, [cancelarTemporizador]);

  return { mensagem, mostrarMensagem, fecharMensagem };
}
