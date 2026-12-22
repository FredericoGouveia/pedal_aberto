import type { Bicicleta } from "@/lib/dominio/bicicleta";
import type { Cliente } from "@/lib/dominio/cliente";
import { eEstadoPedido, type EstadoPedido } from "@/lib/dominio/estado_pedido";
import type { Mecanico } from "@/lib/dominio/funcionario";
import type { PedidoReparacao } from "@/lib/dominio/pedido_reparacao";
import type { PedidoResumo } from "@/lib/dominio/pedido_consulta";
import type { RegistoProgresso } from "@/lib/dominio/registo_progresso";
import type { BaseDados } from "./basedados";

const COLUNAS_PEDIDO =
  "codigo, bicicleta_id, rececionista_id, mecanico_id, descricao_avaria, estado, data_entrada, data_inicio_reparacao, data_conclusao, data_entrega, data_cancelamento, data_reabertura";

interface LinhaPedido {
  codigo: string;
  bicicleta_id: string;
  rececionista_id: string;
  mecanico_id: string | null;
  descricao_avaria: string;
  estado: string;
  data_entrada: string;
  data_inicio_reparacao: string | null;
  data_conclusao: string | null;
  data_entrega: string | null;
  data_cancelamento: string | null;
  data_reabertura: string | null;
}

interface LinhaPedidoResumo extends LinhaPedido {
  id_bicicleta: string;
  cliente_id: string;
  marca: string;
  modelo: string;
  numero_serie: string;
  observacoes: string | null;
  id_cliente: string;
  cliente_nome: string;
  telefone: string;
  email: string;
  morada: string | null;
  mecanico_id_funcionario: string | null;
  mecanico_nome: string | null;
  mecanico_contacto: string | null;
  mecanico_papel: string | null;
}

interface LinhaRegistoProgresso {
  id_registo: string;
  pedido_codigo: string;
  mecanico_id: string;
  data_hora: string;
  descricao: string;
  estado: string;
}

export interface FiltrosPedidos {
  estado?: EstadoPedido;
  mecanicoId?: string;
  bicicletaId?: string;
}

function validarEstado(estado: string): EstadoPedido {
  if (!eEstadoPedido(estado)) {
    throw new Error(`Estado de pedido inválido na base de dados: ${estado}`);
  }
  return estado;
}

function mapearPedido(linha: LinhaPedido): PedidoReparacao {
  return {
    codigo: linha.codigo,
    bicicletaId: linha.bicicleta_id,
    rececionistaId: linha.rececionista_id,
    mecanicoId: linha.mecanico_id,
    descricaoAvaria: linha.descricao_avaria,
    estado: validarEstado(linha.estado),
    dataEntrada: linha.data_entrada,
    dataInicioReparacao: linha.data_inicio_reparacao,
    dataConclusao: linha.data_conclusao,
    dataEntrega: linha.data_entrega,
    dataCancelamento: linha.data_cancelamento,
    dataReabertura: linha.data_reabertura,
  };
}

function mapearPedidoResumo(linha: LinhaPedidoResumo): PedidoResumo {
  const bicicleta: Bicicleta = {
    idBicicleta: linha.id_bicicleta,
    clienteId: linha.cliente_id,
    marca: linha.marca,
    modelo: linha.modelo,
    numeroSerie: linha.numero_serie,
    observacoes: linha.observacoes,
  };
  const cliente: Cliente = {
    idCliente: linha.id_cliente,
    nome: linha.cliente_nome,
    telefone: linha.telefone,
    email: linha.email,
    morada: linha.morada,
  };
  const mecanico: Mecanico | null =
    linha.mecanico_id_funcionario !== null &&
    linha.mecanico_nome !== null &&
    linha.mecanico_contacto !== null
      ? {
          idFuncionario: linha.mecanico_id_funcionario,
          nome: linha.mecanico_nome,
          contacto: linha.mecanico_contacto,
          papel: "MECANICO",
        }
      : null;

  return { ...mapearPedido(linha), bicicleta, cliente, mecanico };
}

function mapearRegistoProgresso(linha: LinhaRegistoProgresso): RegistoProgresso {
  return {
    idRegisto: linha.id_registo,
    pedidoCodigo: linha.pedido_codigo,
    mecanicoId: linha.mecanico_id,
    dataHora: linha.data_hora,
    descricao: linha.descricao,
    estado: validarEstado(linha.estado),
  };
}

function construirFiltros(filtros: FiltrosPedidos): { where: string; parametros: string[] } {
  const condicoes: string[] = [];
  const parametros: string[] = [];

  if (filtros.estado !== undefined) {
    condicoes.push("p.estado = ?");
    parametros.push(filtros.estado);
  }
  if (filtros.mecanicoId !== undefined) {
    condicoes.push("p.mecanico_id = ?");
    parametros.push(filtros.mecanicoId);
  }
  if (filtros.bicicletaId !== undefined) {
    condicoes.push("p.bicicleta_id = ?");
    parametros.push(filtros.bicicletaId);
  }

  return {
    where: condicoes.length === 0 ? "" : `WHERE ${condicoes.join(" AND ")}`,
    parametros,
  };
}

