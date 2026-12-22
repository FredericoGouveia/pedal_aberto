import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Início",
};

export default function PaginaInicial() {
  return (
    <section className={styles.principal}>
      <p className={styles.etiqueta}>Oficina comunitária</p>
      <h1 className={styles.titulo}>Pedal Aberto</h1>
      <p className={styles.descricao}>
        Acompanhe cada reparação de bicicletas, da receção à entrega, sem perder o rasto do pedido
        entre a bancada e o balcão.
      </p>

      <h2 className={styles.subtitulo}>Escolha o perfil de teste</h2>
      <div className={styles.perfis}>
        <Link href="/recepcao" className={styles.perfil}>
          <span className={styles.perfilTitulo}>Rececionista</span>
          <span className={styles.perfilTexto}>
            Regista pedidos, atribui mecânicos e confirma a entrega das bicicletas.
          </span>
        </Link>
        <Link href="/mecanico" className={styles.perfil}>
          <span className={styles.perfilTitulo}>Mecânico</span>
          <span className={styles.perfilTexto}>
            Consulta os pedidos atribuídos e atualiza o progresso da reparação.
          </span>
        </Link>
        <Link href="/cliente" className={styles.perfil}>
          <span className={styles.perfilTitulo}>Cliente</span>
          <span className={styles.perfilTexto}>
            Consulta o estado e o progresso da reparação com o código do pedido.
          </span>
        </Link>
      </div>

      <p className={styles.nota}>
        Os dados são fictícios. Não há autenticação real: cada perfil abre a área correspondente.
      </p>
    </section>
  );
}
