import type { ReactElement } from "react";
import { formatarDataHora } from "@/components/datas_ecra";
import EstadoBadge from "@/components/EstadoBadge";
import type { RegistoProgresso } from "@/lib/dominio/registo_progresso";

interface PropsHistoricoProgresso {
  registos: RegistoProgresso[];
}

export default function HistoricoProgresso({ registos }: PropsHistoricoProgresso): ReactElement {
  if (registos.length === 0) {
    return <p className="mt-2 text-sm text-texto-suave">Ainda não há registos de progresso.</p>;
  }

  return (
    <ol className="mt-2 flex list-none flex-col gap-2 p-0">
      {registos.map((registo) => (
        <li key={registo.idRegisto} className="rounded-fino border-l-[3px] border-primaria bg-fundo px-4 py-2">
          <p className="mb-1 flex flex-wrap items-center gap-2 text-[0.82rem] text-texto-suave">
            <time dateTime={registo.dataHora}>{formatarDataHora(registo.dataHora)}</time>
            <EstadoBadge estado={registo.estado} />
          </p>
          <p className="m-0">{registo.descricao}</p>
        </li>
      ))}
    </ol>
  );
}
