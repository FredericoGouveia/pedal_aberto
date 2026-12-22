import type { Metadata } from "next";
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
            <span className={styles.marca}>Pedal Aberto</span>
          </div>
        </header>
        <main className={styles.conteudo}>{children}</main>
        <footer className={styles.rodape}>Trabalho prático de ADS · dados fictícios</footer>
      </body>
    </html>
  );
}
