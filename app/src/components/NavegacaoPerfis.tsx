"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

const LIGACOES = [
  { href: "/rececao", rotulo: "Receção" },
  { href: "/mecanico", rotulo: "Mecânico" },
  { href: "/cliente", rotulo: "Cliente" },
];

export default function NavegacaoPerfis(): ReactElement {
  const caminho = usePathname();

  return (
    <nav aria-label="Perfis" className="hidden items-center gap-7 md:flex">
      {LIGACOES.map((ligacao) => {
        const ativa = caminho === ligacao.href || caminho.startsWith(`${ligacao.href}/`);
        return (
          <Link
            key={ligacao.href}
            href={ligacao.href}
            aria-current={ativa ? "page" : undefined}
            className={`relative text-sm font-semibold transition duration-100 ease-linear ${
              ativa ? "text-brand-700" : "text-secondary hover:text-brand-600"
            }`}
          >
            {ligacao.rotulo}
            {ativa ? (
              <span aria-hidden="true" className="absolute -bottom-[26px] left-0 right-0 h-0.5 rounded-full bg-sinal" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
