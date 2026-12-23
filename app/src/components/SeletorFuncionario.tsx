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

export default function SeletorFuncionario({
  acao,
  nomeCampo,
  rotulo,
  funcionarios,
  selecionadoId,
  camposOcultos = [],
}: PropsSeletorFuncionario): ReactElement {
  const selecionado = funcionarios.find((funcionario) => funcionario.idFuncionario === selecionadoId) ?? funcionarios[0];

  if (funcionarios.length === 1) {
    return (
      <p className="m-0">
        <span className="mr-1 text-xs font-bold uppercase tracking-[0.06em] text-texto-suave">{rotulo}:</span>{" "}
        <strong>{funcionarios[0].nome}</strong>
      </p>
    );
  }

  const idCampo = `seletor-${nomeCampo}`;

  return (
    <form method="get" action={acao} className="flex flex-wrap items-end gap-2">
      {camposOcultos.map((campo) => (
        <input key={campo.nome} type="hidden" name={campo.nome} value={campo.valor} />
      ))}
      <div className="flex flex-col gap-1">
        <label htmlFor={idCampo} className="text-sm font-semibold">
          {rotulo}
        </label>
        <select
          id={idCampo}
          name={nomeCampo}
          defaultValue={selecionado.idFuncionario}
          className="rounded-fino border border-borda bg-superficie px-3 py-2 text-texto"
        >
          {funcionarios.map((funcionario) => (
            <option key={funcionario.idFuncionario} value={funcionario.idFuncionario}>
              {funcionario.nome}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="cursor-pointer rounded-pilula border border-borda bg-superficie px-4 py-2 font-bold text-texto hover:border-primaria"
      >
        Mudar
      </button>
    </form>
  );
}
