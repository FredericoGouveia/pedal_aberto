import { ArrowRight, SearchMd, Tool02, User01 } from "@untitledui/icons";
import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType, ReactElement } from "react";
import IlustracaoBicicleta from "@/components/IlustracaoBicicleta";

export const metadata: Metadata = {
  title: { absolute: "Pedal Aberto — Oficina comunitária de bicicletas" },
};

interface Perfil {
  numero: string;
  href: string;
  titulo: string;
  descricao: string;
  icone: ComponentType<{ className?: string }>;
}

const PERFIS: Perfil[] = [
  {
    numero: "01",
    href: "/rececao",
    titulo: "Rececionista",
    descricao: "Registe clientes, bicicletas e pedidos, atribua mecânicos e confirme entregas.",
    icone: User01,
  },
  {
    numero: "02",
    href: "/mecanico",
    titulo: "Mecânico",
    descricao: "Consulte os pedidos atribuídos, inicie a reparação, registe progresso e conclua.",
    icone: Tool02,
  },
  {
    numero: "03",
    href: "/cliente",
    titulo: "Cliente",
    descricao: "Consulte o estado e o progresso da reparação com o código do pedido.",
    icone: SearchMd,
  },
];

const PASSOS = [
  { numero: "01", titulo: "Receção", texto: "Cliente, bicicleta e avaria registados num só pedido, com código PA-AAAA-NNNN." },
  { numero: "02", titulo: "Bancada", texto: "Atribuição ao mecânico, início da reparação e registo do progresso a cada intervenção." },
  { numero: "03", titulo: "Entrega", texto: "Confirmação da entrega e histórico completo do pedido disponível para consulta." },
];

export default function PaginaInicial(): ReactElement {
  return (
    <div className="flex flex-col gap-16 py-2 lg:gap-20 lg:py-6">
      <section aria-labelledby="titulo-principal" className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-secondary bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
            <span className="size-1.5 rounded-full bg-sinal" aria-hidden="true" />
            Oficina comunitária · dados fictícios
          </span>
          <h1
            id="titulo-principal"
            className="font-display text-display-md font-extrabold tracking-tight text-asfalto sm:text-display-lg lg:text-display-xl"
          >
            Cada pedal <span className="text-brand-600">acompanhado</span> do princípio ao fim.
          </h1>
          <p className="max-w-xl text-lg text-tertiary">
            Da receção da bicicleta à entrega, a Pedal Aberto regista cada reparação, atualiza o progresso na
            bancada e dá ao cliente um código para seguir o pedido.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/rececao"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition duration-100 ease-linear hover:bg-brand-700"
            >
              Entrar na receção
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/cliente"
              className="inline-flex h-11 items-center rounded-lg border border-secondary bg-primary px-5 text-sm font-semibold text-asfalto transition duration-100 ease-linear hover:bg-primary_hover"
            >
              Consultar pedido
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-asfalto p-6 shadow-lg sm:p-8">
          <IlustracaoBicicleta className="h-auto w-full" />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-papel/70">
            <span>Receção · Bancada · Entrega</span>
            <span className="font-mono font-medium normal-case tracking-normal text-papel/50">PA-AAAA-NNNN</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-perfis" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="titulo-perfis" className="font-display text-2xl font-bold tracking-tight text-asfalto">
            Escolher perfil de teste
          </h2>
          <p className="text-sm text-tertiary">Sem autenticação real: cada perfil abre a área correspondente.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PERFIS.map(({ numero, href, titulo, descricao, icone: Icone }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col rounded-2xl border border-secondary bg-primary p-6 shadow-xs transition duration-150 ease-linear hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
            >
              <span className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icone className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-medium text-tertiary">{numero}</span>
              </span>
              <span className="mt-5 font-display text-xl font-bold tracking-tight text-asfalto">{titulo}</span>
              <span className="mt-1.5 flex-1 text-sm leading-relaxed text-tertiary">{descricao}</span>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 group-hover:text-brand-700">
                Abrir área
                <ArrowRight
                  className="size-4 transition duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="titulo-como-funciona" className="flex flex-col gap-5">
        <h2 id="titulo-como-funciona" className="font-display text-2xl font-bold tracking-tight text-asfalto">
          Como funciona
        </h2>
        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {PASSOS.map((passo) => (
            <li key={passo.numero} className="flex flex-col gap-2 rounded-2xl border border-secondary bg-primary p-5">
              <span className="font-mono text-xs font-semibold text-brand-600">{passo.numero}</span>
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-asfalto">{passo.titulo}</h3>
              <p className="text-sm leading-relaxed text-tertiary">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
