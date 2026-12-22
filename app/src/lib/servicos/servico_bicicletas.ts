import type { Bicicleta } from "@/lib/dominio/bicicleta";
import { ErroConflito, ErroNaoEncontrado } from "@/lib/dominio/erros";
import { proximoIdentificador } from "@/lib/dominio/identificadores";
import { textoObrigatorio, textoOpcional } from "@/lib/dominio/texto";
import type { BaseDados } from "@/lib/persistencia/basedados";
import { eViolacaoDeUnicidade } from "@/lib/persistencia/erros_sqlite";
import {
  inserirBicicleta,
  listarBicicletas as listarBicicletasRepositorio,
  obterBicicletaPorNumeroSerie,
  ultimoIdBicicleta,
} from "@/lib/persistencia/repositorio_bicicletas";
import { obterCliente } from "@/lib/persistencia/repositorio_clientes";

export interface EntradaRegistoBicicleta {
  clienteId: string;
  marca: string;
  modelo: string;
  numeroSerie: string;
  observacoes?: string | null;
}

export function registarBicicleta(baseDados: BaseDados, entrada: EntradaRegistoBicicleta): Bicicleta {
  const marca = textoObrigatorio(entrada.marca, "A marca da bicicleta não pode estar vazia.");
  const modelo = textoObrigatorio(entrada.modelo, "O modelo da bicicleta não pode estar vazio.");
  const numeroSerie = textoObrigatorio(entrada.numeroSerie, "O número de série não pode estar vazio.");

  const transacao = baseDados.transaction((): Bicicleta => {
    const cliente = obterCliente(baseDados, entrada.clienteId);
    if (cliente === null) {
      throw new ErroNaoEncontrado("Cliente não encontrado.");
    }
    if (obterBicicletaPorNumeroSerie(baseDados, numeroSerie) !== null) {
      throw new ErroConflito("Já existe uma bicicleta registada com este número de série.");
    }

    const bicicleta: Bicicleta = {
      idBicicleta: proximoIdentificador("BI", ultimoIdBicicleta(baseDados)),
      clienteId: cliente.idCliente,
      marca,
      modelo,
      numeroSerie,
      observacoes: textoOpcional(entrada.observacoes),
    };
    inserirBicicleta(baseDados, bicicleta);
    return bicicleta;
  });

  try {
    return transacao.immediate();
  } catch (erro) {
    if (eViolacaoDeUnicidade(erro)) {
      throw new ErroConflito("Já existe uma bicicleta registada com este número de série.");
    }
    throw erro;
  }
}

export function listarBicicletas(baseDados: BaseDados, clienteId?: string): Bicicleta[] {
  return listarBicicletasRepositorio(baseDados, clienteId);
}
