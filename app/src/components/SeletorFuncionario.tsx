import { Button } from "@/components/base/buttons/button";
import { NativeSelect } from "@/components/base/select/select-native";
import type { ReactElement } from "react";

export interface OpcaoFuncionario {
  idFuncionario: string;
  nome: string;
}

export interface CampoOculto {
  nome: string;
  valor: string;
}

interface PropsSeletorFuncionario {
  acao: string;
  nomeCampo: string;
  rotulo: string;
  funcionarios: OpcaoFuncionario[];
  selecionadoId: string;
  camposOcultos?: CampoOculto[];
}

function iniciaisDe(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.charAt(0) ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1].charAt(0) : "";
  return `${primeira}${ultima}`.toUpperCase();
}

export default function SeletorFuncionario({
  acao,
  nomeCampo,
  rotulo,
  funcionarios,
  selecionadoId,
  camposOcultos = [],
}: PropsSeletorFuncionario): ReactElement {
  const selecionado =
    funcionarios.find((funcionario) => funcionario.idFuncionario === selecionadoId) ?? funcionarios[0];

  if (funcionarios.length === 1) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-secondary bg-primary py-2 pl-2 pr-4 shadow-xs">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-asfalto text-xs font-semibold text-papel"
          aria-hidden="true"
        >
          {iniciaisDe(selecionado.nome)}
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-xs text-tertiary">{rotulo} em serviço</span>
          <span className="text-sm font-semibold text-primary">{selecionado.nome}</span>
        </span>
      </div>
    );
  }

  return (
    <form method="get" action={acao} className="flex flex-wrap items-end gap-3">
      {camposOcultos.map((campo) => (
        <input key={campo.nome} type="hidden" name={campo.nome} value={campo.valor} />
      ))}
      <NativeSelect
        name={nomeCampo}
        label={rotulo}
        size="sm"
        defaultValue={selecionado.idFuncionario}
        className="w-48"
        options={funcionarios.map((funcionario) => ({
          label: funcionario.nome,
          value: funcionario.idFuncionario,
        }))}
      />
      <Button type="submit" color="secondary" size="sm">
        Mudar
      </Button>
    </form>
  );
}
