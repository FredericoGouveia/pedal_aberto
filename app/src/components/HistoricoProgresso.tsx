import { formatarDataHora } from "@/components/datas_ecra";
import EstadoBadge from "@/components/EstadoBadge";
import type { RegistoProgresso } from "@/lib/dominio/registo_progresso";
import type { ReactElement } from "react";

interface PropsHistoricoProgresso {
  registos: RegistoProgresso[];
}

export default function HistoricoProgresso({ registos }: PropsHistoricoProgresso): ReactElement {
  if (registos.length === 0) {
    return <p className="text-sm text-tertiary">Ainda não há registos de progresso.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {registos.map((registo) => (
        <li
          key={registo.idRegisto}
          className="flex flex-col gap-1.5 rounded-lg border border-secondary bg-secondary px-3.5 py-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <time dateTime={registo.dataHora} className="text-xs font-medium text-tertiary">
              {formatarDataHora(registo.dataHora)}
            </time>
            <EstadoBadge estado={registo.estado} />
          </div>
          <p className="text-sm text-secondary">{registo.descricao}</p>
        </li>
      ))}
    </ol>
  );
}
