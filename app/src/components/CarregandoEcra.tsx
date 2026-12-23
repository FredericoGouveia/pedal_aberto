import type { ReactElement } from "react";

interface PropsCarregandoEcra {
  mensagem: string;
}

export default function CarregandoEcra({ mensagem }: PropsCarregandoEcra): ReactElement {
  return (
    <section
      className="flex max-w-[44rem] flex-col gap-4 py-10"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <p className="m-0 text-texto-suave">{mensagem}</p>
      <div className="h-24 animate-pulse rounded-cartao bg-superficie-alt motion-reduce:animate-none" aria-hidden="true" />
      <div className="h-24 animate-pulse rounded-cartao bg-superficie-alt motion-reduce:animate-none" aria-hidden="true" />
    </section>
  );
}
