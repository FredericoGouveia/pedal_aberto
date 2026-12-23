import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Pedal Aberto",
    template: "%s | Pedal Aberto",
  },
  description: "Gestão de reparações de bicicletas da oficina comunitária Pedal Aberto.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-PT">
      <body className="m-0 flex min-h-screen flex-col">
        <header className="border-b border-borda bg-superficie">
          <div className="mx-auto flex max-w-[68rem] flex-wrap items-center justify-between gap-4 px-6 py-4">
            <span className="text-[1.15rem] font-extrabold tracking-[-0.02em] text-texto">Pedal Aberto</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[68rem] flex-1 px-6 py-10">{children}</main>
        <footer className="p-6 text-center text-sm text-texto-suave">
          Trabalho prático de ADS · dados fictícios
        </footer>
      </body>
    </html>
  );
}
