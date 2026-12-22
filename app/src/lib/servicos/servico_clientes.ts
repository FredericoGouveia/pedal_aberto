import type { Cliente } from "@/lib/dominio/cliente";
import { ErroValidacao } from "@/lib/dominio/erros";
import { proximoIdentificador } from "@/lib/dominio/identificadores";
import { textoObrigatorio, textoOpcional } from "@/lib/dominio/texto";
import type { BaseDados } from "@/lib/persistencia/basedados";
import {
  inserirCliente,
  listarClientes as listarClientesRepositorio,
  ultimoIdCliente,
} from "@/lib/persistencia/repositorio_clientes";

const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface EntradaRegistoCliente {
  nome: string;
  telefone: string;
  email: string;
  morada?: string | null;
}

export function registarCliente(baseDados: BaseDados, entrada: EntradaRegistoCliente): Cliente {
  const nome = textoObrigatorio(entrada.nome, "O nome do cliente não pode estar vazio.");
  const telefone = textoObrigatorio(entrada.telefone, "O telefone do cliente não pode estar vazio.");
  const email = textoObrigatorio(entrada.email, "O email do cliente não pode estar vazio.");
  if (!PADRAO_EMAIL.test(email)) {
    throw new ErroValidacao("O email do cliente não é válido.");
  }

  const transacao = baseDados.transaction((): Cliente => {
    const cliente: Cliente = {
      idCliente: proximoIdentificador("CL", ultimoIdCliente(baseDados)),
      nome,
      telefone,
      email,
      morada: textoOpcional(entrada.morada),
    };
    inserirCliente(baseDados, cliente);
    return cliente;
  });
  return transacao.immediate();
}

export function listarClientes(baseDados: BaseDados): Cliente[] {
  return listarClientesRepositorio(baseDados);
}