export function inserirPedido(baseDados: BaseDados, pedido: PedidoReparacao): void {
  baseDados
    .prepare(
      `INSERT INTO pedidos (
        codigo, bicicleta_id, rececionista_id, mecanico_id, descricao_avaria, estado,
        data_entrada, data_inicio_reparacao, data_conclusao, data_entrega, data_cancelamento, data_reabertura
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      pedido.codigo,
      pedido.bicicletaId,
      pedido.rececionistaId,
      pedido.mecanicoId,
      pedido.descricaoAvaria,
      pedido.estado,
      pedido.dataEntrada,
      pedido.dataInicioReparacao,
      pedido.dataConclusao,
      pedido.dataEntrega,
      pedido.dataCancelamento,
      pedido.dataReabertura,
    );
}

export function atualizarPedido(baseDados: BaseDados, pedido: PedidoReparacao): void {
  baseDados
    .prepare(
      `UPDATE pedidos
       SET estado = ?, mecanico_id = ?, data_inicio_reparacao = ?, data_conclusao = ?,
           data_entrega = ?, data_cancelamento = ?, data_reabertura = ?
       WHERE codigo = ?`,
    )
    .run(
      pedido.estado,
      pedido.mecanicoId,
      pedido.dataInicioReparacao,
      pedido.dataConclusao,
      pedido.dataEntrega,
      pedido.dataCancelamento,
      pedido.dataReabertura,
      pedido.codigo,
    );
}

export function obterPedido(baseDados: BaseDados, codigo: string): PedidoReparacao | null {
  const linha = baseDados
    .prepare(`SELECT ${COLUNAS_PEDIDO} FROM pedidos WHERE codigo = ?`)
    .get(codigo) as LinhaPedido | undefined;
  return linha === undefined ? null : mapearPedido(linha);
}

export function listarPedidos(baseDados: BaseDados, filtros: FiltrosPedidos = {}): PedidoReparacao[] {
  const { where, parametros } = construirFiltros(filtros);
  const linhas = baseDados
    .prepare(`SELECT ${COLUNAS_PEDIDO} FROM pedidos p ${where} ORDER BY p.data_entrada ASC, p.codigo ASC`)
    .all(...parametros) as LinhaPedido[];
  return linhas.map(mapearPedido);
}

export function listarPedidosResumo(baseDados: BaseDados, filtros: FiltrosPedidos = {}): PedidoResumo[] {
  const { where, parametros } = construirFiltros(filtros);
  const linhas = baseDados
    .prepare(
      `SELECT
        p.codigo, p.bicicleta_id, p.rececionista_id, p.mecanico_id, p.descricao_avaria, p.estado,
        p.data_entrada, p.data_inicio_reparacao, p.data_conclusao, p.data_entrega, p.data_cancelamento, p.data_reabertura,
        b.id_bicicleta, b.cliente_id, b.marca, b.modelo, b.numero_serie, b.observacoes,
        c.id_cliente, c.nome AS cliente_nome, c.telefone, c.email, c.morada,
        m.id_funcionario AS mecanico_id_funcionario, m.nome AS mecanico_nome,
        m.contacto AS mecanico_contacto, m.papel AS mecanico_papel
       FROM pedidos p
       JOIN bicicletas b ON b.id_bicicleta = p.bicicleta_id
       JOIN clientes c ON c.id_cliente = b.cliente_id
       LEFT JOIN funcionarios m ON m.id_funcionario = p.mecanico_id
       ${where}
       ORDER BY p.data_entrada ASC, p.codigo ASC`,
    )
    .all(...parametros) as LinhaPedidoResumo[];
  return linhas.map(mapearPedidoResumo);
}

export function existePedidoEmAbertoParaBicicleta(baseDados: BaseDados, bicicletaId: string): boolean {
  const linha = baseDados
    .prepare(
      `SELECT 1 AS existe FROM pedidos
       WHERE bicicleta_id = ? AND estado NOT IN ('ENTREGUE', 'CANCELADO')
       LIMIT 1`,
    )
    .get(bicicletaId) as { existe: number } | undefined;
  return linha !== undefined;
}

export function ultimoCodigoDoAno(baseDados: BaseDados, ano: number): string | null {
  const linha = baseDados
    .prepare("SELECT codigo FROM pedidos WHERE codigo LIKE ? ORDER BY codigo DESC LIMIT 1")
    .get(`PA-${ano}-%`) as { codigo: string } | undefined;
  return linha?.codigo ?? null;
}

export function inserirRegistoProgresso(baseDados: BaseDados, registo: RegistoProgresso): void {
  baseDados
    .prepare(
      `INSERT INTO registos_progresso (id_registo, pedido_codigo, mecanico_id, data_hora, descricao, estado)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(registo.idRegisto, registo.pedidoCodigo, registo.mecanicoId, registo.dataHora, registo.descricao, registo.estado);
}

export function listarRegistosProgresso(baseDados: BaseDados, pedidoCodigo: string): RegistoProgresso[] {
  const linhas = baseDados
    .prepare(
      `SELECT id_registo, pedido_codigo, mecanico_id, data_hora, descricao, estado
       FROM registos_progresso
       WHERE pedido_codigo = ?
       ORDER BY data_hora ASC, rowid ASC`,
    )
    .all(pedidoCodigo) as LinhaRegistoProgresso[];
  return linhas.map(mapearRegistoProgresso);
}
