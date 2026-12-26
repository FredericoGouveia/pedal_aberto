import { PackageSearch } from "@untitledui/icons";
import type { ComponentType, ReactElement } from "react";

interface PropsEstadoVazio {
  titulo: string;
  descricao: string;
  icone?: ComponentType<{ className?: string }>;
}

export default function EstadoVazio({ titulo, descricao, icone: Icone = PackageSearch }: PropsEstadoVazio): ReactElement {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-secondary bg-primary px-6 py-12 text-center">
      <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-tertiary text-fg-quaternary">
        <Icone className="size-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-primary">{titulo}</p>
      <p className="max-w-sm text-sm text-tertiary">{descricao}</p>
    </div>
  );
}
