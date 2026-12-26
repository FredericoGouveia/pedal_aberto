import type { ReactElement } from "react";

interface PropsCarregandoEcra {
  mensagem: string;
}

export default function CarregandoEcra({ mensagem }: PropsCarregandoEcra): ReactElement {
  return (
    <section className="flex max-w-3xl flex-col gap-3 py-8" role="status" aria-live="polite" aria-busy="true">
      <p className="text-sm font-medium text-tertiary">{mensagem}</p>
      <div className="h-10 animate-pulse rounded-xl bg-tertiary motion-reduce:animate-none" aria-hidden="true" />
      <div className="h-24 animate-pulse rounded-xl bg-tertiary motion-reduce:animate-none" aria-hidden="true" />
    </section>
  );
}
