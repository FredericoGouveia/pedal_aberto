import { existsSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

export type BaseDados = Database.Database;

interface GlobalComBaseDados {
  __pedalAbertoBaseDados?: BaseDados;
}

const globalComBaseDados = globalThis as typeof globalThis & GlobalComBaseDados;

export function caminhoBaseDados(): string {
  return path.join(process.cwd(), "dados", "pedal_aberto.db");
}

export function abrirBaseDados(caminho: string): BaseDados {
  if (caminho !== ":memory:" && !existsSync(caminho)) {
    throw new Error("A base de dados não existe. Corre npm run db:reset antes de iniciar a aplicação.");
  }

  const baseDados = new Database(caminho);
  baseDados.pragma("foreign_keys = ON");
  if (caminho !== ":memory:") {
    baseDados.pragma("journal_mode = WAL");
  }
  return baseDados;
}

export function obterBaseDados(): BaseDados {
  if (globalComBaseDados.__pedalAbertoBaseDados === undefined) {
    globalComBaseDados.__pedalAbertoBaseDados = abrirBaseDados(caminhoBaseDados());
  }
  return globalComBaseDados.__pedalAbertoBaseDados;
}

export function definirBaseDadosAtiva(baseDados: BaseDados | null): void {
  if (baseDados === null) {
    delete globalComBaseDados.__pedalAbertoBaseDados;
  } else {
    globalComBaseDados.__pedalAbertoBaseDados = baseDados;
  }
}
