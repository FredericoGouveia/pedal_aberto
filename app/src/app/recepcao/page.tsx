import type { Metadata } from "next";
import { rotuloEstado } from "@/lib/dominio/estado_pedido";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarPedidosResumo } from "@/lib/servicos/servico_pedidos";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Receção",
};

export default function PaginaRecepcao() {
  const pedidos = listarPedidosResumo(obterBaseDados());

  return (
    <section className={styles.secao}>
      <p className={styles.etiqueta}>Perfil de teste</p>
      <h1>Receção</h1>
      <p className={styles.descricao}>
        Pedidos registados na oficina, do mais antigo para o mais recente.
      </p>

      {pedidos.length === 0 ? (
        <p className={styles.vazio}>Ainda não há pedidos registados.</p>
      ) : (
        <div className={styles.tabelaEnvolvente}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Estado</th>
                <th scope="col">Bicicleta</th>
                <th scope="col">Cliente</th>
                <th scope="col">Mecânico</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((pedido) => (
                <tr key={pedido.codigo}>
                  <td className={styles.codigo}>{pedido.codigo}</td>
                  <td>
                    <span className={styles.estado}>{rotuloEstado(pedido.estado)}</span>
                  </td>
                  <td>
                    <span className={styles.bicicleta}>
                      {pedido.bicicleta.marca} {pedido.bicicleta.modelo}
                    </span>
                    <span className={styles.serie}>{pedido.bicicleta.numeroSerie}</span>
                  </td>
                  <td>{pedido.cliente.nome}</td>
                  <td>
                    {pedido.mecanico === null ? (
                      <span className={styles.semAtribuicao}>Sem atribuição</span>
                    ) : (
                      pedido.mecanico.nome
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
