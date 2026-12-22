import { existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const raizAplicacao = join(dirname(fileURLToPath(import.meta.url)), "..");
const pastaDados = join(raizAplicacao, "dados");
const caminhoBaseDados = join(pastaDados, "pedal_aberto.db");
const caminhoEsquema = join(pastaDados, "esquema.sql");
const caminhoDadosIniciais = join(pastaDados, "dados_iniciais.sql");

for (const sufixo of ["", "-wal", "-shm"]) {
  rmSync(`${caminhoBaseDados}${sufixo}`, { force: true });
}

const baseDados = new Database(caminhoBaseDados);

try {
  baseDados.pragma("foreign_keys = ON");
  baseDados.exec(readFileSync(caminhoEsquema, "utf8"));

  if (existsSync(caminhoDadosIniciais)) {
    baseDados.exec(readFileSync(caminhoDadosIniciais, "utf8"));
  }

  const contagem = baseDados.prepare("SELECT COUNT(*) AS total FROM pedidos").get();
  console.log(`Base de dados criada em ${caminhoBaseDados} com ${contagem.total} pedidos.`);
} finally {
  baseDados.close();
}
