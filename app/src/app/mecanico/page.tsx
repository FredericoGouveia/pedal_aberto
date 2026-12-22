import type { Metadata } from "next";
import Link from "next/link";
import { rotuloEstado } from "@/lib/dominio/estado_pedido";
import { obterBaseDados } from "@/lib/persistencia/basedados";
import { listarMecanicos } from "@/lib/servicos/servico_funcionarios";
import { listarPedidosResumo } from "@/lib/servicos/servico_pedidos";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mecânico",
};

interface PropriedadesPaginaMecanico {
  searchParams: Promise<{ mecanicoId?: string }>;
}

export default async function PaginaMecanico({ searchParams }: PropriedadesPaginaMecanico) {
  const parametros = await searchParams;
  const baseDados = obterBaseDados();
  const mecanicos = listarMecanicos(baseDados);
  const mecanico =
    mecanicos.find((candidato) => candidato.idFuncionario === parametros.mecanicoId) ?? mecanicos[0];
  const pedidos =
    mecanico === undefined
      ? []
      : listarPedidosResumo(baseDados, { mecanicoId: mecanico.idFuncionario });

  return (
    <section className={styles.secao}>
      <p className={styles.etiqueta}>Perfil de teste</p>
      <h1>Mecânico</h1>
      <p className={styles.descricao}>
        {mecanico === undefined
          ? "Não há mecânicos registados."
          : `Pedidos atribuídos a ${mecanico.nome}.`}
      </p>

      {mecanicos.length > 0 && (
        <nav aria-label="Escolher mecânico" className={styles.seletor}>
          {mecanicos.map((candidato) => (
            <Link
              key={candidato.idFuncionario}
              href={`/mecanico?mecanicoId=${candidato.idFuncionario}`}
              className={
                mecanico !== undefined && candidato.idFuncionario === mecanico.idFuncionario
                  ? styles.opcaoAtiva
                  : styles.opcao
              }
            >
              {candidato.nome}
            </Link>
          ))}
        </nav>
      )}

      {pedidos.length === 0 ? (
        <p className={styles.vazio}>Não há pedidos atribuídos a este mecânico.</p>
      ) : (
        <div className={styles.tabelaEnvolvente}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Estado</th>
                <th scope="col">Bicicleta</th>
                <th scope="col">Cliente</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
