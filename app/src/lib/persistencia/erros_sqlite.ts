import Database from "better-sqlite3";

export function eViolacaoDeUnicidade(erro: unknown): boolean {
  return erro instanceof Database.SqliteError && erro.code === "SQLITE_CONSTRAINT_UNIQUE";
}
