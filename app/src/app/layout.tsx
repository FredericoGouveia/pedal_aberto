import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import Logotipo from "@/components/Logotipo";
import NavegacaoPerfis from "@/components/NavegacaoPerfis";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Pedal Aberto — Oficina comunitária de bicicletas",
    template: "%s | Pedal Aberto",
  },
  description:
    "Pedal Aberto, oficina comunitária de bicicletas: receção, reparação e entrega de pedidos acompanhados do princípio ao fim.",
};

const LIGACOES_PERFIL = [
  { href: "/rececao", rotulo: "Receção" },
  { href: "/mecanico", rotulo: "Mecânico" },
  { href: "/cliente", rotulo: "Cliente" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT" className={`${inter.variable} ${archivo.variable}`}>
      <body className="bg-secondary text-primary antialiased">
        <div className="flex min-h-screen flex-col">
          <header className="border-t-[3px] border-sinal border-b border-b-secondary bg-primary">
            <div className="mx-auto flex h-18 max-w-container items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
              <Link href="/" aria-label="Pedal Aberto — página inicial" className="shrink-0">
                <Logotipo />
              </Link>
              <NavegacaoPerfis />
            </div>
          </header>

          <main className="mx-auto w-full max-w-container flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">{children}</main>

          <footer className="mt-12 bg-asfalto text-papel">
            <div className="mx-auto grid max-w-container gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
              <div className="flex flex-col gap-4">
                <Logotipo variante="claro" />
                <p className="max-w-xs text-sm leading-relaxed text-papel/80">
                  Oficina comunitária de bicicletas. Receção, bancada e entrega de cada pedido, do diagnóstico
                  à saída da bicicleta.
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-papel/65">Perfis de teste</p>
                <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                  {LIGACOES_PERFIL.map((ligacao) => (
                    <li key={ligacao.href}>
                      <Link href={ligacao.href} className="text-papel/85 transition duration-100 hover:text-brand-400">
                        {ligacao.rotulo}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-papel/65">Projeto</p>
                <p className="mt-4 text-sm leading-relaxed text-papel/80">
                  Trabalho prático de ADS
                  <br />
                  Dados fictícios · sem autenticação real
                </p>
                <code className="mt-4 inline-block rounded-md bg-white/15 px-2 py-1 font-mono text-xs text-papel">
                  npm run db:reset
                </code>
              </div>
            </div>
            <div className="border-t border-white/10">
              <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-papel/70 sm:px-6 lg:px-8">
                <span>© 2026 Pedal Aberto</span>
                <span>Oficina comunitária de bicicletas</span>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
