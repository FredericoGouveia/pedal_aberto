import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./layout.module.css";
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
      <body className={styles.corpo}>
        <header className={styles.cabecalho}>
          <div className={styles.conteudoCabecalho}>
            <Link href="/" className={styles.marca}>
              Pedal Aberto
            </Link>
            <nav aria-label="Perfis" className={styles.navegacao}>
              <Link href="/recepcao">Receção</Link>
              <Link href="/mecanico">Mecânico</Link>
              <Link href="/cliente">Cliente</Link>
            </nav>
          </div>
        </header>
        <main className={styles.conteudo}>{children}</main>
        <footer className={styles.rodape}>Trabalho prático de ADS · dados fictícios</footer>
      </body>
    </html>
  );
}
