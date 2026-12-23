import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

export const metadata: Metadata = {
  title: "Início",
};

const CLASSE_PERFIL =
  "flex flex-col gap-1 rounded-cartao border border-borda bg-superficie p-6 text-inherit no-underline shadow-cartao transition duration-150 hover:-translate-y-0.5 hover:border-primaria";

export default function PaginaInicial(): ReactElement {
  return (
    <section className="max-w-[56rem]">
      <p className="mb-2 text-[0.78rem] font-bold uppercase tracking-[0.12em] text-primaria">
        Oficina comunitária
      </p>
      <h1 className="mb-2 text-[clamp(2.4rem,6vw,3.6rem)]">Pedal Aberto</h1>
      <p className="mb-10 max-w-[42rem] text-[1.1rem] text-texto-suave">
        Acompanhe cada reparação de bicicletas, da receção à entrega, sem perder o rasto do pedido
        entre a bancada e o balcão.
      </p>

      <h2 className="mb-4 text-[1.3rem]">Escolha o perfil de teste</h2>
      <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
        <Link href="/rececao" className={CLASSE_PERFIL}>
          <span className="text-[1.1rem] font-bold text-primaria-escura">Rececionista</span>
          <span className="text-[0.95rem] text-texto-suave">
            Regista clientes, bicicletas e pedidos, atribui mecânicos, cancela pedidos e confirma a
            entrega das bicicletas.
          </span>
        </Link>
        <Link href="/mecanico" className={CLASSE_PERFIL}>
          <span className="text-[1.1rem] font-bold text-primaria-escura">Mecânico</span>
          <span className="text-[0.95rem] text-texto-suave">
            Consulta os pedidos atribuídos, inicia a reparação, registra o progresso e conclui a
            reparação.
          </span>
        </Link>
        <Link href="/cliente" className={CLASSE_PERFIL}>
          <span className="text-[1.1rem] font-bold text-primaria-escura">Cliente</span>
          <span className="text-[0.95rem] text-texto-suave">
            Consulta o estado e o progresso da reparação com o código do pedido.
          </span>
        </Link>
      </div>

      <p className="text-sm text-texto-suave">
        Os dados são fictícios. Não há autenticação real: cada perfil abre a área correspondente.
      </p>
    </section>
  );
}
