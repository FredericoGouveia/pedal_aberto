import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { BaseDados } from "./basedados";

interface LinhaBicicleta {
  id_bicicleta: string;
  cliente_id: string;
  marca: string;
  modelo: string;
  numero_serie: string;
  observacoes: string | null;
}

const COLUNAS = "id_bicicleta, cliente_id, marca, modelo, numero_serie, observacoes";

function mapearBicicleta(linha: LinhaBicicleta): Bicicleta {
  return {
    idBicicleta: linha.id_bicicleta,
    clienteId: linha.cliente_id,
    marca: linha.marca,
    modelo: linha.modelo,
    numeroSerie: linha.numero_serie,
    observacoes: linha.observacoes,
  };
}

export function obterBicicleta(baseDados: BaseDados, idBicicleta: string): Bicicleta | null {
  const linha = baseDados
    .prepare(`SELECT ${COLUNAS} FROM bicicletas WHERE id_bicicleta = ?`)
    .get(idBicicleta) as LinhaBicicleta | undefined;
  return linha === undefined ? null : mapearBicicleta(linha);
}

export function obterBicicletaPorNumeroSerie(baseDados: BaseDados, numeroSerie: string): Bicicleta | null {
  const linha = baseDados
    .prepare(`SELECT ${COLUNAS} FROM bicicletas WHERE numero_serie = ?`)
    .get(numeroSerie) as LinhaBicicleta | undefined;
  return linha === undefined ? null : mapearBicicleta(linha);
}

export function listarBicicletas(baseDados: BaseDados, clienteId?: string): Bicicleta[] {
  const linhas =
    clienteId === undefined
      ? (baseDados
          .prepare(`SELECT ${COLUNAS} FROM bicicletas ORDER BY id_bicicleta ASC`)
          .all() as LinhaBicicleta[])
      : (baseDados
          .prepare(`SELECT ${COLUNAS} FROM bicicletas WHERE cliente_id = ? ORDER BY id_bicicleta ASC`)
          .all(clienteId) as LinhaBicicleta[]);
  return linhas.map(mapearBicicleta);
}

export function inserirBicicleta(baseDados: BaseDados, bicicleta: Bicicleta): void {
  baseDados
    .prepare(
      `INSERT INTO bicicletas (id_bicicleta, cliente_id, marca, modelo, numero_serie, observacoes)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      bicicleta.idBicicleta,
      bicicleta.clienteId,
      bicicleta.marca,
      bicicleta.modelo,
      bicicleta.numeroSerie,
      bicicleta.observacoes,
    );
}

export function ultimoIdBicicleta(baseDados: BaseDados): string | null {
  const linha = baseDados
    .prepare("SELECT id_bicicleta FROM bicicletas ORDER BY id_bicicleta DESC LIMIT 1")
    .get() as { id_bicicleta: string } | undefined;
  return linha?.id_bicicleta ?? null;
}
